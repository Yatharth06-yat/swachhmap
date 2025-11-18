import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import logo from '../styles/sm.png';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('👋 Logged out successfully!');
    navigate('/');
  };

  return (
    <nav style={styles.navbar}>
      <div style={styles.container}>
        {/* ✅ Logo + Title */}
        <Link to="/" style={styles.logo}>
          <img
            src={logo}
            alt="SwachhMap Logo"
            style={{
              width: '35px',
              height: '35px',
              marginRight: '10px',
              borderRadius: '6px',
              objectFit: 'cover',
            }}
          />
          SwachhMap
        </Link>

        <div style={styles.menu}>
          <Link to="/" style={styles.link}> Home</Link>
          <Link to="/map" style={styles.link}> Map</Link>
          {user ? (
            <>
              <Link to="/report" style={styles.link}>Report</Link>
              <Link to="/my-reports" style={styles.link}>My Reports</Link>
              {user.role === 'admin' && (
                <Link to="/admin" style={styles.adminLink}>Admin</Link>
              )}
              <div style={styles.userSection}>
                <button onClick={handleLogout} style={styles.logoutButton}>
                  🚪 Logout
                </button>
                <Link to="/developer" style={styles.developerLink}>👨 Developer</Link>
              </div>
            </>
          ) : (
            <div style={styles.authSection}>
              <Link to="/login" style={styles.loginButton}>🔐 Login</Link>
              <Link to="/register" style={styles.registerButton}>📝 Register</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

const styles = {
  navbar: {
    backgroundColor: 'white',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    position: 'sticky',
    top: 0,
    zIndex: 1000,
    borderBottom: '1px solid #e2e8f0'
  },
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '0 20px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: '70px'
  },
  logo: {
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#4f46e5',
    textDecoration: 'none',
    display: 'flex',
    alignItems: 'center'
  },
  menu: {
    display: 'flex',
    alignItems: 'center',
    gap: '20px'
  },
  link: {
    color: '#374151',
    textDecoration: 'none',
    padding: '8px 16px',
    borderRadius: '6px',
    fontWeight: '500',
    transition: 'all 0.2s',
    fontSize: '16px'
  },
  developerLink: {
    color: '#10b981',
    textDecoration: 'none',
    padding: '8px 16px',
    borderRadius: '6px',
    fontWeight: '600',
    transition: 'all 0.2s',
    fontSize: '16px',
    backgroundColor: '#f0fdf4',
    border: '1px solid #bbf7d0'
  },
  adminLink: {
    color: '#dc2626',
    textDecoration: 'none',
    padding: '8px 16px',
    borderRadius: '6px',
    fontWeight: '600',
    transition: 'all 0.2s',
    fontSize: '16px',
    backgroundColor: '#fef2f2'
  },
  userSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '15px',
    marginLeft: '10px'
  },
  welcomeText: {
    fontSize: '14px',
    color: '#374151',
    fontWeight: '500'
  },
  logoutButton: {
    backgroundColor: '#6b7280',
    color: 'white',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '500',
    transition: 'background-color 0.2s'
  },
  authSection: {
    display: 'flex',
    gap: '10px'
  },
  loginButton: {
    color: '#4f46e5',
    border: '2px solid #4f46e5',
    backgroundColor: 'transparent',
    padding: '8px 16px',
    borderRadius: '6px',
    textDecoration: 'none',
    fontWeight: '600',
    fontSize: '14px',
    transition: 'all 0.2s'
  },
  registerButton: {
    backgroundColor: '#10b981',
    color: 'white',
    padding: '8px 16px',
    borderRadius: '6px',
    textDecoration: 'none',
    fontWeight: '600',
    fontSize: '14px',
    transition: 'background-color 0.2s'
  }
};

export default Navbar;
