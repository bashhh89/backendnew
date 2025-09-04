# AnythingLLM SaaS Backend Blueprint

This repository contains a feature-complete, reusable FastAPI backend designed to build a multi-tenant SaaS application on top of an [AnythingLLM](https://useanything.com/) instance.

This backend acts as a secure management layer, allowing you to safely provide sandboxed AI agent functionality to multiple, isolated users without exposing your master AnythingLLM API key.

**Version: 1.4.0**

---

## Core Features

This backend provides all the necessary API endpoints to support a fully functional SaaS platform, including:

- **Secure Multi-Tenancy:** The core architectural pattern is to create a dedicated, isolated AnythingLLM workspace for each registered user.
- **User Registration:** Endpoint to register new users, which automatically provisions a new agent workspace for them.
- **Agent Customization:** Endpoint to update an agent's core settings, starting with the system prompt.
- **Knowledge Ingestion:** Endpoint to handle file uploads, allowing users to add documents to their agent's knowledge base.
- **Secure Chat Proxy:** Endpoint to send user messages to their specific agent and return the response, without ever exposing credentials to the client.

---

## Getting Started

### Prerequisites

- Python 3.8+
- An active and accessible AnythingLLM instance.

### 1. Clone the Repository

```bash
git clone https://github.com/bashhh89/blueprintanythingllmbackend.git
cd blueprintanythingllmbackend
```

### 2. Set Up the Environment

It is highly recommended to use a Python virtual environment.

```bash
# Create a virtual environment
python3 -m venv venv

# Activate the virtual environment
# On macOS and Linux:
source venv/bin/activate
# On Windows:
# .\\venv\\Scripts\\activate
```

### 3. Configure Your Instance

This project uses a `.env` file to manage secret keys and instance URLs.

- Create a file named `.env` in the root of the project directory.
- Copy the contents of `.env.example` into it and fill in your details.

**.env.example:**
```env
# Your AnythingLLM instance URL, including the /api suffix
ANYTHINGLLM_BASE_URL="https://your-anything-llm-instance.com/api"

# Your master AnythingLLM API Key
ANYTHINGLLM_API_KEY="YOUR-SECRET-API-KEY"
```

### 4. Install Dependencies

Install all the required Python packages.

```bash
pip install -r requirements.txt
```

### 5. Run the Server

Use Uvicorn to run the FastAPI application. The `--reload` flag enables hot-reloading for development.

```bash
uvicorn app.main:app --reload
```

The server will start, typically on `http://127.0.0.1:8000`.

---

## API Documentation

Once the server is running, the interactive API documentation (powered by Swagger UI) is automatically available at:

[**http://127.0.0.1:8000/docs**](http://127.0.0.1:8000/docs)

From this interface, you can explore and test every available endpoint directly from your browser.

---

## Project Structure

```
/saas_backend
|-- /app
|   |-- /api
|   |   |-- routes.py       # API endpoint definitions
|   |-- /core
|   |   |-- config.py       # Configuration and .env loading
|   |-- /services
|   |   |-- anythingllm.py  # Service layer for all AnythingLLM interactions
|   |-- main.py             # Main FastAPI app initialization
|   |-- models.py           # Pydantic data models
|-- .env                    # (You create this) Your secret keys
|-- .env.example            # Example environment file
|-- requirements.txt        # Python dependencies
|-- README.md               # This file