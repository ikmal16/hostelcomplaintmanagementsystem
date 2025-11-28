// components/Login.js - Modern Split-Screen Design
import React, { useState } from 'react';
import { supabase } from '../supabaseClient';
import './Login.css';

function Login() {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ text: '', type: '' });

    try {
      if (isSignUp) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              role: 'student'
            }
          }
        });

        if (error) throw error;

        setMessage({ 
          text: 'Check your email for the confirmation link!', 
          type: 'success' 
        });
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;
        console.log('Login successful');
      }
    } catch (error) {
      console.error('Auth error:', error);
      setMessage({ 
        text: error.message || 'An error occurred', 
        type: 'error' 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        {/* Left Section - Form */}
        <div className="login-left">
          <h1 className="login-title">
            {isSignUp ? 'SIGN UP' : 'LOGIN'}
          </h1>
          <p className="login-subtitle">
            {isSignUp 
              ? 'Create your account to get started' 
              : 'Welcome back! Please login to your account'}
          </p>

          {message.text && (
            <div className={`message ${message.type}`}>
              {message.text}
            </div>
          )}

          <form onSubmit={handleAuth} className="login-form">
            <div className="form-group">
              <label>Email</label>
              <div className="input-wrapper">
                
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email Address"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Password</label>
              <div className="input-wrapper">
                
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  required
                  minLength={6}
                />
              </div>
            </div>

            {isSignUp && (
              <div className="form-group">
                <div className="input-wrapper">
                  
                  <input 
                    type="text" 
                    value="Student Account" 
                    readOnly 
                    style={{ backgroundColor: '#f1f5f9', cursor: 'not-allowed' }}
                  />
                </div>
              </div>
            )}

            <button type="submit" disabled={loading} className="submit-btn">
              {loading ? 'Processing...' : isSignUp ? 'Sign Up' : 'Login Now'}
            </button>
          </form>

          

          <div className="toggle-auth">
            <p>
              {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
              <button
                type="button"
                onClick={() => {
                  setIsSignUp(!isSignUp);
                  setMessage({ text: '', type: '' });
                }}
                className="toggle-btn"
              >
                {isSignUp ? 'Login here' : 'Sign Up'}
              </button>
            </p>
          </div>
        </div>

        {/* Right Section - Illustration */}
        <div className="login-right">
          <div className="illustration-container">
            <div className="illustration-box">
              <div className="illustration-icon">
                🏠
              </div>
              <h2 className="illustration-text">
                Hostel Complaint<br />Management System
              </h2>
              <p className="illustration-subtext">
                Submit and track your hostel complaints easily
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;