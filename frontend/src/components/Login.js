import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { loginUser, validateUsername } from '../services/api';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    const trimmedUsername = username.trim();
    const trimmedPassword = password.trim();

    if (!validateUsername(trimmedUsername)) {
      setMessage('Username must contain @gmail');
      return;
    }

    setIsLoading(true);

    try {
      const data = await loginUser(trimmedUsername, trimmedPassword);

      if (data.status === 'success') {
        localStorage.setItem('username', trimmedUsername);
        navigate('/result');
      } else {
        setMessage(data.message);
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container login">
      <h1>Login</h1>
      <form className="login-form" onSubmit={handleSubmit}>
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Username"
          required
          disabled={isLoading}
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          required
          disabled={isLoading}
        />
        <button type="submit" disabled={isLoading}>
          {isLoading ? 'Logging in...' : 'Login'}
        </button>
        {message && (
          <p className="message error">
            {message}
            {message.includes('Invalid') && (
              <>
                <Link to="/forgot-password">Forgot Password?</Link>
                <Link to="/registration" style={{ marginLeft: '10px' }}>Register</Link>
              </>
            )}
          </p>
        )}
      </form>
    </div>
  );
};

export default Login;