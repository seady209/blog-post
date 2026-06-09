import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Login = () => {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    usernameOrEmail: '',
    password: ''
  });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(formData.usernameOrEmail, formData.password);
      navigate('/');
    } catch (err) {
      console.error("Login failure:", err);
      setError(err.response?.data?.detail || "Invalid credentials or backend connection lost.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5 mt-5">
      <div className="row justify-content-center py-5">
        <div className="col-md-6 col-lg-5">
          <div className="glass-card p-5 border-color">
            <div className="text-center mb-4">
              <i className="bi bi-compass-fill text-gold display-4 mb-2"></i>
              <h2 className="text-white fw-bold">Welcome Back</h2>
              <p className="text-secondary small">Login to access your profile and participate in discussions</p>
            </div>

            {error && (
              <div className="alert alert-danger bg-danger-subtle text-danger border-0 py-2 small mb-4" role="alert">
                <i className="bi bi-exclamation-circle-fill me-2"></i>{error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label text-white-50 small">Username or Email Address</label>
                <input 
                  type="text" 
                  name="usernameOrEmail"
                  className="form-control form-control-custom text-white" 
                  placeholder="admin or info@arewarenewedhope.org"
                  value={formData.usernameOrEmail}
                  onChange={handleChange}
                  required 
                />
              </div>

              <div className="mb-4">
                <label className="form-label text-white-50 small">Password</label>
                <input 
                  type="password" 
                  name="password"
                  className="form-control form-control-custom text-white" 
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  required 
                />
              </div>

              <button type="submit" className="btn btn-gold w-100 py-2.5 mb-3" disabled={loading}>
                {loading ? (
                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                ) : null}
                Sign In
              </button>
            </form>

            <div className="text-center mt-4 text-secondary small">
              Don't have an account? <Link to="/register" className="text-gold text-decoration-none fw-semibold">Register here</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
