import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { Loader2 } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      if (user?.role === 'FACILITY_OWNER') navigate('/owner', { replace: true });
      else if (user?.role === 'ADMIN') navigate('/admin', { replace: true });
      else navigate('/', { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const response = await axios.post('/api/auth/login', { email, password });
      login(response.data.token, response.data.user);
      
      if (response.data.user.role === 'FACILITY_OWNER') {
        navigate('/owner');
      } else if (response.data.user.role === 'ADMIN') {
        navigate('/admin');
      } else {
        navigate('/');
      }
    } catch (err: any) {
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('Something went wrong. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#111111] text-white font-sans">
      {/* Left side Image (Hidden on Mobile) */}
      <div className="hidden md:flex md:w-1/2 relative bg-zinc-900 border-r border-zinc-800 items-center justify-center overflow-hidden">
        {/* Placeholder image representation matching mockup */}
        <div className="absolute inset-0 bg-gradient-to-br from-court-900/40 to-black/80 z-10"></div>
        <img 
          src="https://images.unsplash.com/photo-1544256718-3bcf237f3974?q=80&w=2071&auto=format&fit=crop" 
          alt="Tennis Court"
          className="absolute inset-0 w-full h-full object-cover opacity-60 mix-blend-overlay"
        />
        <div className="z-20 text-center text-zinc-500 font-display tracking-widest uppercase">
          IMAGE
        </div>
      </div>

      {/* Right side Login Form */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-8 sm:p-12">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center">
            <h1 className="text-2xl font-display font-semibold tracking-wide text-white mb-2">QUICKCOURT</h1>
            <h2 className="text-xl text-zinc-400 mt-6 mb-8 uppercase tracking-wider">LOGIN</h2>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-2">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 bg-transparent border border-zinc-700 rounded-lg text-white focus:outline-none focus:border-court-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-2">Password</label>
              <div className="relative">
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`w-full px-4 py-3 bg-transparent border ${error ? 'border-red-500' : 'border-zinc-700'} rounded-lg text-white focus:outline-none focus:border-court-500 transition-colors`}
                />
                {/* Mockup shows a little icon inside password, let's use an eye icon if needed, or just standard styling */}
              </div>
              {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
            </div>

            <div className="pt-4 flex flex-col items-center gap-4">
              <button
                type="submit"
                disabled={isLoading}
                className="w-32 px-6 py-2 border border-zinc-500 rounded hover:bg-zinc-800 hover:text-white transition-colors flex justify-center items-center font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Login'}
              </button>
              
              <div className="text-sm text-zinc-400">
                Don't have an account? <Link to="/register" className="text-court-400 hover:text-court-300">Sign up</Link>
              </div>
              
              <Link to="/forgot-password" className="text-sm text-court-400 hover:text-court-300">
                Forgot password?
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
