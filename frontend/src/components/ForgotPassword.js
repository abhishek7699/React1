import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { checkUserExists, resetPassword, validateUsername, validatePasswordRules } from '../services/api';

const ForgotPassword = () => {
  const [username, setUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');
  const [confirmMessage, setConfirmMessage] = useState('');
  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [isUsernameReadonly, setIsUsernameReadonly] = useState(false);
  const [isSubmitDisabled, setIsSubmitDisabled] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const updateValidation = () => {
    const trimmedUsername = username.trim();
    const { hasUpperCase, hasDigit, hasSpecialChar, isLongEnough } = validatePasswordRules(newPassword);
    const passwordEligible = hasUpperCase && hasDigit && hasSpecialChar && isLongEnough;

    // Password validation message
    if (newPassword.length === 0) {
      setPasswordMessage('');
    } else if (passwordEligible) {
      setPasswordMessage('Good password');
    } else {
      setPasswordMessage('Password must be ≥12 chars with uppercase, digit & special char.');
    }

    // Confirm password validation message
    if (confirmPassword.length === 0) {
      setConfirmMessage('');
    } else if (confirmPassword !== newPassword) {
      setConfirmMessage('Passwords do not match.');
    } else {
      setConfirmMessage('Passwords match.');
    }

    // Enable/disable submit button
    const usernameValid = validateUsername(trimmedUsername);
    const passwordsMatch = confirmPassword === newPassword && newPassword.length > 0;
    setIsSubmitDisabled(!(usernameValid && passwordEligible && passwordsMatch && showPasswordChange));
  };

  useEffect(() => {
    updateValidation();
  }, [username, newPassword, confirmPassword, showPasswordChange]);

  const handleCheckUser = async () => {
    setMessage('');
    const trimmedUsername = username.trim();

    if (!trimmedUsername) {
      setMessage('Please enter your username.');
      return;
    }

    setIsLoading(true);

    try {
      const data = await checkUserExists(trimmedUsername);

      if (data.exists) {
        setMessage('Username found. Please enter your new password.');
        setShowPasswordChange(true);
        setIsUsernameReadonly(true);
      } else {
        setMessage('Username does not exist.');
        setShowPasswordChange(false);
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    const trimmedUsername = username.trim();

    if (newPassword !== confirmPassword) {
      setMessage('Passwords do not match.');
      return;
    }

    setIsLoading(true);

    try {
      const data = await resetPassword(trimmedUsername, newPassword);

      if (data.status === 'success') {
        setMessage('Password changed successfully. Redirecting to login...');
        setTimeout(() => navigate('/login'), 2000);
      } else {
        setMessage(data.message || 'Error occurred.');
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container auth">
      <h1>Forgot Password</h1>
      <form id="forgot-form" onSubmit={handleSubmit}>
        <input
          type="text"
          name="forgot-username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Enter your username"
          required
          readOnly={isUsernameReadonly}
          disabled={isLoading}
        />
        
        {!showPasswordChange && (
          <button
            type="button"
            id="check-user-btn"
            onClick={handleCheckUser}
            disabled={isLoading}
          >
            {isLoading ? 'Checking...' : 'Check Username'}
          </button>
        )}

        {showPasswordChange && (
          <div id="password-change">
            <input
              type="password"
              name="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New Password"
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
              name="confirm-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm New Password"
              required
              disabled={isLoading}
            />
            {confirmMessage && (
              <div className={`confirm-msg ${confirmMessage === 'Passwords match.' ? 'success' : 'error'}`}>
                {confirmMessage}
              </div>
            )}
            
            <button type="submit" disabled={isSubmitDisabled || isLoading}>
              {isLoading ? 'Resetting...' : 'Change Password'}
            </button>
          </div>
        )}

        {message && (
          <p className={`message ${message.includes('successfully') || message.includes('found') ? 'success' : 'error'}`}>
            {message}
          </p>
        )}
        
        <p className="message">
          Remember your password? <Link to="/login">Login here</Link>
        </p>
      </form>
    </div>
  );
};

export default ForgotPassword;