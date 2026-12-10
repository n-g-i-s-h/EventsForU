
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: '',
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
      const response = await axios.post(
        'http://127.0.0.1:8000/api/accounts/login/',
        formData
      );

      localStorage.setItem('access_token', response.data.access);
      localStorage.setItem('refresh_token', response.data.refresh);

      navigate('/dashboard');

    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Login failed. Please check your username and password.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container min-vh-100 d-flex align-items-center justify-content-center py-5">

      <div className="card shadow-lg border-0 p-4" style={{ maxWidth: '450px', width: '100%' }}>

        <div className="text-center mb-4">
          <h2 className="fw-bold">
            Events<span className="brand-highlight">ForU</span>
          </h2>

          <h4 className="mt-3">Welcome Back!</h4>

          <p className="text-secondary">
            Sign in to continue planning your events.
          </p>
        </div>

        {error && (
          <div className="alert alert-danger">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>

          <div className="mb-3">
            <label className="form-label">Username</label>

            <input
              type="text"
              name="username"
              className="form-control"
              placeholder="Enter your username"
              value={formData.username}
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
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-success w-100 py-2"
            disabled={loading}
          >
            {loading ? 'Signing in...' : 'Login'}
          </button>

        </form>

        <div className="text-center mt-4">
          <p className="text-secondary mb-0">
            Don't have an account?{' '}
            <Link to="/register" className="text-success fw-bold">
              Create Account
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

export default Login;
