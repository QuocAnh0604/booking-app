import type { ReactNode } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ProtectedRoute, RoleGuard } from './components/guards';
import { AdminLayout, CustomerLayout, PublicLayout } from './components/layout';
import { ROUTES } from './constants';
import ErrorDemoPage from './pages/ErrorDemoPage';
import LoadingPage from './pages/LoadingPage';
import NotFoundPage from './pages/NotFoundPage';
import StatesPage from './pages/StatesPage';
import AdminBookingDetailPage from './pages/admin/BookingDetailPage';
import BookingsPage from './pages/admin/BookingsPage';
import CalendarPage from './pages/admin/CalendarPage';
import CategoriesPage from './pages/admin/CategoriesPage';
import CourtsOverviewPage from './pages/admin/CourtsOverviewPage';
import CourtsPage from './pages/admin/CourtsPage';
import DashboardPage from './pages/admin/DashboardPage';
import ProvidersPage from './pages/admin/ProvidersPage';
import SchedulePage from './pages/admin/SchedulePage';
import UsersPage from './pages/admin/UsersPage';
import VenuesPage from './pages/admin/VenuesPage';
import BookingConfirmPage from './pages/customer/BookingConfirmPage';
import HomePage from './pages/customer/HomePage';
import MyBookingDetailPage from './pages/customer/MyBookingDetailPage';
import MyBookingsPage from './pages/customer/MyBookingsPage';
import ProfilePage from './pages/customer/ProfilePage';
import VenueDetailPage from './pages/customer/VenueDetailPage';
import LandingPage from './pages/public/LandingPage';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';

function PageTransition({ children }: { readonly children: ReactNode }) {
  const location = useLocation();

  return (
    <div key={location.pathname} className="page-transition">
      {children}
    </div>
  );
}

export default function App() {
  return (
    <PageTransition>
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
            <Route path={ROUTES.HOME} element={<HomePage />} />
            <Route path={ROUTES.VENUE_DETAIL} element={<VenueDetailPage />} />
            <Route path={ROUTES.BOOKING_NEW_CONFIRM} element={<BookingConfirmPage />} />
            <Route path={ROUTES.BOOKING_CONFIRM} element={<BookingConfirmPage />} />
            <Route path={ROUTES.MY_BOOKINGS} element={<MyBookingsPage />} />
            <Route path={ROUTES.MY_BOOKING_DETAIL} element={<MyBookingDetailPage />} />
            <Route path={ROUTES.PROFILE} element={<ProfilePage />} />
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
    </PageTransition>
  );
}
