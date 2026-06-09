from fastapi import APIRouter, Depends, HTTPException, status
from bson import ObjectId
from typing import List, Optional
from datetime import datetime

from app.database import get_db
from app.models import CommentCreate, CommentResponse, dict_helper, list_helper
from app.routes.auth import get_current_user, get_current_admin, get_optional_admin

router = APIRouter(prefix="/comments", tags=["Comments"])

@router.get("/post/{post_id}", response_model=List[CommentResponse])
async def get_comments(post_id: str, is_admin: bool = Depends(get_optional_admin)):
    db = get_db()
    query = {"post_id": post_id}
    if not is_admin:
        query["is_approved"] = True
    cursor = db.comments.find(query).sort("created_at", -1)
    comments = await cursor.to_list(length=200)
    return list_helper(comments)

@router.post("/post/{post_id}", response_model=CommentResponse)
async def create_comment(post_id: str, comment: CommentCreate, current_user: dict = Depends(get_current_user)):
    db = get_db()
    
    if not ObjectId.is_valid(post_id):
        raise HTTPException(status_code=400, detail="Invalid Post ID")
    post = await db.posts.find_one({"_id": ObjectId(post_id)})
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
        
    comment_dict = {
        "post_id": post_id,
        "username": current_user["username"],
        "email": current_user["email"],
        "content": comment.content,
        "is_approved": True,  # approved by default for instant interactivity
        "created_at": datetime.utcnow()
    }
    result = await db.comments.insert_one(comment_dict)
    comment_dict["_id"] = result.inserted_id
    return dict_helper(comment_dict)

@router.put("/{comment_id}/approve", response_model=CommentResponse)
async def approve_comment(comment_id: str, admin: dict = Depends(get_current_admin)):
    db = get_db()
    if not ObjectId.is_valid(comment_id):
        raise HTTPException(status_code=400, detail="Invalid Comment ID")
    result = await db.comments.update_one(
        {"_id": ObjectId(comment_id)},
        {"$set": {"is_approved": True}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Comment not found")
    updated = await db.comments.find_one({"_id": ObjectId(comment_id)})
    return dict_helper(updated)

@router.delete("/{comment_id}")
async def delete_comment(comment_id: str, current_user: dict = Depends(get_current_user)):
    db = get_db()
    if not ObjectId.is_valid(comment_id):
        raise HTTPException(status_code=400, detail="Invalid Comment ID")
    
    comment = await db.comments.find_one({"_id": ObjectId(comment_id)})
    if not comment:
        raise HTTPException(status_code=404, detail="Comment not found")
        
    # Check if user is admin or the author of the comment
    if not current_user.get("is_admin", False) and comment["username"] != current_user["username"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to delete this comment"
        )
        
    await db.comments.delete_one({"_id": ObjectId(comment_id)})
    return {"message": "Comment deleted successfully"}
