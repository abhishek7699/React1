import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

const Result = () => {
  const [username, setUsername] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const storedUsername = localStorage.getItem('username');
    
    if (storedUsername) {
      // Extract username part before @ symbol
      const displayName = storedUsername.split('@')[0];
      setUsername(displayName);
    } else {
      // Redirect to login if no username found
      navigate('/login');
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('username');
    navigate('/login');
  };

  if (!username) {
    return <div>Loading...</div>;
  }

  return (
    <div className="container result">
      <h1 id="welcome-message">Welcome, {username}!</h1>
      <div style={{ marginTop: '2rem' }}>
        <button onClick={handleLogout}>
          Logout
        </button>
      </div>
    </div>
  );
};

export default Result;