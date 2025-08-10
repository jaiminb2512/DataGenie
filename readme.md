# DataGenie: AI Storage Search

**Effortless AI-powered storage search and management with FastAPI & React**

---

## Project Overview

DataGenie is a modern, full-stack application that enables users to store, search, and manage entries using advanced vector similarity search. The backend leverages FastAPI, MongoDB, and Qdrant for high-performance semantic search, while the frontend provides a beautiful, responsive React UI powered by Vite and Tailwind CSS. DataGenie is designed for developers and teams who need a robust, production-ready solution for AI-driven knowledge management.

---

## Features

- 🔍 **AI-Powered Search:** Semantic search using sentence embeddings and Qdrant vector database
- 📝 **CRUD Operations:** Create, read, update, and delete storage entries
- 📊 **Pagination & Filtering:** Efficiently browse and filter large datasets
- 🎨 **Modern UI:** Responsive, accessible design with Tailwind CSS
- ⚡ **Fast Performance:** Built with Vite, React 18, and optimized APIs
- 🔒 **Type Safety:** End-to-end TypeScript and Zod validation
- 🚀 **Production Ready:** Error boundaries, loading states, and robust error handling
- 🌙 **Dark Mode:** Seamless theme switching
- 📦 **Easy Deployment:** Ready for Vercel, Netlify, Docker, and more

---

## Installation

### Prerequisites

- **Node.js** (v18 or higher)
- **Python** (3.8 or higher)
- **MongoDB** (local or cloud)
- **Qdrant** (local or cloud)

### Backend Setup (FastAPI)

```bash
cd BackEnd
python -m venv venv
# Activate venv:
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

pip install -r requirements.txt
cp env.example .env
# Edit .env with your Qdrant and MongoDB credentials

python start.py
```

### Frontend Setup (React)

```bash
cd FrontEnd
npm install
cp env.example .env
# Edit .env with your API endpoint if needed

npm run dev
```

---

## Folder Structure

```
DataGenie/
├── BackEnd/
│   ├── main.py              # FastAPI application
│   ├── start.py             # Startup script for FastAPI
│   ├── requirements.txt     # Python dependencies
│   ├── env.example          # Backend environment variable template
│   ├── .env                 # Backend environment variables (user-defined)
│   ├── README.md            # Backend documentation
│   └── ...                  # Other backend files
│
├── FrontEnd/
│   ├── src/
│   │   ├── components/      # React UI components (pages, UI, error boundaries)
│   │   ├── contexts/        # React context providers (theme, view mode)
│   │   ├── lib/             # Validation schemas (Zod)
│   │   ├── services/        # API service (Axios client)
│   │   ├── types/           # TypeScript type definitions
│   │   ├── utils/           # Utility functions (classnames, test connection)
│   │   ├── App.tsx          # Main React app
│   │   └── main.tsx         # React entry point
│   ├── public/              # Static assets
│   ├── index.html           # HTML entry point
│   ├── tailwind.config.js   # Tailwind CSS config
│   ├── postcss.config.js    # PostCSS config
│   ├── package.json         # NPM dependencies and scripts
│   ├── env.example          # Frontend environment variable template
│   ├── .env                 # Frontend environment variables (user-defined)
│   ├── README.md            # Frontend documentation
│   └── ...                  # Other frontend files
│
└── README.md                # Project overview (this file)
```

---
