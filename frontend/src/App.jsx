import React, { useContext, useState } from 'react';
import { AuthProvider, AuthContext } from './context/AuthContext';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';

const MainAppContent = () => {
  const { user, loading } = useContext(AuthContext);
  const [currentView, setCurrentView] = useState('login'); // 'login' or 'register'

  if (loading) {
    return (
      <div className="app-container" style={{ justifyContent: 'center', alignItems: 'center' }}>
        <div className="loader"></div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <Navbar />
      {user ? (
        <Dashboard />
      ) : currentView === 'login' ? (
        <Login onToggleView={() => setCurrentView('register')} />
      ) : (
        <Register onToggleView={() => setCurrentView('login')} />
      )}
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <MainAppContent />
    </AuthProvider>
  );
}

export default App;
