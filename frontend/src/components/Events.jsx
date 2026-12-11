
function Events({
  events = [],
  compact = false,
  onEdit,
  onDelete,
}) {
  if (events.length === 0) {
    return (
      <div className="alert alert-info">
        You haven't created any events yet.
      </div>
    );
  }

  return (
    <div className="row g-4">
      {events.map((event) => (
        <div
          className={compact ? 'col-12' : 'col-md-6 col-lg-4'}
          key={event.id}
        >
          <div className="card border-0 shadow-sm h-100 p-3">

            {/* EVENT DETAILS */}
            <h5 className="fw-bold">{event.title}</h5>

            <p className="text-secondary">
              {event.description}
            </p>

            <p className="mb-1">
              <strong>Date:</strong> {event.date}
            </p>

            <p className="mb-1">
              <strong>Time:</strong> {event.start_time}
            </p>

            <p className="mb-1">
              <strong>Location:</strong> {event.location}
            </p>

            <span className="badge bg-primary align-self-start mt-2">
              {event.status}
            </span>

            {/* EDIT AND DELETE BUTTONS */}
            <div className="d-flex gap-2 mt-3">

              <button
                className="btn btn-sm btn-outline-primary"
                onClick={() => onEdit(event)}
              >
                Edit
              </button>

              <button
                className="btn btn-sm btn-outline-danger"
                onClick={() => onDelete(event.id)}
              >
                Delete
              </button>

            </div>

          </div>
        </div>
      ))}
    </div>
  );
}

export default Events;
