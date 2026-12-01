import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from './ui';

export const Logo = ({ to = '/' }) => <Link className="logo" to={to}><i />Sân Nhà</Link>;

export function Navbar({ links = [] }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <header className="nav">
      <Logo to={user ? '/home' : '/'} />
      <nav>{links.map((l) => <NavLink key={l.to} to={l.to}>{l.label}</NavLink>)}</nav>
      <div className="row">
        {user ? (
          <>
            <Link className="btn ghost sm" to="/profile">{user.name}</Link>
            <Button size="sm" variant="ghost" onClick={() => { logout(); navigate('/'); }}>Đăng xuất</Button>
          </>
        ) : (
          <>
            <Link className="btn ghost sm" to="/login">Đăng nhập</Link>
            <Link className="btn sm" to="/register">Đăng ký</Link>
          </>
        )}
      </div>
    </header>
  );
}

export function Sidebar({ items }) {
  return (
    <aside className="side">
      {items.map((i) => <NavLink key={i.to} to={i.to} end={i.end}>{i.label}</NavLink>)}
    </aside>
  );
}

export const PublicLayout = () => (<><Navbar links={[{ to: '/home', label: 'Tìm sân' }]} /><Outlet /></>);

export const CustomerLayout = () => (
  <>
    <Navbar links={[{ to: '/home', label: 'Tìm sân' }, { to: '/my-bookings', label: 'Lịch của tôi' }]} />
    <Outlet />
  </>
);

export function AdminLayout() {
  const { user } = useAuth();
  const items = [
    { to: '/admin', label: 'Báo cáo', end: true },
    { to: '/admin/bookings', label: 'Quản lý booking' },
    { to: '/admin/calendar', label: 'Lịch dạng lưới' },
    { to: '/admin/venues', label: 'Quản lý venue' },
    { to: '/admin/courts', label: 'Quản lý sân' },
    { to: '/admin/providers', label: 'Nhà cung cấp' },
    { to: '/admin/categories', label: 'Môn thể thao' },
    ...(user?.role === 'ADMIN' ? [{ to: '/admin/users', label: 'Người dùng' }] : []),
  ];
  return (
    <>
      <Navbar />
      <div className="admin"><Sidebar items={items} /><main className="wrap" style={{ maxWidth: 'none', minWidth: 0 }}><Outlet /></main></div>
    </>
  );
}
