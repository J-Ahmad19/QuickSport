import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { Loader2, Upload } from 'lucide-react';

export default function Register() {
  const [role, setRole] = useState('USER');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  
  const [passwordError, setPasswordError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [generalError, setGeneralError] = useState('');
  const [isLoading, setIsLoading] = useState(false);


  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      if (user?.role === 'FACILITY_OWNER') navigate('/owner', { replace: true });
      else if (user?.role === 'ADMIN') navigate('/admin', { replace: true });
      else navigate('/', { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  // Validate Password: 8-20 chars, 1 uppercase, 1 number, 1 special character
  const validatePassword = (pass: string) => {
    const regex = /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,20}$/;
    return regex.test(pass);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 1024 * 1024) {
        setGeneralError('Oops! The image is too large. Please upload an image smaller than 1 MB.');
        return;
      }
      setGeneralError('');
      // Convert to base64 for simplicity in this demo
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');
    setEmailError('');
    setGeneralError('');

    if (!validatePassword(password)) {
      setPasswordError('Use 8-20 characters with at least one uppercase letter, one number, and one special symbol like @ or #');
      return;
    }

    if (password !== confirmPassword) {
      setPasswordError('Passwords do not match');
      return;
    }

    setIsLoading(true);

    try {
      await axios.post('/api/auth/register', { 
        email, 
        password, 
        full_name: fullName, 
        role,
        avatar_url: avatarUrl
      });
      
      // On successful registration, redirect to OTP verification page
      navigate(`/verify-otp?email=${encodeURIComponent(email)}`);
    } catch (err: any) {
      if (err.response && err.response.data && err.response.data.message) {
        if (err.response.data.message.toLowerCase().includes('email')) {
          setEmailError('If the email already exists, display an error below the input field'); // Mockup specifically asks to display an error below the input field if email exists.
        } else {
          setGeneralError(err.response.data.message);
        }
      } else {
        setGeneralError('Something went wrong. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#111111] text-white font-sans">
      {/* Left side Register Form */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-8 sm:p-12 overflow-y-auto">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center">
            <h1 className="text-2xl font-display font-semibold tracking-wide text-white mb-2">QUICKCOURT</h1>
            <h2 className="text-xl text-zinc-400 mt-4 mb-6 uppercase tracking-wider">SIGN UP</h2>
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
            
            {/* Profile Picture */}
            <div className="flex flex-col items-center justify-center">
              <label className="text-sm font-medium text-zinc-400 mb-2">Profile Picture</label>
              <div className="relative group cursor-pointer">
                <div className="w-20 h-20 rounded-full border-2 border-zinc-700 flex items-center justify-center overflow-hidden bg-zinc-900 group-hover:border-court-500 transition-colors">
                  {avatarUrl ? (
                    <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <Upload className="w-6 h-6 text-zinc-500 group-hover:text-court-500" />
                  )}
                </div>
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handleImageUpload} 
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
              </div>
            </div>

            {/* Role */}
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-2">Sign up as</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full px-4 py-3 bg-transparent border border-zinc-700 rounded-lg text-white focus:outline-none focus:border-court-500 transition-colors appearance-none"
              >
                <option value="USER" className="bg-[#111]">Player</option>
                <option value="FACILITY_OWNER" className="bg-[#111]">Facility Owner</option>
              </select>
            </div>

            {/* Full Name */}
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-2">Full Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-4 py-3 bg-transparent border border-zinc-700 rounded-lg text-white focus:outline-none focus:border-court-500 transition-colors"
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-2">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`w-full px-4 py-3 bg-transparent border ${emailError ? 'border-red-500' : 'border-zinc-700'} rounded-lg text-white focus:outline-none focus:border-court-500 transition-colors`}
              />
              {emailError && <p className="mt-2 text-xs text-red-500">{emailError}</p>}
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-2">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setPasswordError('');
                }}
                className={`w-full px-4 py-3 bg-transparent border ${passwordError ? 'border-red-500' : 'border-zinc-700'} rounded-lg text-white focus:outline-none focus:border-court-500 transition-colors`}
              />
              {passwordError && <p className="mt-2 text-xs text-red-500 max-w-[90%]">{passwordError}</p>}
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-2">Confirm Password</label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  setPasswordError('');
                }}
                className={`w-full px-4 py-3 bg-transparent border ${passwordError && confirmPassword !== password ? 'border-red-500' : 'border-zinc-700'} rounded-lg text-white focus:outline-none focus:border-court-500 transition-colors`}
              />
            </div>

            {generalError && <p className="text-sm text-red-500 text-center">{generalError}</p>}

            <div className="pt-4 flex flex-col items-center gap-4">
              <button
                type="submit"
                disabled={isLoading}
                className="w-32 px-6 py-2 border border-zinc-500 rounded hover:bg-zinc-800 hover:text-white transition-colors flex justify-center items-center font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Sign Up'}
              </button>
              
              <div className="text-sm text-zinc-400">
                Already have an account? <Link to="/login" className="text-court-400 hover:text-court-300">Log in</Link>
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* Right side Image (Hidden on Mobile) */}
      <div className="hidden md:flex md:w-1/2 relative bg-zinc-900 border-l border-zinc-800 items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-court-900/40 to-black/80 z-10"></div>
        <img 
          src="https://images.unsplash.com/photo-1579952363873-27f3bade9f55?q=80&w=1935&auto=format&fit=crop" 
          alt="Sports Field"
          className="absolute inset-0 w-full h-full object-cover opacity-60 mix-blend-overlay"
        />
        <div className="z-20 text-center text-zinc-500 font-display tracking-widest uppercase">
          IMAGE
        </div>
      </div>
    </div>
  );
}
