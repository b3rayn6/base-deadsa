import React, { useState, useEffect } from 'react';
import Login from './Login';
import { supabase } from '../utils/supabase'; // Import supabase client

const AuthWrapper = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const checkSession = async () => {
      const { data: { session }, error } = await supabase.auth.getSession();
      if (session) {
        // If Supabase session exists, consider authenticated
        // For this demo, we'll also check our 'users' table for the user
        const { data: userData, error: userError } = await supabase
          .from('users')
          .select('*')
          .eq('email', session.user.email)
          .single();

        if (userData && !userError) {
          setUser({ id: userData.id, username: userData.username, email: userData.email });
          setIsAuthenticated(true);
        } else {
          console.error("User not found in 'users' table or error fetching user:", userError);
          setIsAuthenticated(false);
        }
      } else {
        setIsAuthenticated(false);
      }
      setIsLoading(false);
    };

    checkSession();

    // Listen for auth state changes
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        // When a session is established (e.g., after login)
        checkSession(); // Re-check session to get user data from 'users' table
      } else {
        // When session ends (e.g., after logout)
        setUser(null);
        setIsAuthenticated(false);
      }
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  const handleLogin = async (userData) => {
    // This handleLogin is now called from the Login component
    // It expects the user data (id, username, email) after successful authentication
    setUser(userData);
    setIsAuthenticated(true);
  };

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error('Error logging out:', error);
    } else {
      setUser(null);
      setIsAuthenticated(false);
      // Clear local storage items related to login
      localStorage.removeItem('isLoggedIn');
      localStorage.removeItem('user');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  return children({ user, onLogout: handleLogout });
};

export default AuthWrapper;