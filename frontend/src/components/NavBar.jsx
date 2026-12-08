import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={token ? '/my-parcels' : '/'} className="navbar-brand">
          SwiftParcel
        </Link>

        <nav className="navbar-links">
          {token ? (
            <>
              <Link to="/book" className="nav-link">
                Book Parcel
              </Link>
              <Link to="/my-parcels" className="nav-link">
                My Parcels
              </Link>
              {role === 'agent' && (
                <Link to="/agent" className="nav-link nav-link-agent">
                  Agent Panel
                </Link>
              )}
              <span className="nav-user">
                {customer?.name || customer?.email || 'User'} ({role})
              </span>
              <button type="button" onClick={handleLogout} className="btn btn-outline btn-sm">
                Logout
              </button>
            </>
          ) : (
            <Link to="/" className="nav-link">
              Login
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
