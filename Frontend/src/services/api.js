import axios from 'axios';

// Ensure this URL points to your running backend server
const API_URL = 'http://localhost:7001/api/auth';

/**
 * Registers a new user.
 * @param {object} userData - The user's registration data.
 * @returns {Promise<object>} The response data from the API.
 */
export const register = async (userData) => {
  try {
    // We only send the necessary fields for registration
    const response = await axios.post(`${API_URL}/register`, {
      name: userData.name,
      email: userData.email,
      password: userData.password,
      address: userData.address,
      role: userData.role,
    });
    return response.data;
  } catch (error) {
    // Throw a more specific error message if available
    throw new Error(error.response?.data?.message || 'Registration failed. Please try again.');
  }
};

/**
 * Logs in a user.
 * @param {object} userData - The user's login credentials.
 * @returns {Promise<object>} The response data including token and user info.
 */
export const login = async (userData) => {
  try {
    const response = await axios.post(`${API_URL}/login`, {
      email: userData.email,
      password: userData.password,
    });
    return response.data; // Expected to return { token, user }
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Login failed. Please check your credentials.');
  }
};