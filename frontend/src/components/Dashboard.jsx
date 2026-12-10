
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function Dashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem('access_token');

      try {
        const response = await axios.get(
          'http://127.0.0.1:8000/api/accounts/profile/',
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setUser(response.data);
      } catch (err) {
        setError('Unable to load your profile. Please log in again.');

        if (err.response?.status === 401) {
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          navigate('/login');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        Loading your dashboard...
      </div>
    );
  }

  if (error) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger">{error}</div>
      </div>
    );
  }

  return (
    <div className="min-vh-100 bg-light">
      <nav className="navbar navbar-light bg-white shadow-sm">
        <div className="container">
          <span className="navbar-brand fw-bold fs-4">
            Events<span className="brand-highlight">ForU</span>
          </span>

          <button
            className="btn btn-outline-danger"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </nav>

      <div className="container py-5">
        <h2 className="fw-bold mb-2">
          Welcome, {user?.first_name || user?.username || 'User'}!
        </h2>

        <p className="text-secondary mb-4">
          Welcome to your EventsForU workspace.
          Let's get your events organised.
        </p>

        <div className="row g-4">
          {[
            { title: 'My Events', count: 0, description: 'Events created' },
            { title: 'My Tasks', count: 0, description: 'Tasks assigned' },
            { title: 'Upcoming Events', count: 0, description: 'Events coming up' },
          ].map((item) => (
            <div className="col-md-4" key={item.title}>
              <div className="card border-0 shadow-sm p-4 h-100">
                <h6 className="text-secondary">{item.title}</h6>
                <h2 className="fw-bold">{item.count}</h2>
                <p className="mb-0 text-secondary">{item.description}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="card border-0 shadow-sm mt-5 p-4">
          <h5 className="fw-bold mb-3">My Account</h5>
          <p><strong>Username:</strong> {user?.username}</p>
          <p><strong>Email:</strong> {user?.email}</p>
          <p className="mb-0">
            <strong>Name:</strong> {user?.first_name} {user?.last_name}
          </p>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
