import React from 'react';
import { Link } from 'react-router-dom';

const About = () => {
  return (
    <div className="py-5 mt-5">
      {/* Page Header */}
      <section className="py-5 text-center" style={{ background: 'linear-gradient(180deg, rgba(13, 92, 58, 0.2) 0%, rgba(11, 15, 23, 0) 100%)' }}>
        <div className="container">
          <h1 className="display-4 fw-extrabold text-white mb-3">About Our Agenda</h1>
          <p className="lead text-secondary mx-auto" style={{ maxWidth: '750px' }}>
            Advocating for Northern Nigeria's development and supporting the governance vision of President Bola Ahmed Tinubu.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <main className="container py-5">
        <div className="row g-5 align-items-center mb-5">
          <div className="col-lg-6">
            <h2 className="text-white fw-bold mb-4">Who We Are</h2>
            <p className="text-secondary fs-5 lh-lg">
              The <strong>Arewa for Renewed Hope Agenda</strong> is a progressive political advocacy coalition. 
              We operate across the 19 Northern states of Nigeria, bridging political stakeholders, traditional leaders, 
              intellectual hubs, and grassroot structures.
            </p>
            <p className="text-secondary fs-5 lh-lg">
              Our core objective is to champion President Bola Ahmed Tinubu's <em>Renewed Hope Agenda</em>, while lobbying for 
              crucial agricultural, educational, infrastructure, and empowerment resources that the Arewa region needs to prosper.
            </p>
          </div>
          <div className="col-lg-6">
            <div className="p-5 glass-card border-color text-center position-relative">
              <i className="bi bi-quote text-gold display-1 position-absolute opacity-10" style={{ left: '20px', top: '10px' }}></i>
              <h4 className="text-white fw-bold mb-3">“Unity in Diversity, Progress in Action”</h4>
              <p className="text-secondary italic mb-4">
                "Our mission is to translate national policies into local developments. Through unity, agricultural empowerment, 
                and forward-thinking education, we aim to revitalize the economies of the North and secure a stable, prosperous Nigeria."
              </p>
              <span className="text-gold fw-bold">— Arewa Hope Executive Committee</span>
            </div>
          </div>
        </div>

        {/* Pillars Section */}
        <section className="py-5 border-top border-color">
          <h2 className="text-center text-white fw-bold mb-5">Our Core Pillars</h2>
          <div className="row g-4">
            <div className="col-md-4">
              <div className="p-4 glass-card border-color h-100">
                <i className="bi bi-megaphone-fill text-gold display-5 mb-3 d-inline-block"></i>
                <h4 className="text-white fw-bold mb-3">1. Political Alignment</h4>
                <p className="text-secondary">
                  Mobilizing support for President Bola Ahmed Tinubu's policies. We facilitate dialogue and build trust between federal ministries and northern citizens.
                </p>
              </div>
            </div>

            <div className="col-md-4">
              <div className="p-4 glass-card border-color h-100">
                <i className="bi bi-flower1 text-gold display-5 mb-3 d-inline-block"></i>
                <h4 className="text-white fw-bold mb-3">2. Agricultural Revitalization</h4>
                <p className="text-secondary">
                  Lobbying for irrigation infrastructure, farming grants, modern fertilizer distribution networks, and agricultural security to ensure Northern Nigeria remains the food basket of the nation.
                </p>
              </div>
            </div>

            <div className="col-md-4">
              <div className="p-4 glass-card border-color h-100">
                <i className="bi bi-book-half text-gold display-5 mb-3 d-inline-block"></i>
                <h4 className="text-white fw-bold mb-3">3. Education & Youth</h4>
                <p className="text-secondary">
                  Supporting qualitative reforms in elementary schools, boosting STEM and vocational skills centers, and financing scholarships to reduce the count of out-of-school children.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Call to Action */}
        <section className="text-center py-5 mt-5 rounded-4" style={{ background: 'linear-gradient(135deg, rgba(13, 92, 58, 0.4) 0%, rgba(20, 27, 41, 0.6) 100%)', border: '1px solid var(--border-color)' }}>
          <h3 className="text-white fw-bold mb-3">Be Part of the Hope</h3>
          <p className="text-secondary max-w-600 mx-auto mb-4" style={{ maxWidth: '600px' }}>
            Register on our blog, follow the debate, submit your comments, and stay informed on how we are making progress together.
          </p>
          <div className="d-flex justify-content-center gap-3">
            <Link to="/register" className="btn btn-gold px-4 py-2">Create Account</Link>
            <Link to="/" className="btn btn-outline-light px-4 py-2">Browse Blog Feed</Link>
          </div>
        </section>
      </main>
    </div>
  );
};

export default About;
