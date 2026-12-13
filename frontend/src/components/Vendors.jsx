import { useEffect, useState } from "react";
import axios from "axios";

import VendorBookings from "./VendorBookings";

function Vendors({ events = [] }) {
  const [vendors, setVendors] = useState([]);
  const [bookings, setBookings] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showVendorForm, setShowVendorForm] = useState(false);
  const [editingVendorId, setEditingVendorId] = useState(null);
  const [vendorName, setVendorName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [vendorEmail, setVendorEmail] = useState("");
  const [vendorPhone, setVendorPhone] = useState("");
  const [vendorCategory, setVendorCategory] = useState("other");
  const [vendorDescription, setVendorDescription] = useState("");
  const [vendorLocation, setVendorLocation] = useState("");
  const [vendorWebsite, setVendorWebsite] = useState("");

  const [savingVendor, setSavingVendor] = useState(false);

  const token = localStorage.getItem("access_token");

  const handleEditVendor = (vendor) => {
    setEditingVendorId(vendor.id);

    setVendorName(vendor.name);
    setBusinessName(vendor.business_name || "");
    setVendorEmail(vendor.email || "");
    setVendorPhone(vendor.phone);
    setVendorCategory(vendor.category);
    setVendorDescription(vendor.description || "");
    setVendorLocation(vendor.location || "");
    setVendorWebsite(vendor.website || "");

    setShowVendorForm(true);
  };

  const handleDeleteVendor = async (vendorId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this vendor?",
    );

    if (!confirmDelete) return;

    try {
      setError("");

      await axios.delete(`http://127.0.0.1:8000/api/vendors/${vendorId}/`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setVendors((previousVendors) =>
        previousVendors.filter((vendor) => vendor.id !== vendorId),
      );
    } catch (err) {
      console.error("Error deleting vendor:", err);

      setError(
        err.response?.data?.detail ||
          "Unable to delete vendor. Please try again.",
      );
    }
  };

  const handleCreateVendor = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setSavingVendor(true);

      const vendorData = {
        name: vendorName,
        business_name: businessName,
        email: vendorEmail,
        phone: vendorPhone,
        category: vendorCategory,
        description: vendorDescription,
        location: vendorLocation,
        website: vendorWebsite,
      };

      let response;

      if (editingVendorId) {
        response = await axios.patch(
          `http://127.0.0.1:8000/api/vendors/${editingVendorId}/`,
          vendorData,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        setVendors((previousVendors) =>
          previousVendors.map((vendor) =>
            vendor.id === editingVendorId ? response.data : vendor,
          ),
        );
      } else {
        response = await axios.post(
          "http://127.0.0.1:8000/api/vendors/",
          vendorData,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        setVendors((previousVendors) => [response.data, ...previousVendors]);
      }

      setVendors((previousVendors) => [response.data, ...previousVendors]);

      // Clear the form
      setVendorName("");
      setBusinessName("");
      setVendorEmail("");
      setVendorPhone("");
      setVendorCategory("other");
      setVendorDescription("");
      setVendorLocation("");
      setVendorWebsite("");
      setEditingVendorId(null);

      setShowVendorForm(false);
    } catch (err) {
      console.error("Error creating vendor:", err);

      setError(
        err.response?.data?.detail ||
          "Unable to register vendor. Please check your entries.",
      );
    } finally {
      setSavingVendor(false);
    }
  };

  useEffect(() => {
    const fetchVendorData = async () => {
      try {
        setLoading(true);
        setError("");

        const [vendorResponse, bookingResponse] = await Promise.all([
          axios.get("http://127.0.0.1:8000/api/vendors/", {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }),

          axios.get("http://127.0.0.1:8000/api/vendors/bookings/", {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }),
        ]);

        setVendors(vendorResponse.data);
        setBookings(bookingResponse.data);
      } catch (err) {
        console.error("Error fetching vendor data:", err);

        setError("Unable to load vendors and bookings.");
      } finally {
        setLoading(false);
      }
    };

    fetchVendorData();
  }, [token]);

  return (
    <div>
      <h4 className="fw-bold mb-4">Vendor Management</h4>

      <p className="text-muted">
        Manage your service providers and their bookings for your events.
      </p>

      <div className="row g-3 mb-4">
        <div className="col-md-6">
          <div className="card border-0 shadow-sm p-3">
            <h6 className="text-muted">Registered Vendors</h6>
            <h3 className="fw-bold">{vendors.length}</h3>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card border-0 shadow-sm p-3">
            <h6 className="text-muted">Vendor Bookings</h6>
            <h3 className="fw-bold">{bookings.length}</h3>
          </div>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {showVendorForm && (
        <div className="card border-0 shadow-sm mb-4">
          <div className="card-body p-4">
            <h5 className="fw-bold mb-4">
              {editingVendorId ? "Edit Vendor" : "Register New Vendor"}
            </h5>
            <form onSubmit={handleCreateVendor}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label">Contact Person Name</label>
                  <input
                    type="text"
                    className="form-control"
                    value={vendorName}
                    onChange={(e) => setVendorName(e.target.value)}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Business Name</label>
                  <input
                    type="text"
                    className="form-control"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Email Address</label>
                  <input
                    type="email"
                    className="form-control"
                    value={vendorEmail}
                    onChange={(e) => setVendorEmail(e.target.value)}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Phone Number</label>
                  <input
                    type="tel"
                    className="form-control"
                    value={vendorPhone}
                    onChange={(e) => setVendorPhone(e.target.value)}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Service Category</label>
                  <select
                    className="form-select"
                    value={vendorCategory}
                    onChange={(e) => setVendorCategory(e.target.value)}
                  >
                    <option value="catering">Catering</option>
                    <option value="photography">Photography</option>
                    <option value="videography">Videography</option>
                    <option value="decoration">Decoration</option>
                    <option value="venue">Venue</option>
                    <option value="entertainment">Entertainment</option>
                    <option value="transport">Transport</option>
                    <option value="equipment">Equipment Rental</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div className="col-md-6">
                  <label className="form-label">Location</label>
                  <th>Actions</th>

                  <input
                    type="text"
                    className="form-control"
                    value={vendorLocation}
                    onChange={(e) => setVendorLocation(e.target.value)}
                  />
                </div>

                <div className="col-12">
                  <label className="form-label">Website</label>
                  <input
                    type="url"
                    className="form-control"
                    value={vendorWebsite}
                    onChange={(e) => setVendorWebsite(e.target.value)}
                    placeholder="https://example.com"
                  />
                </div>

                <div className="col-12">
                  <label className="form-label">Description</label>
                  <textarea
                    className="form-control"
                    rows="3"
                    value={vendorDescription}
                    onChange={(e) => setVendorDescription(e.target.value)}
                  />
                </div>
              </div>

              <div className="mt-4 d-flex gap-2">
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={savingVendor}
                >
                  {savingVendor
                    ? "Saving..."
                    : editingVendorId
                      ? "Update Vendor"
                      : "Register Vendor"}
                </button>

                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setShowVendorForm(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <p className="text-muted">Loading vendors...</p>
      ) : (
        <div className="card border-0 shadow-sm mb-4">
          <div className="card-body p-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0">Registered Vendors</h5>

              <button
                className="btn btn-primary"
                onClick={() => setShowVendorForm(true)}
              >
                Add Vendor
              </button>
            </div>

            {vendors.length === 0 ? (
              <p className="text-muted">
                You haven't registered any vendors yet.
              </p>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Business</th>
                      <th>Category</th>
                      <th>Phone</th>
                      <th>Email</th>
                      <th>Location</th>
                    </tr>
                  </thead>

                  <tbody>
                    {vendors.map((vendor) => (
                      <tr key={vendor.id}>
                        <td>{vendor.name}</td>
                        <td>{vendor.business_name || "—"}</td>
                        <td>{vendor.category}</td>
                        <td>{vendor.phone}</td>
                        <td>{vendor.email || "—"}</td>
                        <td>{vendor.location || "—"}</td>
                        <td>
                          <button
                            className="btn btn-sm btn-outline-primary me-2"
                            onClick={() => handleEditVendor(vendor)}
                          >
                            Edit
                          </button>

                          <button
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => handleDeleteVendor(vendor.id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <VendorBookings events={events} vendors={vendors} />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Vendors;
