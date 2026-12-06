import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ROLE_LABELS } from '../constants';
import type { PublicUser } from '../types';
import { Button, Input } from './ui';

export interface LoginFormValues {
  readonly email: string;
  readonly password: string;
}

export interface LoginFormProps {
  readonly onSubmit: (values: LoginFormValues) => void | Promise<void>;
}

export function LoginForm({ onSubmit }: LoginFormProps) {
  const [form, setForm] = useState<LoginFormValues>({ email: '', password: '' });
  const set = (key: keyof LoginFormValues) => (e: ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [key]: e.target.value });

  return (
    <form
      className="auth card"
      onSubmit={(e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        void onSubmit(form);
      }}
    >
      <h2>Đăng nhập</h2>
      <Input label="Email" type="email" required value={form.email} onChange={set('email')} />
      <Input
        label="Mật khẩu"
        type="password"
        required
        value={form.password}
        onChange={set('password')}
      />
      <div className="row sp" style={{ marginTop: 20 }}>
        <Button type="submit">Đăng nhập</Button>
        <Link to="/register" className="mute">
          Chưa có tài khoản?
        </Link>
      </div>
    </form>
  );
}

export interface RegisterFormValues {
  readonly name: string;
  readonly phone: string;
  readonly email: string;
  readonly password: string;
  readonly confirm: string;
}

export interface RegisterFormProps {
  readonly onSubmit: (values: RegisterFormValues) => void | Promise<void>;
}

export function RegisterForm({ onSubmit }: RegisterFormProps) {
  const [form, setForm] = useState<RegisterFormValues>({
    name: '',
    phone: '',
    email: '',
    password: '',
    confirm: '',
  });
  const set = (key: keyof RegisterFormValues) => (e: ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [key]: e.target.value });
  const mismatch = Boolean(form.confirm && form.confirm !== form.password);

  return (
    <form
      className="auth card"
      onSubmit={(e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!mismatch) void onSubmit(form);
      }}
    >
      <h2>Tạo tài khoản</h2>
      <Input label="Họ và tên" required value={form.name} onChange={set('name')} />
      <Input label="Số điện thoại" type="tel" required value={form.phone} onChange={set('phone')} />
      <Input label="Email" type="email" required value={form.email} onChange={set('email')} />
      <Input
        label="Mật khẩu"
        type="password"
        required
        minLength={8}
        value={form.password}
        onChange={set('password')}
      />
      <Input
        label="Nhập lại mật khẩu"
        type="password"
        required
        value={form.confirm}
        onChange={set('confirm')}
      />
      {mismatch && <p style={{ color: 'var(--bad)' }}>Mật khẩu nhập lại chưa khớp.</p>}
      <div className="row sp" style={{ marginTop: 20 }}>
        <Button type="submit">Đăng ký</Button>
        <Link to="/login" className="mute">
          Đã có tài khoản?
        </Link>
      </div>
    </form>
  );
}

export interface ProfileFormValues {
  readonly name: string;
  readonly phone: string;
  readonly email: string;
}

export interface ProfileFormProps {
  readonly user: PublicUser | null;
  readonly onSave: (values: ProfileFormValues) => void | Promise<void>;
}

export function ProfileForm({ user, onSave }: ProfileFormProps) {
  const [form, setForm] = useState<ProfileFormValues>({
    name: user?.fullName || '',
    phone: user?.phone || '',
    email: user?.email || '',
  });
  const set = (key: keyof ProfileFormValues) => (e: ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [key]: e.target.value });

  return (
    <form
      className="card"
      onSubmit={(e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        void onSave(form);
      }}
    >
      <h3>Thông tin cá nhân</h3>
      {user && (
        <p className="mute">
          Vai trò: {ROLE_LABELS[user.role]} · Tham gia từ{' '}
          {new Date(user.createdAt).toLocaleDateString('vi-VN')}
        </p>
      )}
      <Input label="Họ và tên" value={form.name} onChange={set('name')} />
      <Input label="Số điện thoại" type="tel" value={form.phone} onChange={set('phone')} />
      <Input label="Email" type="email" value={form.email} onChange={set('email')} />
      <Button type="submit" style={{ marginTop: 16 }}>
        Lưu thay đổi
      </Button>
    </form>
  );
}

export interface ChangePasswordFormValues {
  readonly current: string;
  readonly next: string;
  readonly confirm: string;
}

export interface ChangePasswordFormProps {
  readonly onSubmit: (values: ChangePasswordFormValues) => void | Promise<void>;
}

export function ChangePasswordForm({ onSubmit }: ChangePasswordFormProps) {
  const [form, setForm] = useState<ChangePasswordFormValues>({
    current: '',
    next: '',
    confirm: '',
  });
  const set = (key: keyof ChangePasswordFormValues) => (e: ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [key]: e.target.value });

  return (
    <form
      className="card"
      onSubmit={(e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (form.next === form.confirm) void onSubmit(form);
      }}
    >
      <h3>Đổi mật khẩu</h3>
      <Input
        label="Mật khẩu hiện tại"
        type="password"
        value={form.current}
        onChange={set('current')}
      />
      <Input
        label="Mật khẩu mới"
        type="password"
        minLength={6}
        value={form.next}
        onChange={set('next')}
      />
      <Input
        label="Nhập lại mật khẩu mới"
        type="password"
        value={form.confirm}
        onChange={set('confirm')}
      />
      <Button type="submit" style={{ marginTop: 16 }}>
        Đổi mật khẩu
      </Button>
    </form>
  );
}
