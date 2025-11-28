// App.js - OPTIMIZED VERSION
import React, { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import Login from './components/Login';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import ComplaintForm from './components/ComplaintForm';
import MyComplaints from './components/MyComplaints';
import AdminDashboard from './components/AdminDashboard'; 
import StaffDashboard from './components/StaffDashboard';
import './App.css';
import ReportDashboard from './components/ReportDashboard/admindashboard';

function App() {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [session, setSession] = useState(null);
  const [userRole, setUserRole] = useState('student'); 
  const [loading, setLoading] = useState(true);

  // ✅ FIX: Fetch user role with timeout
  const fetchUserRole = async (userId) => {
    try {
      console.log('Fetching role for user:', userId);
      
      // Add timeout to prevent hanging
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Role fetch timeout')), 10000)
      );
      
      const fetchPromise = supabase
        .from('profiles')
        .select('role')
        .eq('id', userId)
        .single();
      
      const { data, error } = await Promise.race([fetchPromise, timeoutPromise]);

      if (error) {
        console.error('Error fetching role:', error);
        return 'student';
      }

      const role = data?.role || 'student';
      console.log('User role:', role);
      return role;
    } catch (err) {
      console.error('Error fetching role:', err);
      return 'student';
    }
  };

  // ✅ FIX: Initialize auth state only once
  useEffect(() => {
    let isMounted = true;
    let initTimeout;

    const initializeAuth = async () => {
      try {
        console.log('Initializing auth...');
        
        // Set a timeout to prevent infinite loading
        initTimeout = setTimeout(() => {
          if (isMounted && loading) {
            console.error('Auth initialization timeout');
            setLoading(false);
          }
        }, 15000); // 15 second timeout
        
        // Get current session
        const { data: { session: currentSession }, error } = await supabase.auth.getSession();
        
        if (error) {
          console.error('Session error:', error);
          if (isMounted) setLoading(false);
          return;
        }

        if (currentSession?.user && isMounted) {
          console.log('Session found:', currentSession.user.email);
          
          // Fetch role
          const role = await fetchUserRole(currentSession.user.id);
          
          if (isMounted) {
            setSession(currentSession);
            setUserRole(role);
            
            // Set initial page based on role
            if (role === 'admin') {
              setCurrentPage('admin-dashboard');
            } else if (role === 'staff') {
              setCurrentPage('staff-dashboard');
            } else {
              setCurrentPage('dashboard');
            }
          }
        } else {
          console.log('No active session');
        }
      } catch (error) {
        console.error('Init error:', error);
      } finally {
        if (isMounted) {
          clearTimeout(initTimeout);
          setLoading(false);
        }
      }
    };

    initializeAuth();

    // ✅ FIX: Listen for auth changes (login/logout)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, newSession) => {
        console.log('Auth event:', event);
        
        if (!isMounted) return;

        if (event === 'SIGNED_OUT') {
          console.log('User signed out');
          setSession(null);
          setUserRole('student');
          setCurrentPage('dashboard');
          return;
        }
        
        if (event === 'SIGNED_IN' && newSession?.user) {
          console.log('User signed in:', newSession.user.email);
          
          // ✅ Handle async role fetching properly
          fetchUserRole(newSession.user.id).then(role => {
            if (isMounted) {
              setSession(newSession);
              setUserRole(role);
              
              // Navigate to appropriate page
              if (role === 'admin') {
                setCurrentPage('admin-dashboard');
              } else if (role === 'staff') {
                setCurrentPage('staff-dashboard');
              } else {
                setCurrentPage('dashboard');
              }
            }
          }).catch(error => {
            console.error('Error fetching role:', error);
            if (isMounted) {
              setSession(newSession);
              setUserRole('student');
              setCurrentPage('dashboard');
            }
          });
        }
      }
    );

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []); // ✅ Empty dependency array - run only once!

  const handleLogout = async () => {
    console.log('Logging out...');
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      
      // State will be updated by onAuthStateChange listener
      console.log('Logout successful');
    } catch (error) {
      console.error('Logout error:', error);
      // Force clear state on error
      setSession(null);
      setUserRole('student');
      setCurrentPage('dashboard');
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  if (!session) {
    return <Login />;
  }

  const renderPage = () => {
    if (userRole === 'admin') {
       switch(currentPage) {
    case 'report-dashboard':
      return <ReportDashboard user={session.user} />;
    case 'dashboard':
      return <AdminDashboard user={session.user} />;
    default:
      return <AdminDashboard user={session.user} />;
  }
    }

    if (userRole === 'staff') {
      return <StaffDashboard user={session.user} />;
    }

    switch(currentPage) {
      case 'dashboard':
        return <Dashboard setCurrentPage={setCurrentPage} user={session.user} />;
      case 'submit':
        return <ComplaintForm setCurrentPage={setCurrentPage} user={session.user} />;
      case 'my-complaints':
        return <MyComplaints user={session.user} />;
      default:
        return <Dashboard setCurrentPage={setCurrentPage} user={session.user} />;
    }
  };

  return (
    <div className="app">
      <Navbar 
        currentPage={currentPage} 
        setCurrentPage={setCurrentPage}
        onLogout={handleLogout}
        userEmail={session.user.email}
        userRole={userRole}
      />
      <div className="content">
        {renderPage()}
      </div>
    </div>
  );
}

export default App;