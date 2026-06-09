from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import connect_to_mongo, close_mongo_connection
from app.routes.auth import router as auth_router
from app.routes.posts import router as posts_router
from app.routes.comments import router as comments_router
from app.routes.categories import router as categories_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Connect to MongoDB
    await connect_to_mongo()
    yield
    # Shutdown: Close database connection
    await close_mongo_connection()

app = FastAPI(
    title="Arewa for Renewed Hope Agenda Blog API",
    description="API backend for Arewa for Renewed Hope Agenda Blog",
    version="1.0.0",
    lifespan=lifespan
)

# Allow CORS for development React client
origins = [
    "http://localhost:3000",
    "http://localhost:5173",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routes under the /api prefix
app.include_router(auth_router, prefix="/api")
app.include_router(posts_router, prefix="/api")
app.include_router(comments_router, prefix="/api")
app.include_router(categories_router, prefix="/api")

@app.get("/")
def read_root():
    return {"message": "Welcome to Arewa for Renewed Hope Agenda Blog API"}
