import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="py-5 mt-5" style={{ background: 'var(--bg-card)', borderTop: '1px solid var(--border-color)' }}>
      <div className="container">
        <div className="row g-4 justify-content-between">
          <div className="col-lg-5">
            <Link className="d-flex align-items-center gap-2 mb-3 text-decoration-none" to="/">
              <i className="bi bi-compass-fill text-gold fs-3"></i>
              <span className="fw-bold fs-4 text-white">Arewa for Renewed Hope Agenda</span>
            </Link>
            <p className="text-secondary" style={{ fontSize: '0.9rem', lineHeight: '1.6' }}>
              We are a dedicated political advocacy organization in Northern Nigeria. We promote unity, 
              cultural preservation, agricultural modernization, infrastructural development, and political consensus, 
              fully aligned with President Bola Ahmed Tinubu's Renewed Hope Agenda.
            </p>
            <div className="d-flex gap-3 mt-4">
              <a href="#" className="text-gold fs-5 hover-lift"><i className="bi bi-facebook"></i></a>
              <a href="#" className="text-gold fs-5 hover-lift"><i className="bi bi-twitter-x"></i></a>
              <a href="#" className="text-gold fs-5 hover-lift"><i className="bi bi-instagram"></i></a>
              <a href="#" className="text-gold fs-5 hover-lift"><i className="bi bi-youtube"></i></a>
            </div>
          </div>
          
          <div className="col-md-3">
            <h5 className="text-white mb-3 fw-bold">Quick Links</h5>
            <ul className="list-unstyled d-flex flex-column gap-2" style={{ fontSize: '0.9rem' }}>
              <li><Link to="/" className="text-secondary text-decoration-none text-gold-hover">Home</Link></li>
              <li><Link to="/about" className="text-secondary text-decoration-none text-gold-hover">About Us</Link></li>
              <li><Link to="/login" className="text-secondary text-decoration-none text-gold-hover">Login</Link></li>
              <li><Link to="/register" className="text-secondary text-decoration-none text-gold-hover">Register</Link></li>
            </ul>
          </div>

          <div className="col-md-3">
            <h5 className="text-white mb-3 fw-bold">Contact Info</h5>
            <ul className="list-unstyled d-flex flex-column gap-2 text-secondary" style={{ fontSize: '0.9rem' }}>
              <li className="d-flex align-items-start gap-2">
                <i className="bi bi-geo-alt-fill text-gold mt-1"></i>
                <span>Arewa House Complex, Kaduna / Abuja Office, Nigeria</span>
              </li>
              <li className="d-flex align-items-center gap-2">
                <i className="bi bi-envelope-fill text-gold"></i>
                <span>info@arewarenewedhope.org</span>
              </li>
              <li className="d-flex align-items-center gap-2">
                <i className="bi bi-telephone-fill text-gold"></i>
                <span>+234 (0) 706 689 7668</span>
              </li>
            </ul>
          </div>
        </div>
        
        <hr className="my-4" style={{ borderColor: 'var(--border-color)' }} />
        
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-center gap-3">
          <p className="text-muted mb-0" style={{ fontSize: '0.85rem' }}>
            &copy; {new Date().getFullYear()} Arewa for Renewed Hope Agenda. All Rights Reserved.
          </p>
          <p className="text-muted mb-0" style={{ fontSize: '0.85rem' }}>
            Advocating for Unity, Progress, and Northern Development.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
