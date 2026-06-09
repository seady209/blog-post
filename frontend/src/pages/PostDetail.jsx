import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';

const PostDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  
  const [post, setPost] = useState(null);
  const [category, setCategory] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [loading, setLoading] = useState(true);
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [likeLoading, setLikeLoading] = useState(false);
  const [error, setError] = useState(null);
  const [commentSuccess, setCommentSuccess] = useState(false);

  useEffect(() => {
    const fetchPostData = async () => {
      setLoading(true);
      try {
        // Fetch post detail
        const postRes = await api.get(`/posts/${slug}`);
        const postData = postRes.data;
        setPost(postData);

        // Fetch category detail
        try {
          const catsRes = await api.get('/categories');
          const cat = catsRes.data.find(c => c.id === postData.category_id);
          setCategory(cat);
        } catch (catErr) {
          console.error("Failed to load category metadata:", catErr);
        }

        // Fetch comments
        fetchComments(postData.id);
        setError(null);
      } catch (err) {
        console.error("Error fetching post details:", err);
        setError("Article not found or server is unreachable.");
      } finally {
        setLoading(false);
      }
    };

    fetchPostData();
  }, [slug]);

  const fetchComments = async (postId) => {
    setCommentsLoading(true);
    try {
      const res = await api.get(`/comments/post/${postId}`);
      setComments(res.data);
    } catch (err) {
      console.error("Failed to load comments:", err);
    } finally {
      setCommentsLoading(false);
    }
  };

  const handleLike = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (likeLoading) return;
    setLikeLoading(true);
    try {
      const res = await api.post(`/posts/${post.id}/like`);
      setPost(res.data);
    } catch (err) {
      console.error("Failed to toggle like:", err);
    } finally {
      setLikeLoading(false);
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    try {
      const res = await api.post(`/comments/post/${post.id}`, {
        content: commentText
      });
      // Append comment to the list
      setComments(prev => [res.data, ...prev]);
      setCommentText('');
      setCommentSuccess(true);
      setTimeout(() => setCommentSuccess(false), 3000);
    } catch (err) {
      console.error("Failed to submit comment:", err);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm("Are you sure you want to delete this comment?")) return;
    try {
      await api.delete(`/comments/${commentId}`);
      setComments(prev => prev.filter(c => c.id !== commentId));
    } catch (err) {
      console.error("Failed to delete comment:", err);
    }
  };

  if (loading) {
    return (
      <div className="container py-5 mt-5 text-center">
        <div className="spinner-border text-gold mt-5" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="text-muted mt-2">Loading article contents...</p>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="container py-5 mt-5 text-center">
        <div className="glass-card p-5 max-w-600 mx-auto mt-5 border-color">
          <i className="bi bi-exclamation-octagon text-danger display-4"></i>
          <h2 className="text-white mt-3 fw-bold">Article Not Found</h2>
          <p className="text-secondary">{error || "The requested article could not be loaded."}</p>
          <Link to="/" className="btn btn-gold mt-3">Back to Home</Link>
        </div>
      </div>
    );
  }

  const userHasLiked = user && post.likes?.includes(user.id);
  const formattedDate = new Date(post.created_at).toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });

  return (
    <div className="py-5 mt-5">
      {/* Article Header */}
      <header className="py-5" style={{ background: 'linear-gradient(180deg, rgba(13, 92, 58, 0.2) 0%, rgba(11, 15, 23, 0) 100%)' }}>
        <div className="container">
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb mb-4">
              <li className="breadcrumb-item"><Link to="/" className="text-gold text-decoration-none">Home</Link></li>
              <li className="breadcrumb-item active text-secondary" aria-current="page">{category?.name || 'General'}</li>
            </ol>
          </nav>
          
          <h1 className="display-4 fw-bold text-white mb-4" style={{ letterSpacing: '-0.02em' }}>
            {post.title}
          </h1>

          <div className="d-flex flex-wrap align-items-center gap-4 text-secondary fs-6 pb-4 border-bottom border-color">
            <div className="d-flex align-items-center gap-2">
              <i className="bi bi-person-fill text-gold"></i>
              <span className="text-white fw-semibold">{post.author}</span>
            </div>
            <div className="d-flex align-items-center gap-2">
              <i className="bi bi-calendar-event-fill text-gold"></i>
              <span>{formattedDate}</span>
            </div>
            <div className="d-flex align-items-center gap-2">
              <i className="bi bi-clock-fill text-gold"></i>
              <span>{Math.ceil(post.content.trim().split(/\s+/).length / 200)} min read</span>
            </div>
          </div>
        </div>
      </header>

      {/* Article Content */}
      <main className="container py-4">
        <div className="row g-5">
          <div className="col-lg-8">
            {/* Banner Image */}
            {post.banner_image && (
              <div className="mb-5 rounded-4 overflow-hidden shadow-lg border border-color" style={{ maxHeight: '420px' }}>
                <img src={post.banner_image} alt={post.title} className="w-100 h-100 object-fit-cover" />
              </div>
            )}

            {/* Content Body */}
            <div className="text-secondary fs-5 lh-lg mb-5 article-body">
              <ReactMarkdown>{post.content}</ReactMarkdown>
            </div>

            {/* Like and Stats Section */}
            <div className="d-flex align-items-center justify-content-between p-4 glass-card border-color mb-5">
              <div className="d-flex align-items-center gap-4">
                <button 
                  onClick={handleLike} 
                  disabled={likeLoading}
                  className={`btn d-flex align-items-center gap-2 px-4 py-2 rounded-3 fs-6 ${userHasLiked ? 'btn-danger text-white' : 'btn-outline-gold'}`}
                >
                  <i className={`bi ${userHasLiked ? 'bi-heart-fill' : 'bi-heart'}`}></i>
                  <span>{userHasLiked ? 'Liked!' : 'Like This'}</span>
                  <span className="badge bg-dark text-white rounded-pill ms-1">{post.likes?.length || 0}</span>
                </button>
                <div className="text-secondary">
                  <i className="bi bi-eye-fill text-gold me-2"></i>
                  <span>{post.views} Views</span>
                </div>
              </div>
              
              {/* Share placeholder */}
              <div className="d-flex align-items-center gap-2">
                <span className="text-muted small">Share:</span>
                <button className="btn btn-sm btn-outline-light rounded-circle" onClick={() => navigator.clipboard.writeText(window.location.href)} title="Copy link">
                  <i className="bi bi-link-45deg"></i>
                </button>
              </div>
            </div>

            {/* Comments Section */}
            <section className="comments-section">
              <h3 className="text-white fw-bold mb-4 d-flex align-items-center gap-2">
                <i className="bi bi-chat-text-fill text-gold"></i>
                <span>Discussion ({comments.length})</span>
              </h3>

              {/* Comment Submission Form */}
              {user ? (
                <div className="glass-card p-4 border-color mb-4">
                  <h5 className="text-white mb-3 fw-bold">Leave a Comment</h5>
                  {commentSuccess && (
                    <div className="alert alert-success bg-success-subtle text-success border-0 py-2 small" role="alert">
                      Comment posted successfully!
                    </div>
                  )}
                  <form onSubmit={handleCommentSubmit}>
                    <div className="mb-3">
                      <textarea 
                        className="form-control form-control-custom text-white" 
                        rows="4" 
                        placeholder="Share your thoughts on this agenda..."
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        required
                      ></textarea>
                    </div>
                    <button type="submit" className="btn btn-green px-4">Post Comment</button>
                  </form>
                </div>
              ) : (
                <div className="p-4 rounded-4 text-center border-color mb-4" style={{ background: 'rgba(212, 175, 55, 0.05)', border: '1px dashed var(--accent-gold)' }}>
                  <p className="text-secondary mb-3">You must be logged in to participate in the discussion.</p>
                  <div className="d-flex justify-content-center gap-2">
                    <Link to="/login" className="btn btn-outline-gold btn-sm">Login</Link>
                    <Link to="/register" className="btn btn-gold btn-sm">Sign Up</Link>
                  </div>
                </div>
              )}

              {/* Comments List */}
              {commentsLoading ? (
                <div className="text-center py-4">
                  <div className="spinner-border spinner-border-sm text-gold" role="status"></div>
                </div>
              ) : comments.length > 0 ? (
                <div className="d-flex flex-column gap-3">
                  {comments.map((comment) => (
                    <div className="p-4 glass-card border-color d-flex gap-3" key={comment.id}>
                      <div className="rounded-circle d-flex align-items-center justify-content-center bg-gold text-dark fw-bold" style={{ width: '40px', height: '40px', flexShrink: 0 }}>
                        {comment.username.substring(0, 2).toUpperCase()}
                      </div>
                      <div className="flex-grow-1">
                        <div className="d-flex align-items-center justify-content-between mb-1">
                          <span className="text-white fw-bold">{comment.username}</span>
                          <span className="text-muted small">{new Date(comment.created_at).toLocaleDateString()}</span>
                        </div>
                        <p className="text-secondary mb-0 fs-6" style={{ whiteSpace: 'pre-line' }}>
                          {comment.content}
                        </p>
                      </div>
                      {(user?.is_admin || user?.username === comment.username) && (
                        <div>
                          <button onClick={() => handleDeleteComment(comment.id)} className="btn btn-link text-danger p-0" title="Delete Comment">
                            <i className="bi bi-trash"></i>
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted text-center py-4">No comments yet. Start the conversation!</p>
              )}
            </section>
          </div>

          {/* Right column - Side panel with quick details */}
          <div className="col-lg-4">
            <div className="glass-card p-4 border-color sticky-lg-top" style={{ top: '100px', zIndex: 1 }}>
              <h4 className="text-white mb-3 pb-2 border-bottom border-color">Organization</h4>
              <div className="d-flex align-items-center gap-3 mb-3">
                <i className="bi bi-compass text-gold fs-2"></i>
                <div>
                  <h6 className="text-white fw-bold mb-0">Arewa for Renewed Hope</h6>
                  <span className="text-muted small">Advocacy Platform</span>
                </div>
              </div>
              <p className="text-secondary small mb-4">
                We believe in Northern Nigeria's potential. Join us in discussing, supporting, 
                and building the agricultural, educational, and political agenda for our nation.
              </p>
              <Link to="/" className="btn btn-outline-gold w-100">
                <i className="bi bi-arrow-left me-2"></i> Back to Blog Feed
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default PostDetail;
