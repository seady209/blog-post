import React, { useState, useEffect } from 'react';
import api from '../services/api';
import PostCard from '../components/PostCard';
import Sidebar from '../components/Sidebar';

const Home = () => {
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Pagination
  const [skip, setSkip] = useState(0);
  const [limit] = useState(6);
  const [totalPosts, setTotalPosts] = useState(0);

  // Fetch categories on mount
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await api.get('/categories');
        setCategories(res.data);
      } catch (err) {
        console.error('Failed to load categories:', err);
      }
    };
    fetchCategories();
  }, []);

  // Fetch posts when dependencies change
  useEffect(() => {
    const fetchPosts = async () => {
      setLoading(true);
      try {
        const res = await api.get('/posts', {
          params: {
            search: searchQuery || undefined,
            category_id: selectedCategory || undefined,
            skip: skip,
            limit: limit,
          },
        });
        
        if (skip === 0) {
          setPosts(res.data.posts);
        } else {
          setPosts((prev) => [...prev, ...res.data.posts]);
        }
        setTotalPosts(res.data.total);
        setError(null);
      } catch (err) {
        console.error('Failed to load posts:', err);
        setError('Could not connect to the server. Please ensure the backend is running.');
      } finally {
        setLoading(false);
      }
    };
    fetchPosts();
  }, [selectedCategory, searchQuery, skip, limit]);

  const handleCategorySelect = (catId) => {
    setSelectedCategory(catId);
    setSkip(0); // Reset page on category change
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setSkip(0); // Reset page on search
  };

  const handleLoadMore = () => {
    setSkip((prev) => prev + limit);
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="hero-section text-center text-white">
        <div className="container py-4">
          <div className="row justify-content-center">
            <div className="col-lg-9">
              <div className="hero-badge">
                <i className="bi bi-star-fill text-gold"></i>
                <span>Arewa for Renewed Hope Agenda</span>
              </div>
              <h1 className="display-4 fw-extrabold text-white mb-3 tracking-tight">
                Uniting Northern Nigeria for <span className="text-gold">Progress and Stability</span>
              </h1>
              <p className="lead text-light opacity-90 mb-4 mx-auto" style={{ maxWidth: '750px', fontSize: '1.2rem' }}>
                Advocating developmental reforms, agricultural expansion, qualitative education, 
                and solid political alignment with President Bola Ahmed Tinubu's Renewed Hope Agenda.
              </p>
              <div className="d-flex justify-content-center gap-3">
                <a href="#blog-feed" className="btn btn-gold btn-lg px-4">Read Our Blog</a>
                <a href="/about" className="btn btn-outline-light btn-lg px-4">Who We Are</a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main content */}
      <main className="container py-5" id="blog-feed">
        <div className="row g-4">
          {/* Blog Feed */}
          <div className="col-lg-8">
            {/* Search Bar */}
            <div className="glass-card p-4 mb-4 border-color">
              <form onSubmit={handleSearchSubmit} className="d-flex gap-2">
                <div className="position-relative flex-grow-1">
                  <i className="bi bi-search text-muted position-absolute" style={{ left: '14px', top: '13px' }}></i>
                  <input 
                    type="text" 
                    className="form-control form-control-custom w-100 ps-5" 
                    placeholder="Search articles, agendas, and news..." 
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setSkip(0);
                    }}
                  />
                </div>
                <button type="submit" className="btn btn-green px-4">Search</button>
              </form>
            </div>

            {/* Error Message */}
            {error && (
              <div className="alert alert-danger bg-danger-subtle text-danger border-0 p-4 rounded-4" role="alert">
                <h5 className="alert-heading fw-bold"><i className="bi bi-exclamation-triangle-fill me-2"></i>Connection Error</h5>
                <p className="mb-0">{error}</p>
              </div>
            )}

            {/* Posts Grid */}
            <div className="row g-4">
              {posts.length > 0 ? (
                posts.map((post) => (
                  <div className="col-md-6" key={post.id}>
                    <PostCard post={post} categories={categories} />
                  </div>
                ))
              ) : (
                !loading && !error && (
                  <div className="col-12 text-center py-5 glass-card border-color">
                    <i className="bi bi-journal-x text-gold display-3"></i>
                    <h4 className="text-white mt-3 fw-bold">No Articles Found</h4>
                    <p className="text-secondary">We couldn't find any articles matching your search criteria.</p>
                  </div>
                )
              )}
            </div>

            {/* Skeletons Loading state */}
            {loading && (
              <div className="text-center py-5">
                <div className="spinner-border text-gold" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
                <p className="text-muted mt-2">Fetching articles...</p>
              </div>
            )}

            {/* Load More Button */}
            {!loading && posts.length < totalPosts && (
              <div className="text-center mt-5">
                <button className="btn btn-outline-gold px-4 py-2" onClick={handleLoadMore}>
                  <i className="bi bi-arrow-down me-2"></i> Load More Articles
                </button>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="col-lg-4">
            <Sidebar 
              categories={categories} 
              selectedCategory={selectedCategory} 
              onSelectCategory={handleCategorySelect} 
            />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Home;
