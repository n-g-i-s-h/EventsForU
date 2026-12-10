
function Footer() {
  return (
    <footer className="footer py-4" id="contact">
      <div className="container">
        <div className="row align-items-center">

          {/* Brand and Tagline */}
          <div className="col-md-6">
            <h4 className="fw-bold">
              Events<span className="brand-highlight">ForU</span>
            </h4>

            <p className="text-secondary mb-0">
              Plan Smarter Together.
            </p>
          </div>

          {/* Copyright */}
          <div className="col-md-6 text-md-end mt-3 mt-md-0">
            <p className="text-secondary mb-0">
              © {new Date().getFullYear()} EventsForU. All rights reserved.
            </p>
          </div>

        </div>
      </div>
    </footer>
  );
}

export default Footer;
