import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import CustomerList from './components/CustomerList';
import DealList from './components/DealList';
import ActivityList from './components/ActivityList';
import Reports from './components/Reports';
import Settings from './components/Settings';
import AuthWrapper from './components/AuthWrapper';
import UserManagement from './components/UserManagement';

const App = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [userProfile, setUserProfile] = useState({
    name: 'Tu Nombre',
    email: 'tu.email@empresa.com',
  });

  useEffect(() => {
    const savedDarkMode = localStorage.getItem('darkMode');
    if (savedDarkMode) {
      setDarkMode(JSON.parse(savedDarkMode));
    }
    const savedNotifications = localStorage.getItem('notificationsEnabled');
    if (savedNotifications) {
      setNotificationsEnabled(JSON.parse(savedNotifications));
    }
    const savedUserProfile = localStorage.getItem('userProfile');
    if (savedUserProfile) {
      setUserProfile(JSON.parse(savedUserProfile));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(darkMode));
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem('notificationsEnabled', JSON.stringify(notificationsEnabled));
    if (notificationsEnabled) {
      console.log("Notificaciones habilitadas. ¡Prepárate para el spam!");
    } else {
      console.log("Notificaciones deshabilitadas. ¡Disfruta de la paz!");
    }
  }, [notificationsEnabled]);

  useEffect(() => {
    localStorage.setItem('userProfile', JSON.stringify(userProfile));
  }, [userProfile]);

  const handleToggleDarkMode = () => {
    setDarkMode(prevMode => !prevMode);
  };

  const handleToggleNotifications = () => {
    setNotificationsEnabled(prev => !prev);
  };

  const handleUpdateProfile = (newProfile) => {
    setUserProfile(newProfile);
    alert('¡Perfil actualizado con éxito! Eres aún más profesional ahora.');
  };

  return (
    <div className={darkMode ? 'dark' : ''}>
      <AuthWrapper>
        {({ user, onLogout }) => (
          <Router>
            <Routes>
              <Route path="/" element={<Layout onLogout={onLogout} />}>
                <Route index element={<Dashboard />} />
                <Route path="customers" element={<CustomerList />} />
                <Route path="deals" element={<DealList />} />
                <Route path="activities" element={<ActivityList />} />
                <Route path="reports" element={<Reports />} />
                <Route 
                  path="settings" 
                  element={
                    <Settings 
                      darkMode={darkMode}
                      onToggleDarkMode={handleToggleDarkMode}
                      notificationsEnabled={notificationsEnabled}
                      onToggleNotifications={handleToggleNotifications}
                      userProfile={userProfile}
                      onUpdateProfile={handleUpdateProfile}
                    />
                  } 
                />
                <Route path="users" element={<UserManagement />} />
              </Route>
            </Routes>
          </Router>
        )}
      </AuthWrapper>
    </div>
  );
};

export default App;