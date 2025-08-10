from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sentence_transformers import SentenceTransformer
from qdrant_client import QdrantClient
from qdrant_client.models import Distance, VectorParams, PointStruct
from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId
from datetime import datetime
import os
from typing import Optional, List

# Load environment variables
load_dotenv()

QDRANT_URI = os.getenv("QDRANT_URI")
QDRANT_API_KEY = os.getenv("QDRANT_API_KEY")
MONGODB_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017")

if not QDRANT_URI or not QDRANT_API_KEY:
    raise RuntimeError("QDRANT_URI and QDRANT_API_KEY must be set in the environment.")

# Initialize FastAPI app
app = FastAPI(title="AI Storage Search API", version="1.0.0")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, replace with specific origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load embedding model
model = SentenceTransformer("all-MiniLM-L6-v2")

# Qdrant configuration
qdrant = QdrantClient(
    url=QDRANT_URI,
    api_key=QDRANT_API_KEY,
)

# MongoDB configuration
mongodb_client = AsyncIOMotorClient(MONGODB_URI)
db = mongodb_client.storage_db
storage_collection = db.storage_entries

COLLECTION_NAME = "database"

# Create collection only if it doesn't exist
if not qdrant.collection_exists(collection_name=COLLECTION_NAME):
    qdrant.create_collection(
        collection_name=COLLECTION_NAME,
        vectors_config=VectorParams(size=384, distance=Distance.COSINE),
    )

# Request/Response models
class StorageEntryCreate(BaseModel):
    title: str
    description: str
    referenceLink: Optional[str] = None

class StorageEntryResponse(BaseModel):
    id: str
    title: str
    description: str
    referenceLink: Optional[str] = None
    createdAt: datetime
    updatedAt: datetime

class StorageEntryUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    referenceLink: Optional[str] = None

class SearchQuery(BaseModel):
    query: str

class SearchResponse(BaseModel):
    id: str
    title: str
    description: str
    referenceLink: Optional[str] = None
    similarityScore: float
    createdAt: datetime
    updatedAt: datetime

class PaginatedResponse(BaseModel):
    success: bool
    entries: List[StorageEntryResponse]
    pagination: dict

# Helper function to create hash for Qdrant ID
def create_qdrant_id(object_id: str) -> int:
    return sum(ord(char) * (i + 1) for i, char in enumerate(object_id)) % 0xffffffff

# Helper function to convert MongoDB document to response model
def document_to_response(doc) -> StorageEntryResponse:
    return StorageEntryResponse(
        id=str(doc["_id"]),
        title=doc["title"],
        description=doc["description"],
        referenceLink=doc.get("referenceLink"),
        createdAt=doc["createdAt"],
        updatedAt=doc["updatedAt"]
    )

@app.get("/")
async def root():
    return {"message": "AI Storage Search API", "version": "1.0.0"}

@app.post("/api/storage", response_model=dict)
async def create_entry(entry: StorageEntryCreate):
    try:
        # Create document for MongoDB
        document = {
            "title": entry.title,
            "description": entry.description,
            "referenceLink": entry.referenceLink,
            "createdAt": datetime.utcnow(),
            "updatedAt": datetime.utcnow()
        }
        
        # Insert into MongoDB
        result = await storage_collection.insert_one(document)
        object_id = str(result.inserted_id)
        
        # Create hash for Qdrant ID
        qdrant_id = create_qdrant_id(object_id)
        
        # Store in Qdrant
        text_for_embedding = f"{entry.title} {entry.description}"
        embedding = model.encode(text_for_embedding).tolist()
        
        qdrant.upsert(
            collection_name=COLLECTION_NAME,
            points=[
                PointStruct(
                    id=qdrant_id,
                    vector=embedding,
                    payload={"text": text_for_embedding, "mongoId": object_id}
                )
            ]
        )
        
        # Return the created entry
        created_doc = await storage_collection.find_one({"_id": result.inserted_id})
        return {
            "success": True,
            "entry": document_to_response(created_doc)
        }
        
    except Exception as e:
        print(f"Error creating entry: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/storage", response_model=PaginatedResponse)
