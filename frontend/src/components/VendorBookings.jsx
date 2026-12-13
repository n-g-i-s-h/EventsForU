
import { useEffect, useState } from "react";
import axios from "axios";

function VendorBookings({ events = [], vendors = [] }) {
  const [bookings, setBookings] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = localStorage.getItem("access_token");

useEffect(() => {
  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        "http://127.0.0.1:8000/api/vendors/bookings/",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setBookings(response.data);

    } catch (err) {
      console.error("Error fetching bookings:", err);
      setError("Unable to load vendor bookings.");
    } finally {
      setLoading(false);
    }
  };

  fetchBookings();
}, [token]);

  return (
    <div>
      <h4 className="fw-bold mb-4">Vendor Bookings</h4>

      <p className="text-muted">
        Manage vendor bookings and services assigned to your events.
      </p>

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      <div className="card border-0 shadow-sm">
  <div className="card-body p-4">
    <div className="d-flex justify-content-between align-items-center mb-4">
      <h5 className="fw-bold mb-0">All Vendor Bookings</h5>
    </div>

    {loading ? (
      <p className="text-muted">Loading bookings...</p>
    ) : bookings.length === 0 ? (
      <p className="text-muted">
        No vendor bookings have been created yet.
      </p>
    ) : (
      <div className="table-responsive">
        <table className="table align-middle">
          <thead>
            <tr>
              <th>Event</th>
              <th>Vendor</th>
              <th>Service</th>
              <th>Agreed Amount</th>
              <th>Booking Date</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {bookings.map((booking) => (
              <tr key={booking.id}>
                <td>
                  {events.find(
                    (event) => event.id === booking.event
                  )?.title || `Event #${booking.event}`}
                </td>

                <td>
                  {vendors.find(
                    (vendor) => vendor.id === booking.vendor
                  )?.business_name ||
                    vendors.find(
                      (vendor) => vendor.id === booking.vendor
                    )?.name ||
                    `Vendor #${booking.vendor}`}
                </td>

                <td>{booking.service_description || "N/A"}</td>

                <td>
                  KES {Number(booking.agreed_amount).toLocaleString()}
                </td>

                <td>{booking.booking_date}</td>

                <td>
                  <span className="badge bg-warning text-dark">
                    {booking.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
  </div>
</div>


    </div>
  );
}

export default VendorBookings;
