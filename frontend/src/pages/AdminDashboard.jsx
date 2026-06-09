import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';

const AdminDashboard = () => {
  const { user, loading: authLoading } = useContext(AuthContext);
  const navigate = useNavigate();

  // Route security guard
  useEffect(() => {
    if (!authLoading && (!user || !user.is_admin)) {
      navigate('/');
    }
  }, [user, authLoading, navigate]);

  const [activeTab, setActiveTab] = useState('posts');
  const [posts, setPosts] = useState([]);
  const [comments, setComments] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Post Form State
  const [showPostForm, setShowPostForm] = useState(false);
  const [editingPostId, setEditingPostId] = useState(null);
  const [postFormData, setPostFormData] = useState({
    title: '',
    slug: '',
    summary: '',
    content: '',
    category_id: '',
    banner_image: '',
    published: true
  });

  // Category Form State
  const [showCatForm, setShowCatForm] = useState(false);
  const [catFormData, setCatFormData] = useState({
    name: '',
    slug: '',
    description: ''
  });

  // Operations messages
  const [message, setMessage] = useState(null);

  // Fetch all dashboard data
  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // Fetch posts (with admin access to see drafts)
      const postsRes = await api.get('/posts', { params: { limit: 100 } });
      setPosts(postsRes.data.posts);

      // Fetch categories
      const catsRes = await api.get('/categories');
      setCategories(catsRes.data);

      // Fetch all comments (by loading comments for each post)
      // Since comments are fetched per post in this schema, we can map over posts to query comments,
      // or we could write a bulk endpoint. Let's do a map for all comments.
      let allComments = [];
      for (const p of postsRes.data.posts) {
        try {
          const comRes = await api.get(`/comments/post/${p.id}`);
          allComments = [...allComments, ...comRes.data];
        } catch (comErr) {
          console.error(`Error loading comments for post ${p.id}:`, comErr);
        }
      }
      setComments(allComments);
    } catch (err) {
      console.error("Dashboard load failed:", err);
      setMessage({ type: 'danger', text: 'Failed to fetch dashboard resource arrays.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.is_admin) {
      fetchDashboardData();
    }
  }, [user]);

  // Helper: auto-generate slug
  const generateSlug = (title) => {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
  };

  const handlePostTitleChange = (e) => {
    const title = e.target.value;
    setPostFormData(prev => ({
      ...prev,
      title,
      slug: editingPostId ? prev.slug : generateSlug(title)
    }));
  };

  // Post Submission
  const handlePostSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingPostId) {
        await api.put(`/posts/${editingPostId}`, postFormData);
        setMessage({ type: 'success', text: 'Article updated successfully!' });
      } else {
        await api.post('/posts', postFormData);
        setMessage({ type: 'success', text: 'Article created successfully!' });
      }
      setShowPostForm(false);
      setEditingPostId(null);
      resetPostForm();
      fetchDashboardData();
    } catch (err) {
      console.error(err);
      setMessage({ type: 'danger', text: err.response?.data?.detail || 'Post operation failed.' });
    }
  };

  const handleEditPost = (post) => {
    setEditingPostId(post.id);
    setPostFormData({
      title: post.title,
      slug: post.slug,
      summary: post.summary,
      content: post.content,
      category_id: post.category_id,
      banner_image: post.banner_image || '',
      published: post.published
    });
    setShowPostForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeletePost = async (postId) => {
    if (!window.confirm("Are you sure you want to delete this article? This will also remove all its comments.")) return;
    try {
      await api.delete(`/posts/${postId}`);
      setMessage({ type: 'success', text: 'Article deleted successfully.' });
      fetchDashboardData();
    } catch (err) {
      console.error(err);
      setMessage({ type: 'danger', text: 'Failed to delete article.' });
    }
  };

  const resetPostForm = () => {
    setPostFormData({
      title: '',
      slug: '',
      summary: '',
      content: '',
      category_id: categories[0]?.id || '',
      banner_image: '',
      published: true
    });
  };

  // Category Submission
  const handleCategorySubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/categories', catFormData);
      setMessage({ type: 'success', text: 'Category created successfully!' });
      setShowCatForm(false);
      setCatFormData({ name: '', slug: '', description: '' });
      fetchDashboardData();
    } catch (err) {
      console.error(err);
      setMessage({ type: 'danger', text: err.response?.data?.detail || 'Failed to create category.' });
    }
  };

  const handleDeleteCategory = async (catId) => {
    if (!window.confirm("Are you sure you want to delete this category?")) return;
    try {
      await api.delete(`/categories/${catId}`);
      setMessage({ type: 'success', text: 'Category deleted successfully.' });
      fetchDashboardData();
    } catch (err) {
      console.error(err);
      setMessage({ type: 'danger', text: 'Failed to delete category.' });
    }
  };

  // Comment Moderation
  const handleDeleteComment = async (commentId) => {
    if (!window.confirm("Are you sure you want to delete this comment?")) return;
    try {
      await api.delete(`/comments/${commentId}`);
      setMessage({ type: 'success', text: 'Comment removed.' });
      fetchDashboardData();
    } catch (err) {
      console.error(err);
      setMessage({ type: 'danger', text: 'Failed to delete comment.' });
    }
  };

  // Analytics helper
  const getAnalytics = () => {
    const totalPosts = posts.length;
    const totalViews = posts.reduce((sum, p) => sum + (p.views || 0), 0);
    const totalLikes = posts.reduce((sum, p) => sum + (p.likes?.length || 0), 0);
    const totalComments = comments.length;
    return { totalPosts, totalViews, totalLikes, totalComments };
  };

  if (authLoading || !user || !user.is_admin) {
    return (
      <div className="container py-5 mt-5 text-center">
        <div className="spinner-border text-gold mt-5" role="status"></div>
        <p className="text-muted mt-2">Checking admin credentials...</p>
      </div>
    );
  }

  const stats = getAnalytics();

  return (
    <div className="container py-5 mt-5">
      <div className="d-flex justify-content-between align-items-center mb-5 pb-3 border-bottom border-color">
        <div>
          <h1 className="text-white fw-bold mb-0">Admin Dashboard</h1>
          <p className="text-secondary mb-0">Manage articles, categories, comments, and track support metrics</p>
        </div>
        <button 
          className="btn btn-gold" 
          onClick={() => {
            resetPostForm();
            setEditingPostId(null);
            setShowPostForm(!showPostForm);
          }}
        >
          {showPostForm ? 'Close Editor' : 'Write New Article'}
        </button>
      </div>

      {/* Messages */}
      {message && (
        <div className={`alert alert-${message.type} alert-dismissible fade show bg-${message.type}-subtle text-${message.type} border-0 mb-4`} role="alert">
          {message.text}
          <button type="button" className="btn-close" onClick={() => setMessage(null)} aria-label="Close"></button>
        </div>
      )}

      {/* Post Editor Form */}
      {showPostForm && (
        <div className="glass-card p-5 border-color mb-5">
          <h3 className="text-white fw-bold mb-4">{editingPostId ? 'Edit Article' : 'Create New Article'}</h3>
          <form onSubmit={handlePostSubmit}>
            <div className="row g-4">
              <div className="col-md-6">
                <label className="form-label text-white-50">Post Title</label>
                <input 
                  type="text" 
                  className="form-control form-control-custom text-white" 
                  value={postFormData.title}
                  onChange={handlePostTitleChange}
                  required 
                />
              </div>
              <div className="col-md-6">
                <label className="form-label text-white-50">URL Slug</label>
                <input 
                  type="text" 
                  className="form-control form-control-custom text-white" 
                  value={postFormData.slug}
                  onChange={(e) => setPostFormData(prev => ({ ...prev, slug: generateSlug(e.target.value) }))}
                  required 
                />
              </div>
              <div className="col-md-6">
                <label className="form-label text-white-50">Category</label>
                <select 
                  className="form-select form-control-custom text-white"
                  value={postFormData.category_id}
                  onChange={(e) => setPostFormData(prev => ({ ...prev, category_id: e.target.value }))}
                  required
                >
                  <option value="">Select Category</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>
              <div className="col-md-6">
                <label className="form-label text-white-50">Banner Image URL</label>
                <input 
                  type="url" 
                  className="form-control form-control-custom text-white" 
                  placeholder="https://images.unsplash.com/... or blank"
                  value={postFormData.banner_image}
                  onChange={(e) => setPostFormData(prev => ({ ...prev, banner_image: e.target.value }))}
                />
              </div>
              <div className="col-12">
                <label className="form-label text-white-50">Summary / Excerpt (Short description for card)</label>
                <textarea 
                  className="form-control form-control-custom text-white" 
                  rows="2"
                  value={postFormData.summary}
                  onChange={(e) => setPostFormData(prev => ({ ...prev, summary: e.target.value }))}
                  required
                ></textarea>
              </div>
              <div className="col-12">
                <label className="form-label text-white-50">Content (Supports Markdown syntax)</label>
                <textarea 
                  className="form-control form-control-custom text-white" 
                  rows="10"
                  value={postFormData.content}
                  onChange={(e) => setPostFormData(prev => ({ ...prev, content: e.target.value }))}
                  required
                ></textarea>
              </div>
              <div className="col-12">
                <div className="form-check form-switch">
                  <input 
                    className="form-check-input" 
                    type="checkbox" 
                    id="publishedSwitch"
                    checked={postFormData.published}
                    onChange={(e) => setPostFormData(prev => ({ ...prev, published: e.target.checked }))}
                  />
                  <label className="form-check-label text-white" htmlFor="publishedSwitch">
                    Publish Article Immediately (Uncheck to save as draft)
                  </label>
                </div>
              </div>
              <div className="col-12 d-flex gap-2 mt-4">
                <button type="submit" className="btn btn-green px-4">Save Article</button>
                <button 
                  type="button" 
                  className="btn btn-outline-light px-4" 
                  onClick={() => { setShowPostForm(false); resetPostForm(); }}
                >
                  Cancel
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Tabs Selector */}
      <div className="d-flex border-bottom border-color mb-4 gap-4 overflow-auto">
        <button 
          onClick={() => setActiveTab('posts')}
          className={`btn px-3 pb-3 border-0 bg-transparent rounded-0 text-white ${activeTab === 'posts' ? 'border-bottom border-gold text-gold fw-bold' : 'opacity-50'}`}
        >
          Articles ({posts.length})
        </button>
        <button 
          onClick={() => setActiveTab('comments')}
          className={`btn px-3 pb-3 border-0 bg-transparent rounded-0 text-white ${activeTab === 'comments' ? 'border-bottom border-gold text-gold fw-bold' : 'opacity-50'}`}
        >
          Comments ({comments.length})
        </button>
        <button 
          onClick={() => setActiveTab('categories')}
          className={`btn px-3 pb-3 border-0 bg-transparent rounded-0 text-white ${activeTab === 'categories' ? 'border-bottom border-gold text-gold fw-bold' : 'opacity-50'}`}
        >
          Categories ({categories.length})
        </button>
        <button 
          onClick={() => setActiveTab('analytics')}
          className={`btn px-3 pb-3 border-0 bg-transparent rounded-0 text-white ${activeTab === 'analytics' ? 'border-bottom border-gold text-gold fw-bold' : 'opacity-50'}`}
        >
          Metrics & Stats
        </button>
      </div>

      {/* Loading state for dashboards */}
      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-gold" role="status"></div>
        </div>
      ) : (
        <div>
          {/* Posts Tab */}
          {activeTab === 'posts' && (
            <div className="glass-card p-4 border-color overflow-auto">
              <table className="table table-dark table-hover align-middle mb-0">
                <thead>
                  <tr>
                    <th>Image</th>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Views</th>
                    <th>Likes</th>
                    <th>Status</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {posts.map(p => (
                    <tr key={p.id}>
                      <td>
                        <img 
                          src={p.banner_image || 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?q=80&w=800&auto=format&fit=crop'} 
                          alt="" 
                          className="rounded" 
                          style={{ width: '50px', height: '35px', objectFit: 'cover' }}
                        />
                      </td>
                      <td>
                        <div className="fw-bold text-white">{p.title}</div>
                        <span className="small text-muted">/{p.slug}</span>
                      </td>
                      <td>{categories.find(c => c.id === p.category_id)?.name || 'General'}</td>
                      <td>{p.views}</td>
                      <td>{p.likes?.length || 0}</td>
                      <td>
                        <span className={`badge ${p.published ? 'bg-success' : 'bg-warning text-dark'}`}>
                          {p.published ? 'Published' : 'Draft'}
                        </span>
                      </td>
                      <td className="text-end">
                        <button className="btn btn-sm btn-outline-gold me-2" onClick={() => handleEditPost(p)}>
                          <i className="bi bi-pencil"></i>
                        </button>
                        <button className="btn btn-sm btn-outline-danger" onClick={() => handleDeletePost(p.id)}>
                          <i className="bi bi-trash"></i>
                        </button>
                      </td>
                    </tr>
                  ))}
                  {posts.length === 0 && (
                    <tr>
                      <td colSpan="7" className="text-center py-4 text-muted">No articles created yet.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Comments Tab */}
          {activeTab === 'comments' && (
            <div className="glass-card p-4 border-color overflow-auto">
              <table className="table table-dark table-hover align-middle mb-0">
                <thead>
                  <tr>
                    <th>Supporter</th>
                    <th>Email</th>
                    <th>Comment</th>
                    <th>Article</th>
                    <th>Date</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {comments.map(c => (
                    <tr key={c.id}>
                      <td className="fw-bold text-white">{c.username}</td>
                      <td>{c.email}</td>
                      <td style={{ maxWidth: '300px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {c.content}
                      </td>
                      <td>
                        <Link to={`/posts/${posts.find(p => p.id === c.post_id)?.slug}`} className="text-gold text-decoration-none">
                          {posts.find(p => p.id === c.post_id)?.title || 'View Post'}
                        </Link>
                      </td>
                      <td className="small text-muted">{new Date(c.created_at).toLocaleDateString()}</td>
                      <td className="text-end">
                        <button className="btn btn-sm btn-outline-danger" onClick={() => handleDeleteComment(c.id)}>
                          <i className="bi bi-trash"></i>
                        </button>
                      </td>
                    </tr>
                  ))}
                  {comments.length === 0 && (
                    <tr>
                      <td colSpan="6" className="text-center py-4 text-muted">No comments to moderate.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Categories Tab */}
          {activeTab === 'categories' && (
            <div>
              {/* Category creation card */}
              <div className="mb-4">
                <button 
                  className="btn btn-outline-gold btn-sm mb-3"
                  onClick={() => setShowCatForm(!showCatForm)}
                >
                  {showCatForm ? 'Close Category Form' : '+ Add New Category'}
                </button>

                {showCatForm && (
                  <div className="glass-card p-4 border-color mb-4" style={{ maxWidth: '500px' }}>
                    <h5 className="text-white fw-bold mb-3">Add Focus Category</h5>
                    <form onSubmit={handleCategorySubmit}>
                      <div className="mb-3">
                        <label className="form-label text-white-50 small">Category Name</label>
                        <input 
                          type="text" 
                          className="form-control form-control-custom text-white" 
                          value={catFormData.name}
                          onChange={(e) => setCatFormData(prev => ({ 
                            ...prev, 
                            name: e.target.value,
                            slug: generateSlug(e.target.value)
                          }))}
                          required 
                        />
                      </div>
                      <div className="mb-3">
                        <label className="form-label text-white-50 small">Slug URL</label>
                        <input 
                          type="text" 
                          className="form-control form-control-custom text-white" 
                          value={catFormData.slug}
                          onChange={(e) => setCatFormData(prev => ({ ...prev, slug: generateSlug(e.target.value) }))}
                          required 
                        />
                      </div>
                      <div className="mb-3">
                        <label className="form-label text-white-50 small">Description</label>
                        <input 
                          type="text" 
                          className="form-control form-control-custom text-white" 
                          value={catFormData.description}
                          onChange={(e) => setCatFormData(prev => ({ ...prev, description: e.target.value }))}
                        />
                      </div>
                      <button type="submit" className="btn btn-gold btn-sm">Create Category</button>
                    </form>
                  </div>
                )}
              </div>

              <div className="glass-card p-4 border-color overflow-auto">
                <table className="table table-dark table-hover align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Slug URL</th>
                      <th>Description</th>
                      <th className="text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {categories.map(cat => (
                      <tr key={cat.id}>
                        <td className="fw-bold text-white">{cat.name}</td>
                        <td><code>/{cat.slug}</code></td>
                        <td>{cat.description || <em className="text-muted">None</em>}</td>
                        <td className="text-end">
                          <button className="btn btn-sm btn-outline-danger" onClick={() => handleDeleteCategory(cat.id)}>
                            <i className="bi bi-trash"></i>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Metrics Panel */}
          {activeTab === 'analytics' && (
            <div className="row g-4">
              <div className="col-md-3">
                <div className="p-4 glass-card border-color text-center">
                  <i className="bi bi-journal-text text-gold display-5 mb-2 d-inline-block"></i>
                  <h5 className="text-white-50">Total Articles</h5>
                  <h2 className="text-white fw-bold mb-0">{stats.totalPosts}</h2>
                </div>
              </div>
              <div className="col-md-3">
                <div className="p-4 glass-card border-color text-center">
                  <i className="bi bi-eye text-gold display-5 mb-2 d-inline-block"></i>
                  <h5 className="text-white-50">Total Views</h5>
                  <h2 className="text-white fw-bold mb-0">{stats.totalViews}</h2>
                </div>
              </div>
              <div className="col-md-3">
                <div className="p-4 glass-card border-color text-center">
                  <i className="bi bi-heart text-gold display-5 mb-2 d-inline-block"></i>
                  <h5 className="text-white-50">Total Support Likes</h5>
                  <h2 className="text-white fw-bold mb-0">{stats.totalLikes}</h2>
                </div>
              </div>
              <div className="col-md-3">
                <div className="p-4 glass-card border-color text-center">
                  <i className="bi bi-chat-left-dots text-gold display-5 mb-2 d-inline-block"></i>
                  <h5 className="text-white-50">Total Comments</h5>
                  <h2 className="text-white fw-bold mb-0">{stats.totalComments}</h2>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
