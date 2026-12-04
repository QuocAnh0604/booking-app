import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import type { NavItem } from '../constants';
import { useAuth } from '../context/AuthContext';
import type { PublicUser } from '../types';
import { Button } from './ui';

export const Logo = ({ to = '/' }: { readonly to?: string }) => (
  <Link className="logo" to={to}>
    <i />
    Sân Nhà
  </Link>
);

export interface NavbarProps {
  readonly links?: readonly NavItem[];
}

export function Navbar({ links = [] }: NavbarProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const navLinks: readonly NavItem[] = user
    ? [{ to: '/home', label: 'Đặt sân' }, { to: '/my-bookings', label: 'Lịch sử booking' }, ...links]
    : links;

  return (
    <header className="nav">
      <Logo to={user ? '/home' : '/'} />
      <nav>
        {navLinks.map((link) => (
          <NavLink key={link.to} to={link.to}>
            {link.label}
          </NavLink>
        ))}
      </nav>
      <div className="row">
        {user ? (
          <>
            <Link className="btn ghost sm" to="/profile">
              {user.fullName || user.name || user.email}
            </Link>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                void logout();
                navigate('/');
              }}
            >
              Đăng xuất
            </Button>
          </>
        ) : (
          <>
            <Link className="btn ghost sm" to="/login">
              Đăng nhập
            </Link>
            <Link className="btn sm" to="/register">
              Đăng ký
            </Link>
          </>
        )}
      </div>
    </header>
  );
}

export interface SidebarProps {
  readonly items: readonly NavItem[];
}

export function Sidebar({ items }: SidebarProps) {
  return (
    <aside className="side" aria-label="Điều hướng quản lý">
      {items.map((item) => (
        <NavLink key={item.to} to={item.to} end={item.end}>
          {item.label}
        </NavLink>
      ))}
    </aside>
  );
}

export function ManagementSidebar({ items }: SidebarProps) {
  return (
    <div className="management-sidebar">
      <Sidebar items={items} />
    </div>
  );
}

const managementItems: readonly NavItem[] = [
  { to: '/admin', label: 'Báo cáo', end: true },
  { to: '/admin/bookings', label: 'Quản lý booking' },
  { to: '/admin/calendar', label: 'Lịch các sân' },
  { to: '/admin/venues', label: 'Quản lý khu vực sân' },
  { to: '/admin/courts', label: 'Quản lý sân' },
  { to: '/admin/providers', label: 'Nhà cung cấp' },
  { to: '/admin/categories', label: 'Môn thể thao' },
];

// eslint-disable-next-line react-refresh/only-export-components
export function canManage(user: PublicUser | null): boolean {
  return ['ADMIN', 'STAFF'].includes(user?.role?.toUpperCase() ?? '');
}

function getManagementItems(user: PublicUser | null): readonly NavItem[] {
  return user?.role?.toUpperCase() === 'ADMIN'
    ? [...managementItems, { to: '/admin/users', label: 'Người dùng' }]
    : managementItems;
}

export const PublicLayout = () => (
  <>
    <Navbar />
    <Outlet />
  </>
);

export function CustomerLayout() {
  const { user } = useAuth();
  const showSidebar = canManage(user);

  return (
    <>
      <Navbar />
      {showSidebar ? (
        <div className="app-shell">
          <ManagementSidebar items={getManagementItems(user)} />
          <main className="app-content">
            <Outlet />
          </main>
        </div>
      ) : (
        <Outlet />
      )}
    </>
  );
}

export function AdminLayout() {
  const { user } = useAuth();
  const items = getManagementItems(user);

  return (
    <>
      <Navbar />
      {canManage(user) && (
        <div className="admin">
          <ManagementSidebar items={items} />
          <main className="wrap" style={{ maxWidth: 'none', minWidth: 0 }}>
            <Outlet />
          </main>
        </div>
      )}
    </>
  );
}
