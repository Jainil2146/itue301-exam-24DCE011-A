import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { user, token, role, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <Link to={token ? (role === 'doctor' ? '/doctor' : '/my-appointments') : '/'} className="nav-brand">
        MediSlot
      </Link>

      <div className="nav-links">
        {!token && (
          <Link
            to="/"
            className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
          >
            Login
          </Link>
        )}

        {token && (
          <>
            <Link
              to="/book"
              className={`nav-link ${location.pathname === '/book' ? 'active' : ''}`}
            >
              Book Appointment
            </Link>
            <Link
              to="/my-appointments"
              className={`nav-link ${location.pathname === '/my-appointments' ? 'active' : ''}`}
            >
              My Appointments
            </Link>
            {role === 'doctor' && (
              <Link
                to="/doctor"
                className={`nav-link ${location.pathname === '/doctor' ? 'active' : ''}`}
              >
                Doctor Panel
              </Link>
            )}
          </>
        )}
      </div>

      {token && (
        <div className="nav-user">
          <span>{user?.name}</span>
          <span className="role-pill">{role}</span>
          <button type="button" className="btn btn-outline" onClick={handleLogout}>
            Logout
          </button>
        </div>
      )}
    </nav>
  );
}
