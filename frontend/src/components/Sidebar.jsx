import React, { useState } from 'react';

const Sidebar = ({ categories = [], selectedCategory, onSelectCategory }) => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail('');
    }
  };

  return (
    <aside className="d-flex flex-column gap-4">
      {/* Bio Widget */}
      <div className="glass-card p-4 border-color">
        <h4 className="text-white mb-3 position-relative pb-2" style={{ borderBottom: '2px solid var(--primary-green)' }}>
          Our Advocacy
        </h4>
        <p className="text-secondary mb-3" style={{ fontSize: '0.9rem', lineHeight: '1.6' }}>
          <strong>Arewa for Renewed Hope Agenda</strong> is dedicated to mobilizing solidarity across the 19 Northern states of Nigeria. 
          We support agricultural transformation, educational improvements, infrastructural expansion, and governance transparency 
          under the leadership of President Bola Ahmed Tinubu.
        </p>
        <div className="text-center p-3 rounded" style={{ background: 'rgba(212, 175, 55, 0.08)', border: '1px dashed var(--accent-gold)' }}>
          <span className="text-gold fw-bold block mb-1">#RenewedHope</span>
          <p className="text-secondary small mb-0">Uniting Arewa for economic progress, social stability, and national growth.</p>
        </div>
      </div>

      {/* Categories Widget */}
      <div className="glass-card p-4 border-color">
        <h4 className="text-white mb-3 position-relative pb-2" style={{ borderBottom: '2px solid var(--primary-green)' }}>
          Focus Areas
        </h4>
        <div className="list-group list-group-flush bg-transparent">
          <button 
            type="button" 
            onClick={() => onSelectCategory(null)}
            className={`list-group-item list-group-item-action bg-transparent border-0 px-0 d-flex justify-content-between align-items-center ${selectedCategory === null ? 'text-gold fw-bold' : 'text-secondary'}`}
          >
            <span>All Posts</span>
            <i className="bi bi-chevron-right fs-8"></i>
          </button>
          
          {categories.map((cat) => (
            <button 
              key={cat.id}
              type="button" 
              onClick={() => onSelectCategory(cat.id)}
              className={`list-group-item list-group-item-action bg-transparent border-0 px-0 d-flex justify-content-between align-items-center ${selectedCategory === cat.id ? 'text-gold fw-bold' : 'text-secondary'}`}
            >
              <span>{cat.name}</span>
              <i className="bi bi-chevron-right fs-8"></i>
            </button>
          ))}
        </div>
      </div>

      {/* Newsletter Widget */}
      <div className="glass-card p-4 border-color">
        <h4 className="text-white mb-3 position-relative pb-2" style={{ borderBottom: '2px solid var(--primary-green)' }}>
          Stay Updated
        </h4>
        <p className="text-secondary mb-3" style={{ fontSize: '0.9rem' }}>
          Subscribe to our newsletter to receive the latest updates on developmental programs and political reforms.
        </p>
        
        {subscribed ? (
          <div className="alert alert-success bg-success-subtle text-success border-0 px-3 py-2" role="alert">
            <i className="bi bi-check-circle-fill me-2"></i>Thank you for subscribing!
          </div>
        ) : (
          <form onSubmit={handleSubscribe}>
            <div className="mb-3">
              <input 
                type="email" 
                className="form-control form-control-custom text-white" 
                placeholder="Enter your email address" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required 
              />
            </div>
            <button type="submit" className="btn btn-gold w-100 py-2">
              Subscribe Now
            </button>
          </form>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
