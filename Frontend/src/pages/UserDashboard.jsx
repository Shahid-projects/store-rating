// src/pages/UserDashboard.jsx
import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';
import axios from 'axios';

function UserDashboard() {
  const { logoutUser } = useContext(AuthContext);
  const navigate = useNavigate();
  const [stores, setStores] = useState([]);
  // MODIFIED: State to handle ratings input for each store individually
  const [ratingsInput, setRatingsInput] = useState({});
  const [error, setError] = useState('');
  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    fetchStores();
  }, []);

  const fetchStores = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:7001/api/auth/stores', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStores(response.data);
    } catch (err) {
      setError('Failed to fetch stores.');
    }
  };

  // MODIFIED: submit handler now specific to the store being rated
  const handleSubmitRating = async (e, storeId) => {
    e.preventDefault();
    const rating = ratingsInput[storeId];
    if (!rating) {
        setError("Please select a rating from the dropdown first.");
        return;
    }
    try {
      const token = localStorage.getItem('token');
      // MODIFIED: API endpoint now points to the new /ratings route
      await axios.post('http://localhost:7001/api/auth/ratings', {
        store_id: storeId,
        rating: rating,
      }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      // Clear the input for that specific store after successful submission if desired
      // setRatingsInput(prev => ({...prev, [storeId]: ''})); 
      fetchStores(); // Refresh stores to show new overall rating
      setError('');
    } catch (err) {
      setError('Failed to submit rating.');
    }
  };

  const handleLogout = () => {
    logoutUser();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="flex flex-col sm:flex-row justify-between sm:items-center mb-8 gap-4">
          <h1 className="text-3xl font-bold text-white">User Dashboard</h1>
          <button onClick={handleLogout} className="bg-red-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-700 transition-all transform hover:scale-105 shadow-lg w-full sm:w-auto">
            Logout
          </button>
        </header>

        {error && <p className="text-red-400 bg-red-500/10 border border-red-500/30 p-3 rounded-lg mb-6 text-sm">{error}</p>}
        
        <div className="bg-slate-800 rounded-xl border border-slate-700">
          <div className="p-4 sm:p-6">
            <h2 className="text-2xl font-bold">Rate Stores</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-700/50 text-sm text-slate-300">
                <tr>
                  <th className="px-6 py-3 font-semibold">Name</th>
                  <th className="px-6 py-3 font-semibold">Address</th>
                  <th className="px-6 py-3 font-semibold">Overall Rating</th>
                  <th className="px-6 py-3 font-semibold">My Rating</th>
                  <th className="px-6 py-3 font-semibold">Submit a Rating</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700">
                {stores.map((store) => {
                  // MODIFIED: Correctly parse the ratings from the backend
                  const ratingsArray = store.ratings && typeof store.ratings === 'string' ? JSON.parse(store.ratings) : store.ratings;
                  const myRatingObj = ratingsArray?.find(r => r && r.user_id === user.id);
                  const myRating = myRatingObj ? myRatingObj.rating : null;
                  return (
                    <tr key={store.id} className="hover:bg-slate-700/50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap font-medium">{store.name}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-slate-300">{store.address}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-yellow-400 font-bold">{store.overall_rating ? `★ ${parseFloat(store.overall_rating).toFixed(1)}` : 'N/A'}</td>
                      <td className="px-6 py-4 whitespace-nowrap font-bold text-green-400">{myRating !== null ? `${myRating} ★` : 'Not Rated'}</td>
                      <td className="px-6 py-4">
                        {/* MODIFIED: onSubmit now correctly passes the store.id */}
                        <form onSubmit={(e) => handleSubmitRating(e, store.id)} className="flex items-center gap-2">
                          <select
                            // MODIFIED: Value and onChange now tied to the ratingsInput state object
                            value={ratingsInput[store.id] || ''}
                            onChange={(e) => setRatingsInput(prev => ({...prev, [store.id]: parseInt(e.target.value)}))}
                            className="px-3 py-2 rounded-lg bg-slate-700 text-white border border-slate-600 focus:outline-none focus:ring-2 focus:ring-purple-500"
                          >
                            <option value="" disabled>Rate</option>
                            <option value="1">1 ★</option>
                            <option value="2">2 ★</option>
                            <option value="3">3 ★</option>
                            <option value="4">4 ★</option>
                            <option value="5">5 ★</option>
                          </select>
                          <button
                            type="submit"
                            className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 font-semibold transition"
                          >
                            Submit
                          </button>
                        </form>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default UserDashboard;