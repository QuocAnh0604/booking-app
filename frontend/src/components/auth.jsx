import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Input } from './ui';

export function LoginForm({ onSubmit }) {
  const [f, setF] = useState({ email: '', password: '' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <form className="auth card" onSubmit={(e) => { e.preventDefault(); onSubmit(f); }}>
      <h2>Đăng nhập</h2>
      <Input label="Email" type="email" required value={f.email} onChange={set('email')} />
      <Input label="Mật khẩu" type="password" required value={f.password} onChange={set('password')} />
      <div className="row sp" style={{ marginTop: 20 }}>
        <Button type="submit">Đăng nhập</Button>
        <Link to="/register" className="mute">Chưa có tài khoản?</Link>
      </div>
    </form>
  );
}

export function RegisterForm({ onSubmit }) {
  const [f, setF] = useState({ name: '', phone: '', email: '', password: '', confirm: '' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const mismatch = f.confirm && f.confirm !== f.password;
  return (
    <form className="auth card" onSubmit={(e) => { e.preventDefault(); if (!mismatch) onSubmit(f); }}>
      <h2>Tạo tài khoản</h2>
      <Input label="Họ và tên" required value={f.name} onChange={set('name')} />
      <Input label="Số điện thoại" type="tel" required value={f.phone} onChange={set('phone')} />
      <Input label="Email" type="email" required value={f.email} onChange={set('email')} />
      <Input label="Mật khẩu" type="password" required minLength={6} value={f.password} onChange={set('password')} />
      <Input label="Nhập lại mật khẩu" type="password" required value={f.confirm} onChange={set('confirm')} />
      {mismatch && <p style={{ color: 'var(--bad)' }}>Mật khẩu nhập lại chưa khớp.</p>}
      <div className="row sp" style={{ marginTop: 20 }}>
        <Button type="submit">Đăng ký</Button>
        <Link to="/login" className="mute">Đã có tài khoản?</Link>
      </div>
    </form>
  );
}

export function ProfileForm({ user, onSave }) {
  const [f, setF] = useState({ name: user?.name || '', phone: '', email: user?.email || '' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <form className="card" onSubmit={(e) => { e.preventDefault(); onSave(f); }}>
      <h3>Thông tin cá nhân</h3>
      <Input label="Họ và tên" value={f.name} onChange={set('name')} />
      <Input label="Số điện thoại" type="tel" value={f.phone} onChange={set('phone')} />
      <Input label="Email" type="email" value={f.email} onChange={set('email')} />
      <Button type="submit" style={{ marginTop: 16 }}>Lưu thay đổi</Button>
    </form>
  );
}

export function ChangePasswordForm({ onSubmit }) {
  const [f, setF] = useState({ current: '', next: '', confirm: '' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <form className="card" onSubmit={(e) => { e.preventDefault(); if (f.next === f.confirm) onSubmit(f); }}>
      <h3>Đổi mật khẩu</h3>
      <Input label="Mật khẩu hiện tại" type="password" value={f.current} onChange={set('current')} />
      <Input label="Mật khẩu mới" type="password" minLength={6} value={f.next} onChange={set('next')} />
      <Input label="Nhập lại mật khẩu mới" type="password" value={f.confirm} onChange={set('confirm')} />
      <Button type="submit" style={{ marginTop: 16 }}>Đổi mật khẩu</Button>
    </form>
  );
}
