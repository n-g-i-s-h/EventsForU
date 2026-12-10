
function Hero() {
  return (
    <section className="hero-section">
      <div className="container">
        <div className="row align-items-center min-vh-75 py-5">

          {/* Left Column: Hero Text */}
          <div className="col-lg-6">
            <span className="badge rounded-pill bg-success-subtle text-success mb-3 p-2">
              YOUR EVENTS, BETTER ORGANIZED
            </span>

            <h1 className="display-4 fw-bold mb-4">
              Plan Smarter.
              <span className="brand-highlight"> Celebrate Better.</span>
            </h1>

            <p className="lead text-secondary mb-4">
              Organise, collaborate and manage your events with ease.
              Bring your team together and turn your ideas into
              unforgettable experiences.
            </p>

            <div className="d-flex flex-wrap gap-3">
              <a href="/register" className="btn btn-success btn-lg">
                Start Planning
              </a>

              <a href="#features" className="btn btn-outline-dark btn-lg">
                Explore Features
              </a>
            </div>

            <p className="small text-secondary mt-4">
              One platform. Every event. Better collaboration.
            </p>
          </div>

          {/* Right Column: Event Dashboard Preview */}
          <div className="col-lg-6 mt-5 mt-lg-0">
            <div className="hero-card shadow-lg">

              <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                  <p className="text-secondary mb-1">Your workspace</p>
                  <h4 className="fw-bold mb-0">Event Overview</h4>
                </div>

                <span className="badge bg-success">Active</span>
              </div>

              <div className="row g-3 mb-4">
                <div className="col-6">
                  <div className="overview-box">
                    <h3 className="fw-bold">12</h3>
                    <p className="mb-0 text-secondary">Events</p>
                  </div>
                </div>

                <div className="col-6">
                  <div className="overview-box">
                    <h3 className="fw-bold">48</h3>
                    <p className="mb-0 text-secondary">Tasks</p>
                  </div>
                </div>
              </div>

              <h6 className="fw-bold mb-3">Upcoming activities</h6>

              <div className="activity-item">
                <div>
                  <strong>Annual Conference</strong>
                  <p className="small text-secondary mb-0">
                    Event planning
                  </p>
                </div>

                <span className="badge bg-warning-subtle text-dark">
                  In progress
                </span>
              </div>

              <div className="activity-item">
                <div>
                  <strong>Community Meetup</strong>
                  <p className="small text-secondary mb-0">
                    Team coordination
                  </p>
                </div>

                <span className="badge bg-success-subtle text-success">
                  On track
                </span>
              </div>

              <div className="activity-item">
                <div>
                  <strong>Product Launch</strong>
                  <p className="small text-secondary mb-0">
                    Budget planning
                  </p>
                </div>

                <span className="badge bg-primary-subtle text-primary">
                  Upcoming
                </span>
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
}

export default Hero;
