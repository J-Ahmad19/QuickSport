import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { Loader2 } from 'lucide-react';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const emailParam = searchParams.get('email');
  
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const navigate = useNavigate();

  useEffect(() => {
    if (!emailParam) {
      navigate('/forgot-password');
    }
  }, [emailParam, navigate]);

  // Validate Password: 8-20 chars, 1 uppercase, 1 number, 1 special character
  const validatePassword = (pass: string) => {
    const regex = /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,20}$/;
    return regex.test(pass);
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (!validatePassword(newPassword)) {
      setError('Use 8-20 characters with at least one uppercase letter, one number, and one special symbol like @ or #');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setIsLoading(true);

    try {
      const response = await axios.post('/api/auth/reset-password', { 
        email: emailParam, 
        otp,
        newPassword
      });
      
      setMessage(response.data.message);
      setTimeout(() => {
        navigate('/login');
      }, 2000);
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
          <h2 className="text-xl text-zinc-400 mt-4 mb-2 uppercase tracking-wider">Reset Password</h2>
          <p className="text-sm text-zinc-500">
            Enter the 6-digit code sent to <span className="text-white font-medium">{emailParam}</span>.
          </p>
        </div>

        <form onSubmit={handleReset} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-2">Verification Code</label>
            <input
              type="text"
              required
              maxLength={6}
              value={otp}
              onChange={(e) => {
                setOtp(e.target.value.replace(/\D/g, ''));
                setError('');
              }}
              placeholder="123456"
              className={`w-full px-4 py-3 bg-transparent border ${error && !newPassword ? 'border-red-500' : 'border-zinc-700'} rounded-lg text-white text-center tracking-[0.5em] text-xl focus:outline-none focus:border-court-500 transition-colors`}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-2">New Password</label>
            <input
              type="password"
              required
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value);
                setError('');
              }}
              className={`w-full px-4 py-3 bg-transparent border ${error && error.includes('8-20') ? 'border-red-500' : 'border-zinc-700'} rounded-lg text-white focus:outline-none focus:border-court-500 transition-colors`}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-2">Confirm New Password</label>
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                setError('');
              }}
              className={`w-full px-4 py-3 bg-transparent border ${error && error.includes('match') ? 'border-red-500' : 'border-zinc-700'} rounded-lg text-white focus:outline-none focus:border-court-500 transition-colors`}
            />
          </div>

          {error && <p className="mt-2 text-sm text-red-500 text-center">{error}</p>}
          {message && <p className="mt-2 text-sm text-green-500 text-center">{message}</p>}

          <div className="pt-4 flex flex-col items-center gap-4">
            <button
              type="submit"
              disabled={isLoading || otp.length !== 6 || !newPassword || !confirmPassword}
              className="w-full px-6 py-3 bg-court-600 rounded-lg hover:bg-court-500 text-white transition-colors flex justify-center items-center font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Reset Password'}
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
