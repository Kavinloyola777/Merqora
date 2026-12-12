
# MERQORA
### Enterprise Intelligence & Predictive Analytics Platform

MERQORA is an enterprise intelligence platform designed to help businesses manage orders, analyze datasets, monitor key performance indicators, and forecast future sales using machine learning and AI-powered insights.

## Technology Stack

### Frontend
- React
- JavaScript
- Vite
- Recharts

### Backend
- Java 17
- Spring Boot
- Spring Data JPA
- Hibernate
- Maven
- Spring Security
- JWT Authentication

### Database
- PostgreSQL 17
- Docker

### Artificial Intelligence
- Ollama
- Qwen3
- Nomic Embed Text
- Retrieval-Augmented Generation (RAG)

### Machine Learning
- Python
- Pandas
- NumPy
- Scikit-learn
- FastAPI

## Features

### 1. Business Dashboard
- Total revenue monitoring
- Order tracking
- Defect rate monitoring
- Business KPI visualization

### 2. Order Management
- Create, view, update, and delete orders
- Store order information in PostgreSQL

### 3. Dataset Management
- Upload CSV and Excel datasets
- Dataset profiling
- Numeric and categorical statistics
- Missing-value analysis

### 4. Business Analytics
- Revenue analysis by category and region
- Top product analysis
- Interactive charts and visualizations

### 5. Sales Forecasting
- Machine learning-based sales prediction
- Next-day sales prediction
- Recursive 30-day sales forecasting
- Forecasting API powered by FastAPI

### 6. AI Assistant
- Dataset indexing
- Text embedding generation
- Similarity-based document retrieval
- Dataset question answering using RAG
- Local LLM integration through Ollama

## Architecture

MERQORA follows a modular architecture:

- React frontend for user interaction and visualization.
- Spring Boot backend for business logic and REST APIs.
- PostgreSQL for persistent application and dataset storage.
- Python FastAPI service for sales forecasting.
- Ollama for local language model inference and embeddings.
- Docker for containerized deployment.

## Deployment

The application uses Docker Compose to run the following services:

- Frontend
- Backend
- PostgreSQL
- Forecasting

The frontend is accessible at:

http://localhost:8081

## AI and RAG Workflow

1. User uploads a business dataset.
2. Backend processes the dataset.
3. Dataset content is divided into chunks.
4. Nomic Embed Text generates embeddings.
5. Embeddings are stored in PostgreSQL.
6. User submits a question.
7. Relevant chunks are retrieved using cosine similarity.
8. Retrieved context is passed to the Qwen3 model through Ollama.
9. The generated response is returned to the frontend.

## Project Goal

To build an integrated business intelligence platform that combines traditional analytics, predictive machine learning, and local AI-powered question answering.
