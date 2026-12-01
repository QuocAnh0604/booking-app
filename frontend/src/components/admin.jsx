import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Input, Select, Table } from './ui';

// Form dùng chung cho các trang CRUD: fields = [{ name, label, type?, options? }]
function SimpleForm({ title, fields, initial = {}, onSubmit, onCancel }) {
  const [f, setF] = useState(initial);
  return (
    <form className="card" style={{ maxWidth: 480, marginTop: 16 }} onSubmit={(e) => { e.preventDefault(); onSubmit(f); }}>
      <h3>{title}</h3>
      {fields.map((x) => x.options
        ? <Select key={x.name} label={x.label} options={x.options} value={f[x.name] ?? ''} onChange={(e) => setF({ ...f, [x.name]: e.target.value })} />
        : <Input key={x.name} label={x.label} type={x.type || 'text'} value={f[x.name] ?? ''} onChange={(e) => setF({ ...f, [x.name]: e.target.value })} />)}
      <div className="row" style={{ marginTop: 16 }}>
        <Button type="submit">Lưu</Button>
        {onCancel && <Button type="button" variant="ghost" onClick={onCancel}>Đóng</Button>}
      </div>
    </form>
  );
}

const rowActions = (onEdit, onDelete) => ({
  key: 'act', title: '',
  render: (r) => (<div className="row">
    {onEdit && <Button size="sm" variant="ghost" onClick={() => onEdit(r)}>Sửa</Button>}
    {onDelete && <Button size="sm" variant="bad" onClick={() => onDelete(r)}>Xoá</Button>}
  </div>),
});

// ---- Venue ----
export const VenueTable = ({ rows, onEdit, onDelete }) => (
  <Table rows={rows} columns={[
    { key: 'name', title: 'Tên venue' }, { key: 'area', title: 'Khu vực' }, { key: 'sport', title: 'Môn' },
    { key: 'courts', title: 'Sân', render: (v) => <Link to={`/admin/venues/${v.id}/courts`}>{v.courts} sân</Link> },
    rowActions(onEdit, onDelete),
  ]} />
);
export const VenueForm = (p) => (
  <SimpleForm title="Venue" {...p} fields={[
    { name: 'name', label: 'Tên venue' }, { name: 'address', label: 'Địa chỉ' }, { name: 'area', label: 'Khu vực' },
    { name: 'open', label: 'Giờ mở cửa' },
  ]} />
);

// ---- Court ----
export const CourtTable = ({ rows, onEdit, onDelete }) => (
  <Table rows={rows} columns={[
    { key: 'name', title: 'Tên sân' }, { key: 'sport', title: 'Môn' },
    { key: 'active', title: 'Trạng thái', render: (c) => (c.active ? 'Đang hoạt động' : 'Tạm ngưng') },
    { key: 'sched', title: '', render: (c) => <Link to={`/admin/courts/${c.id}/schedule`}>Lịch và giá</Link> },
    rowActions(onEdit, onDelete),
  ]} />
);
export const CourtForm = (p) => (
  <SimpleForm title="Sân" {...p} fields={[
    { name: 'name', label: 'Tên sân' },
    { name: 'sport', label: 'Môn thể thao', options: ['Cầu lông', 'Pickleball', 'Bóng đá mini', 'Tennis'] },
  ]} />
);

// ---- Lịch và giá ----
export const OpeningHoursForm = (p) => (
  <SimpleForm title="Giờ mở cửa" {...p} initial={{ open: '06:00', close: '22:00' }} fields={[
    { name: 'open', label: 'Mở cửa', type: 'time' }, { name: 'close', label: 'Đóng cửa', type: 'time' },
  ]} />
);
export const PriceForm = (p) => (
  <SimpleForm title="Bảng giá" {...p} initial={{ normal: 80000, peak: 120000 }} fields={[
    { name: 'normal', label: 'Giá thường (đ/giờ)', type: 'number' }, { name: 'peak', label: 'Giá cao điểm (đ/giờ)', type: 'number' },
  ]} />
);
export const BlockSlotForm = (p) => (
  <SimpleForm title="Chặn khung giờ" {...p} fields={[
    { name: 'date', label: 'Ngày', type: 'date' }, { name: 'from', label: 'Từ giờ', type: 'number' },
    { name: 'to', label: 'Đến giờ', type: 'number' }, { name: 'reason', label: 'Lý do' },
  ]} />
);

// ---- Provider / Category ----
export const ProviderTable = ({ rows, onEdit, onDelete }) => (
  <Table rows={rows} columns={[{ key: 'name', title: 'Tên' }, { key: 'phone', title: 'SĐT' }, { key: 'email', title: 'Email' }, rowActions(onEdit, onDelete)]} />
);
export const ProviderForm = (p) => (
  <SimpleForm title="Provider" {...p} fields={[{ name: 'name', label: 'Tên' }, { name: 'phone', label: 'SĐT' }, { name: 'email', label: 'Email', type: 'email' }]} />
);
export const CategoryTable = ({ rows, onEdit, onDelete }) => (
  <Table rows={rows} columns={[{ key: 'name', title: 'Môn thể thao' }, rowActions(onEdit, onDelete)]} />
);
export const CategoryForm = (p) => <SimpleForm title="Môn thể thao" {...p} fields={[{ name: 'name', label: 'Tên môn' }]} />;

// ---- User ----
export const UserTable = ({ rows, onEdit }) => (
  <Table rows={rows} columns={[
    { key: 'name', title: 'Tên' }, { key: 'email', title: 'Email' }, { key: 'role', title: 'Vai trò' },
    { key: 'scope', title: 'Phạm vi' }, rowActions(onEdit),
  ]} />
);
export const RoleScopeForm = (p) => (
  <SimpleForm title="Vai trò và phạm vi" {...p} fields={[
    { name: 'role', label: 'Vai trò', options: ['CUSTOMER', 'STAFF', 'ADMIN'] },
    { name: 'scope', label: 'Phạm vi (venue được quản lý)' },
  ]} />
);
