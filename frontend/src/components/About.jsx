
function About() {
  return (
    <section className="about-section py-5" id="about">
      <div className="container py-4 text-center">

        <h2 className="fw-bold mb-3">
          Great events start with great organisation.
        </h2>

        <p className="text-secondary mx-auto about-text">
          EventsForU helps individuals, organisations and communities
          coordinate their events, manage responsibilities and work
          together towards successful experiences.
        </p>

        <a href="/register" className="btn btn-success btn-lg mt-3">
          Get Started Today
        </a>

      </div>
    </section>
  );
}

export default About;
