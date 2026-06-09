from fastapi import APIRouter, Depends, HTTPException, status
from bson import ObjectId
from typing import List

from app.database import get_db
from app.models import CategoryCreate, CategoryResponse, dict_helper, list_helper
from app.routes.auth import get_current_admin

router = APIRouter(prefix="/categories", tags=["Categories"])

@router.get("", response_model=List[CategoryResponse])
async def get_categories():
    db = get_db()
    cursor = db.categories.find()
    categories = await cursor.to_list(length=100)
    return list_helper(categories)

@router.post("", response_model=CategoryResponse)
async def create_category(category: CategoryCreate, admin: dict = Depends(get_current_admin)):
    db = get_db()
    existing = await db.categories.find_one({"slug": category.slug})
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Category with this slug already exists"
        )
    cat_dict = category.model_dump()
    result = await db.categories.insert_one(cat_dict)
    cat_dict["_id"] = result.inserted_id
    return dict_helper(cat_dict)

@router.put("/{cat_id}", response_model=CategoryResponse)
async def update_category(cat_id: str, category: CategoryCreate, admin: dict = Depends(get_current_admin)):
    db = get_db()
    if not ObjectId.is_valid(cat_id):
        raise HTTPException(status_code=400, detail="Invalid Category ID")
    
    result = await db.categories.update_one(
        {"_id": ObjectId(cat_id)},
        {"$set": category.model_dump()}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Category not found")
        
    updated = await db.categories.find_one({"_id": ObjectId(cat_id)})
    return dict_helper(updated)

@router.delete("/{cat_id}")
async def delete_category(cat_id: str, admin: dict = Depends(get_current_admin)):
    db = get_db()
    if not ObjectId.is_valid(cat_id):
        raise HTTPException(status_code=400, detail="Invalid Category ID")
        
    result = await db.categories.delete_one({"_id": ObjectId(cat_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Category not found")
    return {"message": "Category deleted successfully"}
