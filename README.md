# Arewa for Renewed Hope Agenda Blog

This is a beautiful, full-stack blog and advocacy platform built for the **Arewa for Renewed Hope Agenda** (a political organization in Northern Nigeria promoting agricultural modernization, education, and political alignment with President Bola Ahmed Tinubu's administration).

## Tech Stack
*   **Frontend**: React.js (Vite), Bootstrap 5, Custom Glassmorphic CSS, React Router, React Markdown, Axios.
*   **Backend**: FastAPI, Async Motor Driver, JWT Auth (python-jose), Password hashing (passlib).
*   **Database**: MongoDB.

---

## Getting Started

### 1. Database Setup (MongoDB)
The backend expects MongoDB to be running at `mongodb://localhost:27017` by default. You have two options:

#### Option A: Docker Compose (Recommended)
If you have Docker installed, you can spin up a containerized MongoDB service instantly:
```bash
docker-compose up -d
```

#### Option B: Local MongoDB Server
If you installed MongoDB locally on Windows, make sure the MongoDB Service is running.

---

### 2. Backend Setup (FastAPI)
Open a terminal in the project directory:

1.  **Navigate to the backend folder and create a virtual environment**:
    ```powershell
    cd backend
    python -m venv venv
    ```
2.  **Activate the virtual environment**:
    *   **PowerShell**:
        ```powershell
        .\venv\Scripts\Activate.ps1
        ```
    *   **CMD**:
        ```cmd
        venv\Scripts\activate.bat
        ```
3.  **Install dependencies**:
    ```bash
    pip install -r requirements.txt
    ```
4.  **Seed the Database (Create default categories & Admin user)**:
    ```bash
    python bootstrap_db.py
    ```
5.  **Run the Server**:
    ```bash
    uvicorn app.main:app --reload
    ```
    The API will be available at `http://localhost:8000`. You can inspect the interactive OpenAPI documentation at `http://localhost:8000/docs`.

---

### 3. Frontend Setup (React)
Open a new terminal in the project directory:

1.  **Navigate to the frontend folder**:
    ```bash
    cd frontend
    ```
2.  **Install dependencies**:
    ```bash
    cmd /c npm install
    ```
3.  **Run the Development Server**:
    ```bash
    cmd /c npm run dev
    ```
    Open your browser and navigate to `http://localhost:5173`.

---

## Seed Admin Credentials
Running the `bootstrap_db.py` script automatically creates an initial administrative account for posting articles:
*   **Username**: `admin`
*   **Password**: `ArewaHope2026!`
*   **Email**: `admin@arewarenewedhope.org`

*Please log in, navigate to the Admin Panel, write posts, moderate comments, and update your password.*
