import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Loader2 } from 'lucide-react';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setIsLoading(true);

    try {
      const response = await axios.post('/api/auth/forgot-password', { email });
      setMessage(response.data.message);
      
      // Briefly show message, then redirect to reset password page with email param
      setTimeout(() => {
        navigate(`/reset-password?email=${encodeURIComponent(email)}`);
      }, 1500);
      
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
    <div className="min-h-screen flex items-center justify-center bg-[#111111] text-white font-sans p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-display font-semibold tracking-wide text-white mb-2">QUICKCOURT</h1>
          <h2 className="text-xl text-zinc-400 mt-4 mb-2 uppercase tracking-wider">Forgot Password</h2>
          <p className="text-sm text-zinc-500">
            Enter your email to receive a password reset code.
          </p>
        </div>

        <form onSubmit={handleForgot} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-2">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError('');
              }}
              className={`w-full px-4 py-3 bg-transparent border ${error ? 'border-red-500' : 'border-zinc-700'} rounded-lg text-white focus:outline-none focus:border-court-500 transition-colors`}
            />
            {error && <p className="mt-2 text-sm text-red-500 text-center">{error}</p>}
            {message && <p className="mt-2 text-sm text-green-500 text-center">{message}</p>}
          </div>

          <div className="pt-4 flex flex-col items-center gap-4">
            <button
              type="submit"
              disabled={isLoading || !email}
              className="w-full px-6 py-3 bg-court-600 rounded-lg hover:bg-court-500 text-white transition-colors flex justify-center items-center font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Send Reset Code'}
            </button>
            
            <button 
              type="button"
              onClick={() => navigate('/login')}
              className="text-sm text-zinc-500 hover:text-white transition-colors"
            >
              Back to Login
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
