from motor.motor_asyncio import AsyncIOMotorClient
from app.config import settings

class Database:
    client: AsyncIOMotorClient = None
    db = None

db_helper = Database()

def get_db():
    return db_helper.db

async def connect_to_mongo():
    db_helper.client = AsyncIOMotorClient(settings.mongodb_url)
    db_helper.db = db_helper.client[settings.database_name]
    
    # Create unique indexes to prevent duplicates
    await db_helper.db.users.create_index("email", unique=True)
    await db_helper.db.users.create_index("username", unique=True)
    await db_helper.db.posts.create_index("slug", unique=True)
    await db_helper.db.categories.create_index("slug", unique=True)

async def close_mongo_connection():
    if db_helper.client:
        db_helper.client.close()