async def get_all_entries(
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100)
):
    try:
        skip = (page - 1) * limit
        
        # Get entries with pagination
        cursor = storage_collection.find().sort("createdAt", -1).skip(skip).limit(limit)
        entries = await cursor.to_list(length=limit)
        
        # Get total count
        total = await storage_collection.count_documents({})
        
        # Convert to response models
        response_entries = [document_to_response(entry) for entry in entries]
        
        return PaginatedResponse(
            success=True,
            entries=response_entries,
            pagination={
                "page": page,
                "limit": limit,
                "total": total,
                "pages": (total + limit - 1) // limit
            }
        )
        
    except Exception as e:
        print(f"Error getting entries: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/storage/{entry_id}", response_model=dict)
async def get_entry_by_id(entry_id: str):
    try:
        if not ObjectId.is_valid(entry_id):
            raise HTTPException(status_code=400, detail="Invalid ID format")
        
        entry = await storage_collection.find_one({"_id": ObjectId(entry_id)})
        if not entry:
            raise HTTPException(status_code=404, detail="Entry not found")
        
        return {
            "success": True,
            "entry": document_to_response(entry)
        }
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error getting entry: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.put("/api/storage/{entry_id}", response_model=dict)
async def update_entry(entry_id: str, entry_update: StorageEntryUpdate):
    try:
        if not ObjectId.is_valid(entry_id):
            raise HTTPException(status_code=400, detail="Invalid ID format")
        
        # Prepare update data
        update_data = {"updatedAt": datetime.utcnow()}
        if entry_update.title is not None:
            update_data["title"] = entry_update.title
        if entry_update.description is not None:
            update_data["description"] = entry_update.description
        if entry_update.referenceLink is not None:
            update_data["referenceLink"] = entry_update.referenceLink
        
        # Update in MongoDB
        result = await storage_collection.find_one_and_update(
            {"_id": ObjectId(entry_id)},
            {"$set": update_data},
            return_document=True
        )
        
        if not result:
            raise HTTPException(status_code=404, detail="Entry not found")
        
        # Update in Qdrant if text content changed
        if entry_update.title is not None or entry_update.description is not None:
            # Get the full updated document
            updated_doc = await storage_collection.find_one({"_id": ObjectId(entry_id)})
            text_for_embedding = f"{updated_doc['title']} {updated_doc['description']}"
            embedding = model.encode(text_for_embedding).tolist()
            
            # Create hash for Qdrant ID
            qdrant_id = create_qdrant_id(entry_id)
            
            # Update in Qdrant
            qdrant.upsert(
                collection_name=COLLECTION_NAME,
                points=[
                    PointStruct(
                        id=qdrant_id,
                        vector=embedding,
                        payload={"text": text_for_embedding, "mongoId": entry_id}
                    )
                ]
            )
        
        return {
            "success": True,
            "entry": document_to_response(result)
        }
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error updating entry: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.delete("/api/storage/{entry_id}", response_model=dict)
async def delete_entry(entry_id: str):
    try:
        if not ObjectId.is_valid(entry_id):
            raise HTTPException(status_code=400, detail="Invalid ID format")
        
        # Delete from MongoDB
        result = await storage_collection.find_one_and_delete({"_id": ObjectId(entry_id)})
        if not result:
            raise HTTPException(status_code=404, detail="Entry not found")
        
        # Delete from Qdrant
        qdrant_id = create_qdrant_id(entry_id)
        try:
            qdrant.delete(collection_name=COLLECTION_NAME, points_selector=[qdrant_id])
        except Exception as e:
            print(f"Warning: Could not delete from Qdrant: {e}")
        
        return {
            "success": True,
            "message": "Entry deleted successfully"
        }
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error deleting entry: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/storage/search", response_model=dict)
async def search_entries(search_query: SearchQuery):
    try:
        # Search in Qdrant
        embedding = model.encode(search_query.query).tolist()
        result = qdrant.search(
            collection_name=COLLECTION_NAME,
            query_vector=embedding,
            limit=1
        )
        
        if not result:
            return {
                "success": True,
                "results": []
            }
        
        top = result[0]
        mongo_id = top.payload.get("mongoId")
        
        if not mongo_id:
            return {
                "success": True,
                "results": []
            }
        
        # Get the full MongoDB document
        entry = await storage_collection.find_one({"_id": ObjectId(mongo_id)})
        if not entry:
            return {
                "success": True,
                "results": []
            }
        
        return {
            "success": True,
            "results": [{
                "id": str(entry["_id"]),
                "title": entry["title"],
                "description": entry["description"],
                "referenceLink": entry.get("referenceLink"),
                "similarityScore": top.score,
                "createdAt": entry["createdAt"],
                "updatedAt": entry["updatedAt"]
            }]
        }
        
    except Exception as e:
        print(f"Error searching entries: {e}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
