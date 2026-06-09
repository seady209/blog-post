from fastapi import APIRouter, Depends, HTTPException, status
from bson import ObjectId
from typing import List, Optional
from datetime import datetime
from app.database import get_db
from app.models import PostCreate, PostUpdate, PostResponse, dict_helper, list_helper
from app.routes.auth import get_current_user, get_current_admin, oauth2_scheme
from jose import jwt, JWTError
from app.config import settings

router = APIRouter(prefix="/posts", tags=["Posts"])

async def get_optional_admin(token: Optional[str] = Depends(oauth2_scheme)):
    if not token:
        return False
    try:
        payload = jwt.decode(token, settings.secret_key, algorithms=["HS256"])
        return payload.get("is_admin", False)
    except JWTError:
        return False

@router.get("", response_model=dict)
async def get_posts(
    search: Optional[str] = None,
    category_id: Optional[str] = None,
    skip: int = 0,
    limit: int = 10,
    is_admin: bool = Depends(get_optional_admin)
):
    db = get_db()
    query = {}
    
    # Readers can only see published posts, admins can see all
    if not is_admin:
        query["published"] = True
        
    if category_id:
        query["category_id"] = category_id
        
    if search:
        query["$or"] = [
            {"title": {"$regex": search, "$options": "i"}},
            {"summary": {"$regex": search, "$options": "i"}},
            {"content": {"$regex": search, "$options": "i"}}
        ]
        
    cursor = db.posts.find(query).sort("created_at", -1).skip(skip).limit(limit)
    posts = await cursor.to_list(length=limit)
    total = await db.posts.count_documents(query)
    
    return {
        "posts": list_helper(posts),
        "total": total,
        "skip": skip,
        "limit": limit
    }

@router.get("/{slug_or_id}", response_model=PostResponse)
async def get_post(slug_or_id: str, increment_views: bool = True):
    db = get_db()
    
    query = {}
    if ObjectId.is_valid(slug_or_id):
        query["$or"] = [{"_id": ObjectId(slug_or_id)}, {"slug": slug_or_id}]
    else:
        query["slug"] = slug_or_id
        
    post = await db.posts.find_one(query)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
        
    if increment_views:
        await db.posts.update_one(
            {"_id": post["_id"]},
            {"$inc": {"views": 1}}
        )
        post["views"] += 1
        
    return dict_helper(post)

@router.post("", response_model=PostResponse)
async def create_post(post: PostCreate, admin: dict = Depends(get_current_admin)):
    db = get_db()
    
    # Check if slug exists
    existing = await db.posts.find_one({"slug": post.slug})
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Post with this slug already exists"
        )
        
    post_dict = post.model_dump()
    post_dict["views"] = 0
    post_dict["likes"] = []
    post_dict["author"] = admin["username"]
    post_dict["created_at"] = datetime.utcnow()
    post_dict["updated_at"] = datetime.utcnow()
    
    result = await db.posts.insert_one(post_dict)
    post_dict["_id"] = result.inserted_id
    return dict_helper(post_dict)

@router.put("/{post_id}", response_model=PostResponse)
async def update_post(post_id: str, post_update: PostUpdate, admin: dict = Depends(get_current_admin)):
    db = get_db()
    
    if not ObjectId.is_valid(post_id):
        raise HTTPException(status_code=400, detail="Invalid Post ID")
        
    existing_post = await db.posts.find_one({"_id": ObjectId(post_id)})
    if not existing_post:
        raise HTTPException(status_code=404, detail="Post not found")
        
    update_data = {k: v for k, v in post_update.model_dump().items() if v is not None}
    
    # If slug is changing, verify unique slug
    if "slug" in update_data and update_data["slug"] != existing_post["slug"]:
        slug_dup = await db.posts.find_one({"slug": update_data["slug"]})
        if slug_dup:
            raise HTTPException(status_code=400, detail="Post with this slug already exists")
            
    if update_data:
        update_data["updated_at"] = datetime.utcnow()
        await db.posts.update_one(
            {"_id": ObjectId(post_id)},
            {"$set": update_data}
        )
        
    updated = await db.posts.find_one({"_id": ObjectId(post_id)})
    return dict_helper(updated)

@router.delete("/{post_id}")
async def delete_post(post_id: str, admin: dict = Depends(get_current_admin)):
    db = get_db()
    
    if not ObjectId.is_valid(post_id):
        raise HTTPException(status_code=400, detail="Invalid Post ID")
        
    # Also delete comments associated with this post
    await db.comments.delete_many({"post_id": post_id})
    
    result = await db.posts.delete_one({"_id": ObjectId(post_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Post not found")
        
    return {"message": "Post and associated comments deleted successfully"}

@router.post("/{post_id}/like", response_model=PostResponse)
async def toggle_like_post(post_id: str, current_user: dict = Depends(get_current_user)):
    db = get_db()
    
    if not ObjectId.is_valid(post_id):
        raise HTTPException(status_code=400, detail="Invalid Post ID")
        
    post = await db.posts.find_one({"_id": ObjectId(post_id)})
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
        
    user_id = current_user["id"]
    likes = post.get("likes", [])
    
    if user_id in likes:
        # Remove like
        await db.posts.update_one(
            {"_id": ObjectId(post_id)},
            {"$pull": {"likes": user_id}}
        )
    else:
        # Add like
        await db.posts.update_one(
            {"_id": ObjectId(post_id)},
            {"$push": {"likes": user_id}}
        )
        
    updated = await db.posts.find_one({"_id": ObjectId(post_id)})
    return dict_helper(updated)
