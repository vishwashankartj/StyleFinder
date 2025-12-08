# FashionFindr 🔍

AI-powered fashion identification and price comparison web application.

![License](https://img.shields.io/badge/license-MIT-blue.svg)

## 🎯 Features

- **AI Image Analysis** - Upload any outfit photo and instantly identify all clothing and accessories
- **Interactive Tagging** - Click on detected items to see product details
- **Price Comparison** - Compare prices across top retailers, always including official brand stores
- **Responsive Design** - Works seamlessly on mobile, tablet, and desktop

## 🛠️ Tech Stack

### Frontend
- **React 18** + TypeScript
- **Vite** for fast development
- **Vanilla CSS** with modern design system

### Backend
- **Python FastAPI**
- **Pydantic** for data validation
- Mock services (ready for real API integration)

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Python 3.10+

### Frontend Setup

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend runs at: http://localhost:5173

### Backend Setup

```bash
# Navigate to backend
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Copy environment file
cp .env.example .env

# Start server
uvicorn main:app --reload
```

Backend runs at: http://localhost:8000
API docs at: http://localhost:8000/docs

## 📁 Project Structure

```
StyleFinder/
├── src/                    # Frontend React app
│   ├── components/         # UI components
│   ├── services/           # API clients
│   └── types/              # TypeScript types
├── backend/                # Python FastAPI backend
│   ├── services/           # Business logic
│   ├── models.py           # Pydantic schemas
│   └── main.py             # API endpoints
└── public/                 # Static assets
```

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/analyze` | Analyze image for fashion items |
| POST | `/api/prices` | Get price comparison for item |
| GET | `/health` | Health check |

## 📝 License

MIT
