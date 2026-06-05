import React, { useState } from 'react';
import { Mail, Lock, Eye, EyeOff, Info, CheckCircle2, AlertTriangle, Loader2 } from 'lucide-react';

function App() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isShaking, setIsShaking] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    // Simulate network delay
    setTimeout(() => {
      if (email.trim() === 'admin@gmail.com' && password === '123456') {
        setIsSuccess(true);
        setTimeout(() => {
          alert('Successfully logged into Admin Dashboard!');
          setIsSubmitting(false);
          setIsSuccess(false);
          setEmail('');
          setPassword('');
        }, 500);
      } else {
        setError('Invalid credentials. Please use the provided admin credentials.');
        setIsShaking(true);
        setIsSubmitting(false);
        setTimeout(() => setIsShaking(false), 600);
      }
    }, 1200);
  };

  return (
    <div className="login-container">
      <div className={`login-card ${isSuccess ? 'success-scale' : ''}`}>
        <h1 className="login-title">Admin Login</h1>
        <p className="login-subtitle">Please sign in to access the admin dashboard.</p>
        
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label htmlFor="email">Admin Email</label>
            <div className={`input-wrapper ${error && isShaking ? 'error-shake error-border' : ''}`}>
              <Mail className="input-icon" size={20} />
              <input
                type="email"
                id="email"
                placeholder="admin@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>
          
          <div className="input-group">
            <label htmlFor="password">Password</label>
            <div className={`input-wrapper ${error && isShaking ? 'error-shake error-border' : ''}`}>
              <Lock className="input-icon" size={20} />
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                placeholder="123456"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button 
                type="button" 
                className="toggle-password"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>
          
          {error && (
            <div className="error-message">
              <AlertTriangle size={18} />
              <span>{error}</span>
            </div>
          )}
          
          <button 
            type="submit" 
            className={`login-btn ${isSuccess ? 'success-btn' : ''}`}
            disabled={isSubmitting || isSuccess}
          >
            {isSubmitting ? (
              <><Loader2 className="spinner" size={20} /> Authenticating...</>
            ) : isSuccess ? (
              <><CheckCircle2 size={20} /> Welcome Admin!</>
            ) : (
              'Login'
            )}
          </button>
        </form>
        
        <div className="credentials-hint">
          <Info size={16} className="hint-icon" /> Open the Admin page by using only these credentials: <br />
          <div><strong>admin@gmail.com</strong> / <strong>123456</strong></div>
        </div>
      </div>
    </div>
  );
}

export default App;
