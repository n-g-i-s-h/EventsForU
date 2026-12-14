function Features() {
  const features = [
    {
      image: '/images/image.png',
      title: 'Event Management',
      description:
        'Create, organise and manage all your events in one place.',
    },
    {
      image: '/images/team-colaboration.png',
      title: 'Team Collaboration',
      description:
        'Bring organisers and team members together to work towards successful events.',
    },
    {
      image: '/images/task-management.png',
      title: 'Task Management',
      description:
        'Assign responsibilities, delegate tasks and track progress.',
    },
    {
      image: '/images/budget-tracking.png',
      title: 'Budget Tracking',
      description:
        'Keep track of event expenses and planned budgets.',
    },
  ];

  return (
    <section className="py-5 bg-light" id="features">
      <div className="container py-4">

        {/* Section Heading */}
        <div className="text-center mb-5">
          <h2 className="fw-bold">
            Everything you need to plan better
          </h2>

          <p className="text-secondary">
            Simplify event management from planning to execution.
          </p>
        </div>

        {/* Feature Cards */}
        <div className="row g-4">
          {features.map((feature, index) => (
            <div className="col-12 col-md-6 col-lg-3" key={index}>
              <div className="card h-100 border-0 shadow-sm text-center">
                <div className="ratio ratio-4x3 bg-white rounded-top">
                  <img
                    src={feature.image}
                    alt={feature.title}
                    className="object-fit-contain p-3"
                  />
                </div>

                <div className="card-body p-4">
                  <h5 className="card-title fw-bold">
                    {feature.title}
                  </h5>

                  <p className="card-text text-secondary mb-0">
                    {feature.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}

export default Features;