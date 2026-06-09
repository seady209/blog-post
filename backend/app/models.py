from pydantic import BaseModel, EmailStr, Field
from typing import List, Optional
from datetime import datetime

def dict_helper(doc) -> dict:
    if not doc:
        return {}
    new_doc = {**doc}
    if "_id" in new_doc:
        new_doc["id"] = str(new_doc["_id"])
        del new_doc["_id"]
    return new_doc

def list_helper(docs) -> List[dict]:
    return [dict_helper(doc) for doc in docs]

# User Schemas
class UserBase(BaseModel):
    username: str
    email: EmailStr

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    username_or_email: str
    password: str

class UserResponse(UserBase):
    id: str
    is_admin: bool
    created_at: datetime

    class Config:
        from_attributes = True

# Category Schemas
class CategoryBase(BaseModel):
    name: str
    slug: str
    description: Optional[str] = None

class CategoryCreate(CategoryBase):
    pass

class CategoryResponse(CategoryBase):
    id: str

    class Config:
        from_attributes = True

# Post Schemas
class PostBase(BaseModel):
    title: str
    slug: str
    summary: str
    content: str
    banner_image: Optional[str] = None
    category_id: str
    tags: List[str] = []
    published: bool = True

class PostCreate(PostBase):
    pass

class PostUpdate(BaseModel):
    title: Optional[str] = None
    slug: Optional[str] = None
    summary: Optional[str] = None
    content: Optional[str] = None
    banner_image: Optional[str] = None
    category_id: Optional[str] = None
    tags: Optional[List[str]] = None
    published: Optional[bool] = None

class PostResponse(PostBase):
    id: str
    views: int
    likes: List[str] = []  # list of user IDs who liked
    author: str  # username of creator
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# Comment Schemas
class CommentBase(BaseModel):
    content: str

class CommentCreate(CommentBase):
    pass

class CommentResponse(CommentBase):
    id: str
    post_id: str
    username: str
    email: str
    is_approved: bool
    created_at: datetime

    class Config:
        from_attributes = True

# Token Schemas
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None
    is_admin: Optional[bool] = False
