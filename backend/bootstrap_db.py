import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from passlib.context import CryptContext
from datetime import datetime

MONGODB_URL = "mongodb://localhost:27017"
DATABASE_NAME = "arewa_renewed_hope"

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

categories = [
    {
        "name": "Politics & Advocacy",
        "slug": "politics-advocacy",
        "description": "Advocating for President Bola Ahmed Tinubu's renewed hope agenda and northern political consensus."
    },
    {
        "name": "Northern Development",
        "slug": "northern-development",
        "description": "Focusing on infrastructure, agriculture, and economic revitalization of Arewa."
    },
    {
        "name": "Youth & Women Empowerment",
        "slug": "youth-women-empowerment",
        "description": "Programs, education, and initiatives driving youth progress and women's roles."
    },
    {
        "name": "Education & Culture",
        "slug": "education-culture",
        "description": "Celebrating the heritage of Northern Nigeria and promoting qualitative education."
    },
    {
        "name": "News & Updates",
        "slug": "news-updates",
        "description": "Latest announcements and news related to Arewa for Renewed Hope."
    }
]

async def bootstrap():
    client = AsyncIOMotorClient(MONGODB_URL)
    db = client[DATABASE_NAME]
    
    print("Bootstrapping database...")
    
    # 1. Insert default categories
    for cat in categories:
        existing = await db.categories.find_one({"slug": cat["slug"]})
        if not existing:
            await db.categories.insert_one(cat)
            print(f"Created category: {cat['name']}")
        else:
            print(f"Category {cat['name']} already exists.")
            
    # 2. Create default Admin
    admin_username = "admin"
    admin_email = "admin@arewarenewedhope.org"
    admin_pass = "ArewaHope2026!"
    
    existing_admin = await db.users.find_one({"username": admin_username})
    if not existing_admin:
        hashed = pwd_context.hash(admin_pass)
        admin_user = {
            "username": admin_username,
            "email": admin_email,
            "hashed_password": hashed,
            "is_admin": True,
            "created_at": datetime.utcnow()
        }
        await db.users.insert_one(admin_user)
        print("----------------------------------------")
        print("Default Admin account created:")
        print(f"Username: {admin_username}")
        print(f"Email: {admin_email}")
        print(f"Password: {admin_pass}")
        print("Please change this password after your first login.")
        print("----------------------------------------")
    else:
        print("Admin account already exists.")
        
    client.close()

if __name__ == "__main__":
    asyncio.run(bootstrap())
