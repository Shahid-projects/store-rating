// src/pages/StoreOwnerDashboard.jsx
import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';
import axios from 'axios';

function StoreOwnerDashboard() {
  const { logoutUser } = useContext(AuthContext);
  const navigate = useNavigate();
  const [averageRating, setAverageRating] = useState(null);
  const [ratings, setRatings] = useState([]);
  const [error, setError] = useState('');
  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    fetchRatings();
  }, []);

  const fetchRatings = async () => {
    try {
      const token = localStorage.getItem('token');
      const storeResponse = await axios.get('http://localhost:7001/api/auth/stores', {
        headers: { Authorization: `Bearer ${token}` },
        params: { owner_id: user.id },
      });
      if (storeResponse.data.length > 0) {
        const storeId = storeResponse.data[0].id;
        const response = await axios.get(`http://localhost:7001/api/auth/ratings/store/${storeId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setRatings(response.data);
        const avg = response.data.reduce((sum, r) => sum + r.rating, 0) / response.data.length || 0;
        setAverageRating(avg.toFixed(1));
      }
    } catch (err) {
      setError('Failed to fetch ratings.');
    }
  };

  const handleLogout = () => {
    logoutUser();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto">
        <header className="flex flex-col sm:flex-row justify-between sm:items-center mb-8 gap-4">
          <h1 className="text-3xl font-bold text-white">Store Owner Dashboard</h1>
          <button onClick={handleLogout} className="bg-red-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-700 transition-all transform hover:scale-105 shadow-lg w-full sm:w-auto">
            Logout
          </button>
        </header>

        {error && <p className="text-red-400 bg-red-500/10 border border-red-500/30 p-3 rounded-lg mb-6 text-sm">{error}</p>}
        
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 mb-8 text-center transition-transform hover:scale-105">
          <h2 className="text-lg font-semibold text-slate-400">Average Store Rating</h2>
          <p className="text-5xl font-bold text-white mt-2">
            {averageRating !== null && averageRating > 0 ? `★ ${averageRating}` : 'No Ratings'}
          </p>
        </div>

        <div className="bg-slate-800 rounded-xl border border-slate-700">
          <div className="p-4 sm:p-6">
             <h2 className="text-2xl font-bold">User Ratings</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-700/50 text-sm text-slate-300">
                <tr>
                  <th className="px-6 py-3 font-semibold">User Name</th>
                  <th className="px-6 py-3 font-semibold text-right">Rating</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700">
                {ratings.length > 0 ? ratings.map((rating) => (
                  <tr key={rating.id} className="hover:bg-slate-700/50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">{rating.user_name || 'Anonymous'}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-right font-bold text-yellow-400">{rating.rating} ★</td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="2" className="text-center py-10 text-slate-400">No ratings submitted yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default StoreOwnerDashboard;
