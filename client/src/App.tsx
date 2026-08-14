import { Routes, Route } from 'react-router-dom'
import Home from './pages/user/Home'
import Venues from './pages/user/Venues'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import VerifyOTP from './pages/auth/VerifyOTP'
import ForgotPassword from './pages/auth/ForgotPassword'
import ResetPassword from './pages/auth/ResetPassword'
import Profile from './pages/user/Profile'
import SingleVenue from './pages/user/SingleVenue'
import CourtBooking from './pages/user/CourtBooking'
import ProtectedRoute from './components/ProtectedRoute'
import OwnerDashboard from './pages/owner/Dashboard'
import FacilityManagement from './pages/owner/FacilityManagement'
import CourtManagement from './pages/owner/CourtManagement'
import BookingOverview from './pages/owner/BookingOverview'
import OwnerProfile from './pages/owner/OwnerProfile'
import AdminDashboard from './pages/admin/Dashboard'
import Approvals from './pages/admin/Approvals'
import OwnerLayout from './components/OwnerLayout'

export default function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Home />} />
      <Route path="/venues" element={<Venues />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/verify-otp" element={<VerifyOTP />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* Protected Routes */}
      <Route element={<ProtectedRoute />}>
        <Route path="/profile" element={<Profile />} />
        <Route path="/venue/:id" element={<SingleVenue />} />
        <Route path="/book/venue/:venueId" element={<CourtBooking />} />
      </Route>


      {/* Owner Protected Routes */}
      <Route element={<ProtectedRoute allowedRoles={['FACILITY_OWNER']} />}>
        <Route element={<OwnerLayout />}>
          <Route path="/owner" element={<OwnerDashboard />} />
          <Route path="/owner/facilities" element={<FacilityManagement />} />
          <Route path="/owner/courts" element={<CourtManagement />} />
          <Route path="/owner/bookings" element={<BookingOverview />} />
          <Route path="/owner/profile" element={<OwnerProfile />} />
        </Route>
      </Route>

      {/* Admin Protected Routes */}
      <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/approvals" element={<Approvals />} />
      </Route>
    </Routes>
  )
}