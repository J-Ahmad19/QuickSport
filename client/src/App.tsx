import { Routes, Route } from 'react-router-dom'
import Home from './pages/user/Home'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import VerifyOTP from './pages/auth/VerifyOTP'
import Profile from './pages/user/Profile'
import SingleVenue from './pages/user/SingleVenue'
import CourtBooking from './pages/user/CourtBooking'
import ProtectedRoute from './components/ProtectedRoute'

export default function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/verify-otp" element={<VerifyOTP />} />

      {/* Protected Routes */}
      <Route element={<ProtectedRoute />}>
        <Route path="/profile" element={<Profile />} />
        <Route path="/venue/:id" element={<SingleVenue />} />
        <Route path="/book/:courtId" element={<CourtBooking />} />
      </Route>
    </Routes>
  )
}