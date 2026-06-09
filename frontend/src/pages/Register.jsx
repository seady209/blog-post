import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Register = () => {
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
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
    
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    
    setLoading(true);
    try {
      await register(formData.username, formData.email, formData.password);
      setSuccess(true);
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (err) {
      console.error("Register failure:", err);
      setError(err.response?.data?.detail || "Registration failed. Try a different username/email.");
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
              <h2 className="text-white fw-bold">Supporter Registration</h2>
              <p className="text-secondary small">Join the Arewa for Renewed Hope Agenda</p>
            </div>

            {error && (
              <div className="alert alert-danger bg-danger-subtle text-danger border-0 py-2 small mb-4" role="alert">
                <i className="bi bi-exclamation-circle-fill me-2"></i>{error}
              </div>
            )}

            {success && (
              <div className="alert alert-success bg-success-subtle text-success border-0 py-2 small mb-4" role="alert">
                <i className="bi bi-check-circle-fill me-2"></i>Registration successful! Redirecting to login...
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label text-white-50 small">Username</label>
                <input 
                  type="text" 
                  name="username"
                  className="form-control form-control-custom text-white" 
                  placeholder="e.g. tinubusupporter"
                  value={formData.username}
                  onChange={handleChange}
                  required 
                />
              </div>

              <div className="mb-3">
                <label className="form-label text-white-50 small">Email Address</label>
                <input 
                  type="email" 
                  name="email"
                  className="form-control form-control-custom text-white" 
                  placeholder="email@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  required 
                />
              </div>

              <div className="mb-3">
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

              <div className="mb-4">
                <label className="form-label text-white-50 small">Confirm Password</label>
                <input 
                  type="password" 
                  name="confirmPassword"
                  className="form-control form-control-custom text-white" 
                  placeholder="••••••••"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required 
                />
              </div>

              <button type="submit" className="btn btn-gold w-100 py-2.5 mb-3" disabled={loading || success}>
                {loading ? (
                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                ) : null}
                Create Account
              </button>
            </form>

            <div className="text-center p-2 rounded bg-opacity-10 bg-info small text-muted">
              <i className="bi bi-info-circle me-1 text-gold"></i>
              Note: The first account registered on this system is automatically configured as the platform Administrator.
            </div>

            <div className="text-center mt-4 text-secondary small">
              Already have an account? <Link to="/login" className="text-gold text-decoration-none fw-semibold">Sign in</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
