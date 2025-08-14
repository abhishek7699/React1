import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { registerUser, validateUsername, validatePasswordRules8 } from '../services/api';

const Registration = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');
  const [confirmMessage, setConfirmMessage] = useState('');
  const [isSubmitDisabled, setIsSubmitDisabled] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const updateValidation = () => {
    const trimmedUsername = username.trim();
    const { hasUpperCase, hasDigit, hasSpecialChar, isLongEnough } = validatePasswordRules8(password);
    const passwordEligible = hasUpperCase && hasDigit && hasSpecialChar && isLongEnough;

    // Password validation message
    if (password.length === 0) {
      setPasswordMessage('');
    } else if (passwordEligible) {
      setPasswordMessage('Good password');
    } else {
      setPasswordMessage('Password must be ≥8 chars with uppercase, digit & special char.');
    }

    // Confirm password validation message
    if (confirmPassword.length === 0) {
      setConfirmMessage('');
    } else if (confirmPassword !== password) {
      setConfirmMessage('Passwords do not match.');
    } else {
      setConfirmMessage('Passwords match.');
    }

    // Enable/disable submit button
    const usernameValid = validateUsername(trimmedUsername);
    const passwordsMatch = confirmPassword === password && password.length > 0;
    setIsSubmitDisabled(!(usernameValid && passwordEligible && passwordsMatch));
  };

  useEffect(() => {
    updateValidation();
  }, [username, password, confirmPassword]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    const trimmedUsername = username.trim();

    if (!validateUsername(trimmedUsername)) {
      setMessage("Username must contain '@' and only letters, digits, '@' and '_' characters.");
      return;
    }

    const pwdCheck = validatePasswordRules8(password);
    if (!(pwdCheck.hasUpperCase && pwdCheck.hasDigit && pwdCheck.hasSpecialChar && pwdCheck.isLongEnough)) {
      setMessage("Password must be ≥8 chars with uppercase, digit & special char.");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    setIsLoading(true);

    try {
      const data = await registerUser(trimmedUsername, password);

      if (data.status === 'success') {
        setMessage('User Registered');
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      } else {
        setMessage(data.message || 'Registration failed.');
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container auth">
      <h1>Register</h1>
      <form id="register-form" onSubmit={handleSubmit}>
        <input
          type="text"
          id="reg-username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Username"
          required
          disabled={isLoading}
        />
        <input
          type="password"
          id="reg-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          required
          disabled={isLoading}
        />
        {passwordMessage && (
          <div className={`password-msg ${passwordMessage === 'Good password' ? 'success' : 'error'}`}>
            {passwordMessage}
          </div>
        )}
        <input
          type="password"
          id="reg-confirm-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Confirm Password"
          required
          disabled={isLoading}
        />
        {confirmMessage && (
          <div className={`confirm-msg ${confirmMessage === 'Passwords match.' ? 'success' : 'error'}`}>
            {confirmMessage}
          </div>
        )}
        <button type="submit" disabled={isSubmitDisabled || isLoading}>
          {isLoading ? 'Registering...' : 'Register'}
        </button>
        {message && (
          <p className={`message ${message === 'User Registered' ? 'success' : 'error'}`}>
            {message}
          </p>
        )}
        <p className="message">
          Already have an account? <Link to="/login">Login here</Link>
        </p>
      </form>
    </div>
  );
};

export default Registration;