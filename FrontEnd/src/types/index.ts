export interface StorageEntry {
  _id: string;
  title: string;
  description: string;
  referenceLink?: string;
  createdAt: string;
  updatedAt: string;
  vectorId?: number | null;
  vectorScore?: number | null;
}

export interface SearchResult {
  id: string;
  mongoId: string;
  title: string;
  description: string;
  referenceLink?: string;
  similarityScore: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateEntryRequest {
  title: string;
  description: string;
  referenceLink?: string;
}

export interface UpdateEntryRequest {
  title?: string;
  description?: string;
  referenceLink?: string;
}

export interface SearchRequest {
  query: string;
}

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
}

export interface SearchResponse {
  success: boolean;
  results: SearchResult[];
  message?: string;
}

export interface EntriesResponse {
  success: boolean;
  entries: StorageEntry[];
  pagination: PaginationInfo;
  message?: string;
}

export interface EntryResponse {
  success: boolean;
  entry: StorageEntry;
  message?: string;
} 