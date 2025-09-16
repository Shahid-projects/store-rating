// src/pages/LoginPage.jsx
import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from 'axios';

// Mock AuthContext functionality directly in the component
const useAuth = () => {
  const loginUser = (user, token) => {
    localStorage.setItem('user', JSON.stringify(user));
    localStorage.setItem('token', token);
  };
  return { loginUser };
};

// Mock API service functionality
const login = async (credentials) => {
  const response = await axios.post('http://localhost:7001/api/auth/login', credentials);
  return response.data;
};


function LoginPage() {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loginAttempt, setLoginAttempt] = useState({ status: 'idle', role: null });
  const navigate = useNavigate();
  const { loginUser } = useAuth();

  useEffect(() => {
    if (loginAttempt.status === 'success' && loginAttempt.role) {
      if (loginAttempt.role === "admin") {
        navigate("/admin-dashboard");
      } else if (loginAttempt.role === "store-owner") {
        navigate("/store-owner-dashboard");
      } else {
        navigate("/user-dashboard");
      }
    }
  }, [loginAttempt, navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await login(formData);
      // FIX: Ensure the full user object from the response is used.
      const user = response.user; 

      // Pass the complete user object to loginUser context function
      loginUser(user, response.token);

      setSuccess("Login successful! Redirecting...");
      setError("");
      
      setLoginAttempt({ status: 'success', role: user.role });

    } catch (err) {
      setError("Login failed. Please check your credentials.");
      setSuccess("");
      setLoginAttempt({ status: 'failed', role: null });
      console.error("Login error:", err);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 text-slate-100 p-4">
      <div className="bg-slate-800 border border-slate-700 shadow-2xl rounded-2xl p-8 w-full max-w-md">
        <h2 className="text-3xl font-bold text-center mb-1 text-white">Welcome Back!</h2>
        <p className="text-center text-slate-400 mb-6">Login to continue</p>

        {error && <p className="text-red-400 bg-red-500/10 border border-red-500/30 p-3 rounded-lg mb-4 text-sm">{error}</p>}
        {success && <p className="text-green-400 bg-green-500/10 border border-green-500/30 p-3 rounded-lg mb-4 text-sm">{success}</p>}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="email" className="block mb-2 text-sm font-medium text-slate-300">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              placeholder="you@example.com"
              className="w-full px-4 py-3 rounded-lg bg-slate-700 text-white border border-slate-600 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
            />
          </div>

          <div>
            <label htmlFor="password" className="block mb-2 text-sm font-medium text-slate-300">Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              placeholder="••••••••"
              className="w-full px-4 py-3 rounded-lg bg-slate-700 text-white border border-slate-600 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
            />
          </div>

          <button type="submit" className="w-full py-3 bg-purple-600 hover:bg-purple-700 rounded-lg font-semibold transition-all transform hover:scale-105 shadow-lg shadow-purple-500/20">
            Login
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-400">
          Don’t have an account?{" "}
          <Link to="/signup" className="font-semibold text-purple-400 hover:text-purple-300 hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}

export default LoginPage;

