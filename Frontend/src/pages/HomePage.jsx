import { Link } from 'react-router-dom';

function HomePage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-gray-900 via-slate-900 to-black text-slate-100 p-4">
      <div className="text-center bg-white/10 backdrop-blur-xl shadow-2xl rounded-3xl p-8 sm:p-12 md:p-16 max-w-3xl border border-slate-700">
        <h1 className="text-5xl md:text-6xl font-extrabold text-white mb-4">
          Welcome to <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-500 animate-pulse">Store Ratings</span>
        </h1>
        <p className="text-lg md:text-xl text-slate-300 mb-10">
          Rate and review your favorite stores with ease!
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
          <Link
            to="/signup"
            className="w-full sm:w-auto inline-block bg-purple-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-purple-700 transition-all duration-300 transform hover:scale-105 shadow-lg shadow-purple-500/20"
          >
            Sign Up
          </Link>
          <Link
            to="/login"
            className="w-full sm:w-auto inline-block bg-slate-700 text-white px-8 py-3 rounded-lg font-semibold hover:bg-slate-600 transition-all duration-300 transform hover:scale-105 shadow-lg"
          >
            Login
          </Link>
        </div>
      </div>
    </div>
  );
}

export default HomePage;
