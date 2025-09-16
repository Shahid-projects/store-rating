// src/pages/AdminDashboard.jsx
import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';
import axios from 'axios';

function AdminDashboard() {
  const { logoutUser } = useContext(AuthContext);
  const navigate = useNavigate();
  const [stats, setStats] = useState({ totalUsers: 0, totalStores: 0, totalRatings: 0 });
  const [users, setUsers] = useState([]);
  const [stores, setStores] = useState([]);
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', address: '', role: 'user' });
  const [newStore, setNewStore] = useState({ name: '', email: '', address: '', owner_id: '' });
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' });
  const [sort, setSort] = useState('asc');

  useEffect(() => {
    fetchStats();
    fetchUsers();
    fetchStores();
  }, []);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:7001/api/auth/stats', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStats(response.data);
    } catch (err) {
      setError('Failed to fetch stats.');
    }
  };

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:7001/api/auth/users', {
        headers: { Authorization: `Bearer ${token}` },
        params: { ...filters, sort },
      });
      setUsers(response.data);
    } catch (err) {
      setError('Failed to fetch users.');
    }
  };

  const fetchStores = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:7001/api/auth/stores', {
        headers: { Authorization: `Bearer ${token}` },
        params: { sort },
      });
      setStores(response.data);
    } catch (err) {
      setError('Failed to fetch stores.');
    }
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:7001/api/auth/users', newUser, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setNewUser({ name: '', email: '', password: '', address: '', role: 'user' });
      fetchUsers();
      fetchStats(); // Refresh stats
      setError('');
    } catch (err) {
      setError('Failed to add user.');
    }
  };

  const handleAddStore = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:7001/api/auth/stores', newStore, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setNewStore({ name: '', email: '', address: '', owner_id: '' });
      fetchStores();
      fetchStats(); // Refresh stats
      setError('');
    } catch (err) {
      setError('Failed to add store.');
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
          <h1 className="text-3xl font-bold text-white">Admin Dashboard</h1>
          <button
            onClick={handleLogout}
            className="bg-red-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-700 transition-all transform hover:scale-105 shadow-lg w-full sm:w-auto"
          >
            Logout
          </button>
        </header>

        {error && <p className="text-red-400 bg-red-500/10 border border-red-500/30 p-3 rounded-lg mb-6 text-sm">{error}</p>}
        
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 transition-transform hover:scale-105">
            <h2 className="text-lg font-semibold text-slate-400">Total Users</h2>
            <p className="text-4xl font-bold text-white">{stats.totalUsers}</p>
          </div>
          <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 transition-transform hover:scale-105">
            <h2 className="text-lg font-semibold text-slate-400">Total Stores</h2>
            <p className="text-4xl font-bold text-white">{stats.totalStores}</p>
          </div>
          <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 transition-transform hover:scale-105">
            <h2 className="text-lg font-semibold text-slate-400">Total Ratings</h2>
            <p className="text-4xl font-bold text-white">{stats.totalRatings}</p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
            <h2 className="text-2xl font-bold mb-4">Add New User</h2>
            <form onSubmit={handleAddUser} className="space-y-4">
              <input type="text" name="name" value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} placeholder="Name" required className="w-full px-4 py-2 rounded-lg bg-slate-700 text-white border border-slate-600 focus:outline-none focus:ring-2 focus:ring-purple-500"/>
              <input type="email" name="email" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} placeholder="Email" required className="w-full px-4 py-2 rounded-lg bg-slate-700 text-white border border-slate-600 focus:outline-none focus:ring-2 focus:ring-purple-500"/>
              <input type="password" name="password" value={newUser.password} onChange={(e) => setNewUser({ ...newUser, password: e.target.value })} placeholder="Password" required className="w-full px-4 py-2 rounded-lg bg-slate-700 text-white border border-slate-600 focus:outline-none focus:ring-2 focus:ring-purple-500"/>
              <input type="text" name="address" value={newUser.address} onChange={(e) => setNewUser({ ...newUser, address: e.target.value })} placeholder="Address" className="w-full px-4 py-2 rounded-lg bg-slate-700 text-white border border-slate-600 focus:outline-none focus:ring-2 focus:ring-purple-500"/>
              <select name="role" value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value })} className="w-full px-4 py-2 rounded-lg bg-slate-700 text-white border border-slate-600 focus:outline-none focus:ring-2 focus:ring-purple-500">
                <option value="user" className="bg-slate-800">User</option>
                <option value="admin" className="bg-slate-800">Admin</option>
                <option value="store-owner" className="bg-slate-800">Store Owner</option>
              </select>
              <button type="submit" className="w-full bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition font-semibold">Add User</button>
            </form>
          </div>
          <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
            <h2 className="text-2xl font-bold mb-4">Add New Store</h2>
            <form onSubmit={handleAddStore} className="space-y-4">
              <input type="text" name="name" value={newStore.name} onChange={(e) => setNewStore({ ...newStore, name: e.target.value })} placeholder="Store Name" required className="w-full px-4 py-2 rounded-lg bg-slate-700 text-white border border-slate-600 focus:outline-none focus:ring-2 focus:ring-purple-500"/>
              <input type="email" name="email" value={newStore.email} onChange={(e) => setNewStore({ ...newStore, email: e.target.value })} placeholder="Store Email" required className="w-full px-4 py-2 rounded-lg bg-slate-700 text-white border border-slate-600 focus:outline-none focus:ring-2 focus:ring-purple-500"/>
              <input type="text" name="address" value={newStore.address} onChange={(e) => setNewStore({ ...newStore, address: e.target.value })} placeholder="Store Address" required className="w-full px-4 py-2 rounded-lg bg-slate-700 text-white border border-slate-600 focus:outline-none focus:ring-2 focus:ring-purple-500"/>
              <input type="number" name="owner_id" value={newStore.owner_id} onChange={(e) => setNewStore({ ...newStore, owner_id: e.target.value })} placeholder="Owner User ID" className="w-full px-4 py-2 rounded-lg bg-slate-700 text-white border border-slate-600 focus:outline-none focus:ring-2 focus:ring-purple-500" required/>
              <button type="submit" className="w-full bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition font-semibold">Add Store</button>
            </form>
          </div>
        </div>

        <div className="bg-slate-800 p-4 sm:p-6 rounded-xl border border-slate-700 mb-8">
          <h2 className="text-2xl font-bold mb-4">Users</h2>
          <div className="flex flex-wrap gap-4 mb-4">
            <input type="text" placeholder="Filter by Name" value={filters.name} onChange={(e) => setFilters({ ...filters, name: e.target.value })} className="px-4 py-2 rounded-lg bg-slate-700 text-white border border-slate-600 focus:outline-none focus:ring-2 focus:ring-purple-500"/>
            <input type="text" placeholder="Filter by Email" value={filters.email} onChange={(e) => setFilters({ ...filters, email: e.target.value })} className="px-4 py-2 rounded-lg bg-slate-700 text-white border border-slate-600 focus:outline-none focus:ring-2 focus:ring-purple-500"/>
            <input type="text" placeholder="Filter by Address" value={filters.address} onChange={(e) => setFilters({ ...filters, address: e.target.value })} className="px-4 py-2 rounded-lg bg-slate-700 text-white border border-slate-600 focus:outline-none focus:ring-2 focus:ring-purple-500"/>
            <select value={filters.role} onChange={(e) => setFilters({ ...filters, role: e.target.value })} className="px-4 py-2 rounded-lg bg-slate-700 text-white border border-slate-600 focus:outline-none focus:ring-2 focus:ring-purple-500">
                <option value="" className="bg-slate-800">All Roles</option>
                <option value="user" className="bg-slate-800">User</option>
                <option value="admin" className="bg-slate-800">Admin</option>
                <option value="store-owner" className="bg-slate-800">Store Owner</option>
            </select>
            <button onClick={() => setSort(sort === 'asc' ? 'desc' : 'asc')} className="px-4 py-2 bg-slate-600 rounded-lg hover:bg-slate-500">Sort ({sort})</button>
            <button onClick={fetchUsers} className="px-4 py-2 bg-purple-600 rounded-lg hover:bg-purple-700 font-semibold">Apply</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-700/50 text-sm text-slate-300">
                <tr>
                  <th className="px-6 py-3 font-semibold">Name</th>
                  <th className="px-6 py-3 font-semibold">Email</th>
                  <th className="px-6 py-3 font-semibold">Address</th>
                  <th className="px-6 py-3 font-semibold">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-700/50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">{user.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{user.email}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{user.address || 'N/A'}</td>
                    <td className="px-6 py-4 whitespace-nowrap"><span className={`px-2 py-1 text-xs font-semibold rounded-full ${user.role === 'admin' ? 'bg-red-500/20 text-red-300' : user.role === 'store-owner' ? 'bg-yellow-500/20 text-yellow-300' : 'bg-green-500/20 text-green-300'}`}>{user.role}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-slate-800 p-4 sm:p-6 rounded-xl border border-slate-700">
          <h2 className="text-2xl font-bold mb-4">Stores</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-700/50 text-sm text-slate-300">
                <tr>
                  <th className="px-6 py-3 font-semibold">Name</th>
                  <th className="px-6 py-3 font-semibold">Email</th>
                  <th className="px-6 py-3 font-semibold">Address</th>
                  <th className="px-6 py-3 font-semibold">Owner ID</th>
                  <th className="px-6 py-3 font-semibold">Overall Rating</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700">
                {stores.map((store) => (
                  <tr key={store.id} className="hover:bg-slate-700/50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">{store.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{store.email}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{store.address}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{store.owner_id || 'N/A'}</td>
                    <td className="px-6 py-4 whitespace-nowrap font-bold text-yellow-400">{store.overall_rating ? `★ ${store.overall_rating}`: 'N/A'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
