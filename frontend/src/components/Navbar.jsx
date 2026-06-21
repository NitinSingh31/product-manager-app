import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);

  return (
    <header className="navbar">
      <div className="nav-container">
        <div className="nav-logo">
          <span>🎯</span> ProductManager
        </div>
        {user && (
          <div className="nav-links">
            <div className="nav-user">
              <span>Logged in as:</span>
              <span className="nav-user-name">{user.name}</span>
            </div>
            <button
              id="logout-btn"
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={logout}
            >
              🚪 Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
