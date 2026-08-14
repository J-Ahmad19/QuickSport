import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { Loader2 } from 'lucide-react';

export default function VerifyOTP() {
  const [searchParams] = useSearchParams();
  const emailParam = searchParams.get('email');
  
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!emailParam) {
      // If someone just types /verify-otp without an email in URL, send them to login
      navigate('/login');
    }
  }, [emailParam, navigate]);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const response = await axios.post('/api/auth/verify-otp', { 
        email: emailParam, 
        otp 
      });
      
      // On success, token and user are returned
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
    <div className="min-h-screen flex items-center justify-center bg-[#111111] text-white font-sans p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-display font-semibold tracking-wide text-white mb-2">QUICKCOURT</h1>
          <h2 className="text-xl text-zinc-400 mt-4 mb-2 uppercase tracking-wider">Verify Email</h2>
          <p className="text-sm text-zinc-500">
            We've sent a 6-digit code to <span className="text-white font-medium">{emailParam}</span>.
          </p>
        </div>

        <form onSubmit={handleVerify} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-2">Verification Code</label>
            <input
              type="text"
              required
              maxLength={6}
              value={otp}
              onChange={(e) => {
                setOtp(e.target.value.replace(/\D/g, '')); // only allow numbers
                setError('');
              }}
              placeholder="123456"
              className={`w-full px-4 py-3 bg-transparent border ${error ? 'border-red-500' : 'border-zinc-700'} rounded-lg text-white text-center tracking-[0.5em] text-xl focus:outline-none focus:border-court-500 transition-colors`}
            />
            {error && <p className="mt-2 text-sm text-red-500 text-center">{error}</p>}
          </div>

          <div className="pt-4 flex flex-col items-center gap-4">
            <button
              type="submit"
              disabled={isLoading || otp.length !== 6}
              className="w-full px-6 py-3 bg-court-600 rounded-lg hover:bg-court-500 text-white transition-colors flex justify-center items-center font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Verify Account'}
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
