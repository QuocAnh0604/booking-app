import { Navigate, Route, Routes } from 'react-router-dom';
import { AdminLayout, CustomerLayout, PublicLayout } from './components/layout';
import { ProtectedRoute, RoleGuard } from './components/guards';
import NotFoundPage from './pages/NotFoundPage';
import StatesPage from './pages/StatesPage';
import LoadingPage from './pages/LoadingPage';
import ErrorDemoPage from './pages/ErrorDemoPage';

import LandingPage from './pages/public/LandingPage';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';
import HomePage from './pages/customer/HomePage';
import VenueDetailPage from './pages/customer/VenueDetailPage';
import BookingConfirmPage from './pages/customer/BookingConfirmPage';
import MyBookingsPage from './pages/customer/MyBookingsPage';
import MyBookingDetailPage from './pages/customer/MyBookingDetailPage';
import ProfilePage from './pages/customer/ProfilePage';
import DashboardPage from './pages/admin/DashboardPage';
import BookingsPage from './pages/admin/BookingsPage';
import AdminBookingDetailPage from './pages/admin/BookingDetailPage';
import VenuesPage from './pages/admin/VenuesPage';
import CourtsPage from './pages/admin/CourtsPage';
import SchedulePage from './pages/admin/SchedulePage';
import ProvidersPage from './pages/admin/ProvidersPage';
import CategoriesPage from './pages/admin/CategoriesPage';
import UsersPage from './pages/admin/UsersPage';
import CalendarPage from './pages/admin/CalendarPage';
import CourtsOverviewPage from './pages/admin/CourtsOverviewPage';

export default function App() {
  return (
    <Routes>
      {/* Công khai */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/states" element={<StatesPage />} />
        <Route path="/loading" element={<LoadingPage />} />
        <Route path="/error-modal" element={<ErrorDemoPage />} />
      </Route>

      {/* Khách hàng */}
      <Route element={<ProtectedRoute />}>
        <Route element={<CustomerLayout />}>
          <Route path="/home" element={<HomePage />} />
          <Route path="/venues/:id" element={<VenueDetailPage />} />
          <Route path="/bookings/:id/confirm" element={<BookingConfirmPage />} />
          <Route path="/my-bookings" element={<MyBookingsPage />} />
          <Route path="/my-bookings/:id" element={<MyBookingDetailPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>

        {/* Staff / Admin */}
        <Route element={<RoleGuard roles={['STAFF', 'ADMIN']} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="bookings" element={<BookingsPage />} />
            <Route path="bookings/:id" element={<AdminBookingDetailPage />} />
            <Route path="venues" element={<VenuesPage />} />
            <Route path="courts" element={<CourtsOverviewPage />} />
            <Route path="venues/:id/courts" element={<CourtsPage />} />
            <Route path="courts/:id/schedule" element={<SchedulePage />} />
            <Route path="providers" element={<ProvidersPage />} />
            <Route path="categories" element={<CategoriesPage />} />
            <Route path="calendar" element={<CalendarPage />} />
            <Route element={<RoleGuard roles={['ADMIN']} />}>
              <Route path="users" element={<UsersPage />} />
            </Route>
          </Route>
        </Route>
      </Route>

      <Route path="/index" element={<Navigate to="/" replace />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
