import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import apiConfig from './ApiConfig';
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react';

function VerifyEmail() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('loading'); // 'loading', 'success', 'error'
  const [message, setMessage] = useState('');

  useEffect(() => {
    const verifyToken = async () => {
      try {
        const res = await fetch(apiConfig.verifyEmail(token));
        const data = await res.json();
        if (res.ok || data.success) {
          setStatus('success');
          setMessage(data.message || 'Your email has been verified successfully. You can now log in.');
        } else {
          setStatus('error');
          setMessage(data.error || data.message || 'Invalid or expired verification token.');
        }
      } catch (err) {
        setStatus('error');
        setMessage('Network error. Failed to reach the server. Please try again.');
      }
    };

    if (token) {
      verifyToken();
    } else {
      setStatus('error');
      setMessage('No verification token provided.');
    }
  }, [token]);

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #1c1d1f 0%, #3b1060 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      fontFamily: "'Inter', sans-serif"
    }}>
      <div style={{
        background: 'rgba(255, 255, 255, 0.08)',
        backdropFilter: 'blur(16px)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: '16px',
        padding: '40px',
        maxWidth: '440px',
        width: '100%',
        textAlign: 'center',
        boxShadow: '0 20px 50px rgba(0, 0, 0, 0.3)',
        color: '#ffffff'
      }}>
        {status === 'loading' && (
          <div>
            <Loader2 size={64} color="#a435f0" className="animate-spin" style={{ margin: '0 auto 24px', animation: 'spin 1.5s linear infinite' }} />
            <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '12px' }}>Verifying Email</h2>
            <p style={{ color: '#bbb', fontSize: '0.92rem' }}>Please wait while we verify your activation link...</p>
          </div>
        )}

        {status === 'success' && (
          <div>
            <CheckCircle2 size={64} color="#2ec4b6" style={{ margin: '0 auto 24px' }} />
            <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '12px', color: '#2ec4b6' }}>Email Verified!</h2>
            <p style={{ color: '#e2e8f0', fontSize: '0.92rem', marginBottom: '28px', lineHeight: '1.6' }}>{message}</p>
            <button 
              onClick={() => navigate('/')}
              style={{
                width: '100%',
                padding: '12px 20px',
                background: '#a435f0',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontWeight: 700,
                fontSize: '0.95rem',
                cursor: 'pointer',
                transition: 'background 0.2s',
                boxShadow: '0 4px 12px rgba(164, 53, 240, 0.3)'
              }}
              onMouseEnter={e => e.currentTarget.style.background = '#8710d8'}
              onMouseLeave={e => e.currentTarget.style.background = '#a435f0'}
            >
              Go to Login
            </button>
          </div>
        )}

        {status === 'error' && (
          <div>
            <XCircle size={64} color="#ff3366" style={{ margin: '0 auto 24px' }} />
            <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '12px', color: '#ff3366' }}>Verification Failed</h2>
            <p style={{ color: '#e2e8f0', fontSize: '0.92rem', marginBottom: '28px', lineHeight: '1.6' }}>{message}</p>
            <button 
              onClick={() => navigate('/')}
              style={{
                width: '100%',
                padding: '12px 20px',
                background: 'rgba(255, 255, 255, 0.1)',
                color: 'white',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                borderRadius: '8px',
                fontWeight: 700,
                fontSize: '0.95rem',
                cursor: 'pointer',
                transition: 'background 0.2s'
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)'}
              onMouseLeave={e => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)'}
            >
              Back to Portal
            </button>
          </div>
        )}
      </div>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

export default VerifyEmail;
