# FashionFindr Backend

FastAPI backend for AI-powered fashion identification and price comparison.

## Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

## Run Development Server

```bash
uvicorn main:app --reload --port 8000
```

## API Documentation

- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## Endpoints

- `POST /api/analyze` - Analyze image for fashion items
- `POST /api/prices` - Get price comparison for detected item
- `GET /health` - Health check endpoint
