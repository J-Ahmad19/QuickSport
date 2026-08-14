import { NavLink, useNavigate, Outlet } from 'react-router-dom';
import { LayoutDashboard, MapPin, Target, CalendarClock, User, LogOut, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Footer from './Footer';

export default function OwnerLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navItems = [
    { name: 'Dashboard', path: '/owner', icon: <LayoutDashboard className="w-5 h-5" /> },
    { name: 'Facilities', path: '/owner/facilities', icon: <MapPin className="w-5 h-5" /> },
    { name: 'Courts', path: '/owner/courts', icon: <Target className="w-5 h-5" /> },
    { name: 'Bookings', path: '/owner/bookings', icon: <CalendarClock className="w-5 h-5" /> },
    { name: 'Profile', path: '/owner/profile', icon: <User className="w-5 h-5" /> },
  ];

  return (
    <div className="h-screen flex flex-col bg-zinc-50 text-ink overflow-hidden">
      {/* Top Navbar for mobile or global branding */}
      <header className="bg-white border-b border-zinc-200 shrink-0 h-16 flex items-center justify-between px-4 sm:px-6 lg:px-8 shadow-sm relative z-50">
        <div className="flex items-center gap-2.5" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
          <span className="relative grid h-9 w-9 place-items-center rounded-xl bg-court-600 text-white shadow-float">
            <Zap className="h-5 w-5 fill-white" strokeWidth={2.5} />
            <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-white bg-energy-500" />
          </span>
          <span className="font-display text-xl font-bold tracking-tight hidden sm:block">
            Quick<span className="text-court-600">Court</span>
          </span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm font-medium hidden sm:block bg-zinc-100 px-3 py-1 rounded-full text-zinc-600">Owner Panel</span>
          <div className="w-8 h-8 rounded-full bg-court-100 flex items-center justify-center text-court-600 font-bold overflow-hidden border border-court-200">
            {user?.avatar_url ? (
              <img src={user.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              user?.full_name?.charAt(0).toUpperCase() || 'O'
            )}
          </div>
          <button onClick={handleLogout} className="md:hidden text-zinc-500 hover:text-red-500 p-2">
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden relative">
        {/* Sidebar */}
        <aside className="w-64 bg-white border-r border-zinc-200 hidden md:flex flex-col h-full shrink-0">
          <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
            {navItems.map((item) => (
              <NavLink
                key={item.name}
                to={item.path}
                end={item.path === '/owner'} // Exact match for dashboard
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${
                    isActive
                      ? 'bg-court-50 text-court-600'
                      : 'text-zinc-600 hover:bg-zinc-50 hover:text-ink'
                  }`
                }
              >
                {item.icon}
                {item.name}
              </NavLink>
            ))}
          </nav>
          <div className="p-4 border-t border-zinc-200 bg-white shrink-0">
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 px-4 py-3 w-full rounded-xl font-medium text-red-600 hover:bg-red-50 transition-colors"
            >
              <LogOut className="w-5 h-5" />
              Logout
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto flex flex-col bg-zinc-50 relative pb-16 md:pb-0">
          <div className="p-4 sm:p-6 lg:p-8 flex-1">
            <Outlet />
          </div>
          <div className="mt-auto shrink-0 border-t border-zinc-200">
             <Footer />
          </div>
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden bg-white border-t border-zinc-200 fixed bottom-0 w-full z-50 flex justify-around p-2 pb-safe shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
        {navItems.slice(0, 5).map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            end={item.path === '/owner'}
            className={({ isActive }) =>
              `flex flex-col items-center p-2 rounded-lg text-[10px] font-medium transition-colors ${
                isActive ? 'text-court-600' : 'text-zinc-500'
              }`
            }
          >
            {item.icon}
            <span className="mt-1">{item.name}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
