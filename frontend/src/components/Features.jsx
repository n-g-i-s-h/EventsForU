
function Features() {
  const features = [
    {
      icon: '📅',
      title: 'Event Management',
      description:
        'Create, organise and manage all your events in one place.',
    },
    {
      icon: '🤝',
      title: 'Team Collaboration',
      description:
        'Bring organisers and team members together to work towards successful events.',
    },
    {
      icon: '📋',
      title: 'Task Management',
      description:
        'Assign responsibilities, delegate tasks and track progress.',
    },
    {
      icon: '💰',
      title: 'Budget Tracking',
      description:
        'Keep track of event expenses and planned budgets.',
    },
  ];

  return (
    <section className="py-5" id="features">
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
            <div className="col-md-6 col-lg-3" key={index}>
              <div className="feature-card h-100">
                <div className="feature-icon">
                  {feature.icon}
                </div>

                <h5 className="fw-bold">
                  {feature.title}
                </h5>

                <p className="text-secondary mb-0">
                  {feature.description}
                </p>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}

export default Features;
