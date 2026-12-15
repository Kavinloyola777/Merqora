# MERQORA
### Enterprise Intelligence & Predictive Analytics Platform

MERQORA is a full-stack enterprise intelligence platform designed to help businesses manage orders, analyze datasets, monitor key performance indicators (KPIs), and forecast future sales using machine learning and AI-powered insights.

It combines business analytics, predictive forecasting, and Retrieval-Augmented Generation (RAG) to provide an integrated platform for exploring business data.

---

## Technology Stack

### Frontend
- React.js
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

### Cloud & Deployment
- AWS EC2
- Docker
- Docker Compose
- Nginx

---

## Application Screenshots

### 1. Dataset Analytics

Explore uploaded datasets through dataset profiling, statistical summaries, and data quality metrics.

![Dataset Analytics](screenshots/dataset-analytics.png)

### 2. Sales Forecasting

Visualize predicted sales trends, revenue metrics, and future forecasts through interactive charts.

![Sales Forecasting](screenshots/sales-forecasting.png)

### 3. AI Business Assistant

An AI-powered interface designed to answer questions using information retrieved from business datasets.

![AI Assistant](screenshots/ai-assistant.png)

---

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
- Duplicate record analysis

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

---

## Architecture

MERQORA follows a modular full-stack architecture:

- React frontend for user interaction and visualization.
- Spring Boot backend for business logic and REST APIs.
- PostgreSQL for persistent application and dataset storage.
- Python FastAPI service for sales forecasting.
- Ollama for local language model inference and embeddings.
- Docker for containerized deployment.

### Architecture Diagram

```mermaid
flowchart TD
    A[User] --> B[React Frontend]
    B --> C[Spring Boot Backend]
    C --> D[(PostgreSQL)]
    C --> E[Python FastAPI Forecasting]
    C --> F[AI and RAG Workflow]
    F --> G[Ollama]
    G --> H[Qwen3]
    F --> I[Nomic Embed Text]
```

---

## Deployment

MERQORA supports Docker Compose-based deployment in local and AWS EC2 environments.

### Local Deployment

The local Docker Compose configuration runs the application services:

- Frontend
- Backend
- PostgreSQL
- Forecasting

The local frontend is accessible at:

`http://localhost:8081`

### AWS EC2 Deployment

The project includes a separate AWS Docker Compose configuration for deploying the application on an Amazon EC2 instance.

Deployment configuration:

`docker-compose.aws.yml`

Start the application using:

```bash
docker compose --env-file .env -f docker-compose.aws.yml up -d --build
```

Check running containers:

```bash
docker compose --env-file .env -f docker-compose.aws.yml ps
```

The AWS deployment uses Docker containers to run the application services. Environment variables and database configuration must be set up on the EC2 instance before starting the application.

The AI functionality also requires the configured Ollama service and its language and embedding models to be accessible.

---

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

This workflow enables the AI assistant to answer questions using relevant information retrieved from uploaded business datasets.

---

## Project Goal

To build an integrated business intelligence platform that combines traditional analytics, predictive machine learning, and local AI-powered question answering.

The project demonstrates full-stack application development, REST API integration, relational database management, machine learning integration, AI workflows, containerization, and cloud deployment.

---

## Author

**Kavin Loyola S**

B.Tech – Computer Science and Engineering (Data Science)

- GitHub: [Kavinloyola777](https://github.com/Kavinloyola777)
- Project: [MERQORA](https://github.com/Kavinloyola777/Merqora)

