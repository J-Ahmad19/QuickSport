import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';

export default function OwnerProfile() {
  const { user, token } = useAuth();
  
  const [formData, setFormData] = useState({
    fullName: user?.full_name || '',
    email: user?.email || '',
    avatarUrl: user?.avatar_url || ''
  });
  
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage('');
    setError('');

    try {
      await axios.put('/api/users/profile', {
        full_name: formData.fullName,
        avatar_url: formData.avatarUrl
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage('Profile updated successfully! Refresh to see changes globally.');
    } catch (err: any) {
      setError(err.response?.data?.message || 'An error occurred updating profile');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      return setError('New passwords do not match');
    }
    
    setIsLoading(true);
    setMessage('');
    setError('');

    try {
      await axios.put('/api/users/profile/password', {
        current_password: passwords.currentPassword,
        new_password: passwords.newPassword
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage('Password updated successfully!');
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err: any) {
      setError(err.response?.data?.message || 'An error occurred updating password');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <h1 className="text-3xl font-display font-black uppercase tracking-tight text-ink">Owner Profile</h1>
        <p className="text-zinc-500">Manage your personal account details.</p>
      </div>

      {message && <div className="p-4 bg-green-50 text-green-700 rounded-xl font-medium">{message}</div>}
      {error && <div className="p-4 bg-red-50 text-red-700 rounded-xl font-medium">{error}</div>}

      <div className="bg-white p-6 md:p-8 rounded-2xl border border-zinc-200 shadow-sm space-y-8">
        {/* Profile Info */}
        <section>
          <h2 className="text-xl font-bold mb-4 uppercase tracking-wider text-zinc-800">Public Info</h2>
          <form onSubmit={handleProfileUpdate} className="space-y-4">
            <div className="flex items-center gap-6 mb-6">
              <div className="w-20 h-20 rounded-full bg-energy-100 flex items-center justify-center text-energy-600 font-bold text-2xl overflow-hidden shrink-0">
                {formData.avatarUrl ? (
                  <img src={formData.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  formData.fullName.charAt(0).toUpperCase()
                )}
              </div>
              <div className="flex-1">
                <label className="block text-sm font-medium mb-1 text-zinc-700">Avatar URL</label>
                <input 
                  type="url" 
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-court-500" 
                  value={formData.avatarUrl} 
                  onChange={e => setFormData({...formData, avatarUrl: e.target.value})} 
                  placeholder="https://example.com/avatar.jpg"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1 text-zinc-700">Full Name</label>
                <input 
                  type="text" 
                  required 
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-court-500" 
                  value={formData.fullName} 
                  onChange={e => setFormData({...formData, fullName: e.target.value})} 
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 text-zinc-700">Email Address</label>
                <input 
                  type="email" 
                  disabled 
                  className="w-full px-3 py-2 border rounded-lg bg-zinc-50 text-zinc-500 cursor-not-allowed" 
                  value={formData.email} 
                />
                <p className="text-xs text-zinc-500 mt-1">Email cannot be changed.</p>
              </div>
            </div>

            <button type="submit" disabled={isLoading} className="mt-4 px-6 py-2 bg-court-600 text-white rounded-lg font-medium hover:bg-court-700 transition-colors">
              Save Profile Changes
            </button>
          </form>
        </section>

        <hr className="border-zinc-100" />

        {/* Security */}
        <section>
          <h2 className="text-xl font-bold mb-4 uppercase tracking-wider text-zinc-800">Security</h2>
          <form onSubmit={handlePasswordUpdate} className="space-y-4 max-w-md">
            <div>
              <label className="block text-sm font-medium mb-1 text-zinc-700">Current Password</label>
              <input 
                type="password" 
                required 
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-court-500" 
                value={passwords.currentPassword} 
                onChange={e => setPasswords({...passwords, currentPassword: e.target.value})} 
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-zinc-700">New Password</label>
              <input 
                type="password" 
                required 
                minLength={6}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-court-500" 
                value={passwords.newPassword} 
                onChange={e => setPasswords({...passwords, newPassword: e.target.value})} 
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-zinc-700">Confirm New Password</label>
              <input 
                type="password" 
                required 
                minLength={6}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-court-500" 
                value={passwords.confirmPassword} 
                onChange={e => setPasswords({...passwords, confirmPassword: e.target.value})} 
              />
            </div>

            <button type="submit" disabled={isLoading} className="mt-4 px-6 py-2 bg-zinc-800 text-white rounded-lg font-medium hover:bg-black transition-colors">
              Update Password
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
