import React from 'react';
import { Link } from 'react-router-dom';

const PostCard = ({ post, categories = [] }) => {
  const getCategoryName = (catId) => {
    const cat = categories.find((c) => c.id === catId);
    return cat ? cat.name : 'General';
  };

  // Simple reading time estimator (assumes 200 words per minute)
  const calculateReadTime = (text = '') => {
    const words = text.trim().split(/\s+/).length;
    const minutes = Math.ceil(words / 200);
    return `${minutes} min read`;
  };

  const formattedDate = new Date(post.created_at).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const banner = post.banner_image || 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?q=80&w=800&auto=format&fit=crop';

  return (
    <article className="card glass-card h-100 hover-lift overflow-hidden border-color">
      <div style={{ position: 'relative', height: '200px', overflow: 'hidden' }}>
        <img 
          src={banner} 
          alt={post.title} 
          className="w-100 h-100 object-fit-cover"
          style={{ transition: 'transform 0.5s ease' }}
          onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
          onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
        />
        <div style={{ position: 'absolute', top: '12px', left: '12px' }}>
          <span className="category-badge">
            {getCategoryName(post.category_id)}
          </span>
        </div>
      </div>

      <div className="card-body d-flex flex-column p-4">
        <h4 className="card-title mb-2 text-white">
          <Link to={`/posts/${post.slug}`} className="text-white text-decoration-none text-gold-hover">
            {post.title}
          </Link>
        </h4>
        
        <p className="card-text text-secondary mb-4 flex-grow-1" style={{ fontSize: '0.92rem', lineHeight: '1.5' }}>
          {post.summary.length > 130 ? `${post.summary.substring(0, 130)}...` : post.summary}
        </p>

        <div className="d-flex align-items-center justify-content-between text-muted fs-7 pt-3 border-top border-color">
          <div className="d-flex align-items-center gap-2">
            <i className="bi bi-person text-gold"></i>
            <span>{post.author}</span>
          </div>
          <div>{formattedDate}</div>
        </div>

        <div className="d-flex align-items-center justify-content-between mt-3 text-muted fs-7">
          <div className="d-flex gap-3">
            <span className="d-flex align-items-center gap-1">
              <i className="bi bi-eye"></i> {post.views}
            </span>
            <span className="d-flex align-items-center gap-1">
              <i className="bi bi-heart-fill text-danger"></i> {post.likes?.length || 0}
            </span>
          </div>
          <div>{calculateReadTime(post.content)}</div>
        </div>
      </div>
    </article>
  );
};

export default PostCard;
