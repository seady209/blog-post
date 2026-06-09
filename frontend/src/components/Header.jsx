import React, { useContext, useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Header = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar navbar-expand-lg glass-nav fixed-top navbar-dark py-3">
      <div className="container">
        <Link className="navbar-brand d-flex align-items-center gap-2" to="/">
          <i className="bi bi-compass-fill text-gold fs-3"></i>
          <div>
            <span className="fw-bold tracking-tight text-white d-block lh-1">AREWA</span>
            <span className="fs-7 text-gold fw-semibold" style={{ fontSize: '0.75rem', letterSpacing: '0.05em' }}>FOR RENEWED HOPE</span>
          </div>
        </Link>
        
        <button className="navbar-toggler border-0" type="button" data-bs-toggle="collapse" data-bs-target="#navbarContent" aria-controls="navbarContent" aria-expanded="false" aria-label="Toggle navigation">
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarContent">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0 ms-lg-4 gap-2">
            <li className="nav-item">
              <Link className="nav-link text-light-hover" to="/">Home</Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link text-light-hover" to="/about">About Us</Link>
            </li>
            {user?.is_admin && (
              <li className="nav-item">
                <Link className="nav-link text-gold" to="/admin">
                  <i className="bi bi-speedometer2 me-1"></i> Admin Panel
                </Link>
              </li>
            )}
          </ul>

          <div className="d-flex align-items-center gap-3">
            {/* Theme Toggle Button */}
            <button className="btn btn-link text-gold p-0 fs-5" onClick={toggleTheme} title="Toggle Dark/Light Mode">
              {theme === 'dark' ? <i className="bi bi-sun-fill"></i> : <i className="bi bi-moon-fill text-dark"></i>}
            </button>

            {user ? (
              <div className="dropdown">
                <button className="btn btn-outline-light dropdown-toggle d-flex align-items-center gap-2" type="button" id="userMenu" data-bs-toggle="dropdown" aria-expanded="false">
                  <i className="bi bi-user-circle"></i>
                  <span>{user.username}</span>
                </button>
                <ul className="dropdown-menu dropdown-menu-end glass-card border-color py-2" aria-labelledby="userMenu">
                  <li>
                    <span className="dropdown-item-text text-muted fs-7">Logged in as {user.username}</span>
                  </li>
                  {user.is_admin && (
                    <li>
                      <Link className="dropdown-item text-gold" to="/admin">Dashboard</Link>
                    </li>
                  )}
                  <li><hr className="dropdown-divider border-color" /></li>
                  <li>
                    <button className="dropdown-item text-danger" onClick={handleLogout}>
                      <i className="bi bi-box-arrow-right me-2"></i>Logout
                    </button>
                  </li>
                </ul>
              </div>
            ) : (
              <div className="d-flex gap-2">
                <Link to="/login" className="btn btn-outline-gold px-3 py-1.5">Login</Link>
                <Link to="/register" className="btn btn-gold px-3 py-1.5">Sign Up</Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Header;
