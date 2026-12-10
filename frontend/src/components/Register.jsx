
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    first_name: '',
    last_name: '',
    password: '',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');
    setLoading(true);

    try {
      await axios.post(
        'http://127.0.0.1:8000/api/accounts/register/',
        formData
      );

      alert('Account created successfully! Please log in.');
      navigate('/login');

    } catch (err) {
      const data = err.response?.data;

      if (data) {
        const messages = Object.entries(data)
          .map(([field, messages]) => {
            const details = Array.isArray(messages)
              ? messages.join(' ')
              : messages;

            return `${field}: ${details}`;
          })
          .join(' ');

        setError(messages || 'Registration failed. Please try again.');
      } else {
        setError('Unable to connect to the server. Please try again.');
      }

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container min-vh-100 d-flex align-items-center justify-content-center py-5">

      <div
        className="card shadow-lg border-0 p-4"
        style={{ maxWidth: '500px', width: '100%' }}
      >

        <div className="text-center mb-4">
          <h2 className="fw-bold">
            Events<span className="brand-highlight">ForU</span>
          </h2>

          <h4 className="mt-3">Create Your Account</h4>

          <p className="text-secondary">
            Start planning and organising your events today.
          </p>
        </div>

        {error && (
          <div className="alert alert-danger">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>

          <div className="row">

            <div className="col-md-6 mb-3">
              <label className="form-label">First Name</label>

              <input
                type="text"
                name="first_name"
                className="form-control"
                placeholder="First name"
                value={formData.first_name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="col-md-6 mb-3">
              <label className="form-label">Last Name</label>

              <input
                type="text"
                name="last_name"
                className="form-control"
                placeholder="Last name"
                value={formData.last_name}
                onChange={handleChange}
                required
              />
            </div>

          </div>

          <div className="mb-3">
            <label className="form-label">Username</label>

            <input
              type="text"
              name="username"
              className="form-control"
              placeholder="Choose a username"
              value={formData.username}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Email Address</label>

            <input
              type="email"
              name="email"
              className="form-control"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Password</label>

            <input
              type="password"
              name="password"
              className="form-control"
              placeholder="Create a password"
              value={formData.password}
              onChange={handleChange}
              minLength={8}
              required
            />

            <small className="text-secondary">
              Password must contain at least 8 characters.
            </small>
          </div>

          <button
            type="submit"
            className="btn btn-success w-100 py-2"
            disabled={loading}
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>

        </form>

        <div className="text-center mt-4">
          <p className="text-secondary mb-0">
            Already have an account?{' '}
            <Link to="/login" className="text-success fw-bold">
              Login
            </Link>
          </p>
        </div>

        <div className="text-center mt-3">
          <Link to="/" className="text-decoration-none text-secondary">
            ← Back to Home
          </Link>
        </div>

      </div>
    </div>
  );
}

export default Register;
