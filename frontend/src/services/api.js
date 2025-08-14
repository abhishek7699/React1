import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Validation functions
export const validateUsername = (username) => {
  const allowedPattern = /^[A-Za-z0-9@_]+$/;
  return allowedPattern.test(username) && username.includes('@');
};

export const validatePasswordRules = (password) => {
  const hasUpperCase = /[A-Z]/.test(password);
  const hasDigit = /\d/.test(password);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>_\-\\\/[\];'`~+=]/.test(password);
  const isLongEnough = password.length >= 12;
  return { hasUpperCase, hasDigit, hasSpecialChar, isLongEnough };
};

export const validatePasswordRules8 = (password) => {
  const hasUpperCase = /[A-Z]/.test(password);
  const hasDigit = /\d/.test(password);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>_\-\\\/[\];'`~+=]/.test(password);
  const isLongEnough = password.length >= 8;
  return { hasUpperCase, hasDigit, hasSpecialChar, isLongEnough };
};

// API calls
export const loginUser = async (username, password) => {
  try {
    const response = await api.post('/login1', {
      username,
      password,
    });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Network error');
  }
};

export const registerUser = async (username, password) => {
  try {
    const response = await api.post('/register', {
      username,
      password,
    });
    return response.data;
  } catch (error) {
    if (error.response) {
      const errorData = error.response.data;
      throw new Error(errorData.detail || errorData.message || 'Registration failed');
    }
    throw new Error('Network error');
  }
};

export const checkUserExists = async (username) => {
  try {
    const response = await api.get(`/check_user?username=${encodeURIComponent(username)}`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Network error');
  }
};

export const resetPassword = async (username, newPassword) => {
  try {
    const response = await api.post('/reset_password', {
      username,
      new_password: newPassword,
    });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Network error');
  }
};