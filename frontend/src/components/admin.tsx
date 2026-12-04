import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ALL_ROLES } from '../constants';
import type {
  Category,
  CourtView,
  Provider,
  PublicUser,
  Role,
  SelectOption,
  VenueView,
} from '../types';
import { Button, Input, Select, Table, type TableColumn } from './ui';

interface FormField {
  readonly name: string;
  readonly label: string;
  readonly type?: string;
  readonly options?: readonly (string | SelectOption)[];
  readonly required?: boolean;
}

interface SimpleFormProps<T extends Record<string, unknown>> {
  readonly title: string;
  readonly fields: readonly FormField[];
  readonly initial?: T;
  readonly onSubmit: (values: T) => void | Promise<void>;
  readonly onCancel?: () => void;
  readonly submitting?: boolean;
}

// Form dùng chung cho các trang CRUD: fields = [{ name, label, type?, options? }]
function SimpleForm<T extends Record<string, unknown>>({
  title,
  fields,
  initial = {} as T,
  onSubmit,
  onCancel,
  submitting = false,
}: SimpleFormProps<T>) {
  const [form, setForm] = useState<T>(initial);
  return (
    <form
      className="card"
      style={{ maxWidth: 480, marginTop: 16 }}
      onSubmit={(e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!submitting) void onSubmit(form);
      }}
    >
      <h3>{title}</h3>
      {fields.map((field) =>
        field.options ? (
          <Select
            key={field.name}
            label={field.label}
            options={field.options}
            required={field.required}
            value={String(form[field.name] ?? '')}
            onChange={(e) => setForm({ ...form, [field.name]: e.target.value })}
          />
        ) : (
          <Input
            key={field.name}
            label={field.label}
            type={field.type || 'text'}
            required={field.required}
            value={String(form[field.name] ?? '')}
            onChange={(e) => setForm({ ...form, [field.name]: e.target.value })}
          />
        ),
      )}
      <div className="row" style={{ marginTop: 16 }}>
        <Button type="submit" disabled={submitting}>
          {submitting ? 'Đang lưu…' : 'Lưu'}
        </Button>
        {onCancel && (
          <Button type="button" variant="ghost" onClick={onCancel}>
            Đóng
          </Button>
        )}
      </div>
    </form>
  );
}

function rowActions<T>(
  onEdit?: (row: T) => void,
  onDelete?: (row: T) => void,
): TableColumn<T> {
  return {
    key: 'act',
    title: '',
    render: (row) => (
      <div className="row">
        {onEdit && (
          <Button size="sm" variant="ghost" onClick={() => onEdit(row)}>
            Sửa
          </Button>
        )}
        {onDelete && (
          <Button size="sm" variant="bad" onClick={() => onDelete(row)}>
            Xoá
          </Button>
        )}
      </div>
    ),
  };
}

// ---- Venue ----
export interface VenueTableProps {
  readonly rows: readonly VenueView[];
  readonly onEdit?: (venue: VenueView) => void;
  readonly onDelete?: (venue: VenueView) => void;
}

export const VenueTable = ({ rows, onEdit, onDelete }: VenueTableProps) => (
  <Table<VenueView>
    rows={rows}
    columns={[
      { key: 'name', title: 'Tên sân ' },
      { key: 'area', title: 'Khu vực' },
      { key: 'sport', title: 'Môn' },
      {
        key: 'courts',
        title: 'số sân',
        render: (venue) => <Link to={`/admin/venues/${venue.id}/courts`}>{venue.courts} sân</Link>,
      },
      rowActions(onEdit, onDelete),
    ]}
  />
);

export interface VenueFormValues {
  readonly id?: string;
  readonly providerId?: string;
  readonly name?: string;
  readonly address?: string;
  readonly area?: string;
  readonly open?: string;
  readonly close?: string;
  readonly sport?: string;
}

export interface VenueFormProps {
  readonly initial?: VenueFormValues;
  readonly onSubmit: (values: VenueFormValues) => void | Promise<void>;
  readonly onCancel?: () => void;
  readonly submitting?: boolean;
}

export const VenueForm = (props: VenueFormProps) => (
  <SimpleForm<Record<string, unknown>>
    title="Venue"
    {...(props as unknown as Omit<SimpleFormProps<Record<string, unknown>>, 'title' | 'fields'>)}
    fields={[
      { name: 'name', label: 'Tên venue' },
      { name: 'address', label: 'Địa chỉ' },
      { name: 'area', label: 'Khu vực' },
      { name: 'open', label: 'Giờ mở cửa' },
      { name: 'close', label: 'Giờ đóng cửa' },
      { name: 'sport', label: 'Môn thể thao' },
    ]}
  />
);

// ---- Court ----
export interface CourtTableProps {
  readonly rows: readonly CourtView[];
  readonly onEdit?: (court: CourtView) => void;
  readonly onDelete?: (court: CourtView) => void;
}

export const CourtTable = ({ rows, onEdit, onDelete }: CourtTableProps) => (
  <Table<CourtView>
    rows={rows}
    columns={[
      { key: 'name', title: 'Tên sân' },
      { key: 'sport', title: 'Môn' },
      {
        key: 'active',
        title: 'Trạng thái',
        render: (court) => (court.active ? 'Đang hoạt động' : 'Tạm ngưng'),
      },
      {
        key: 'sched',
        title: '',
        render: (court) => <Link to={`/admin/courts/${court.id}/schedule`}>Lịch và giá</Link>,
      },
      rowActions(onEdit, onDelete),
    ]}
  />
);

export interface CourtFormValues {
  readonly id?: string;
  readonly name?: string;
  readonly categoryId?: string;
  readonly sport?: string;
}

export interface CourtFormProps {
  readonly categories?: readonly Category[];
  readonly initial?: CourtFormValues;
  readonly onSubmit: (values: CourtFormValues) => void | Promise<void>;
  readonly onCancel?: () => void;
  readonly submitting?: boolean;
}

export const CourtForm = ({
  categories = [],
  initial = {},
  onSubmit,
  onCancel,
  submitting,
}: CourtFormProps) => {
  const { sport, ...formInitial } = initial;
  void sport;
  return (
    <SimpleForm<Record<string, unknown>>
      title="Sân"
      initial={formInitial}
      onSubmit={onSubmit as (values: Record<string, unknown>) => void | Promise<void>}
      onCancel={onCancel}
      submitting={submitting}
      fields={[
        { name: 'name', label: 'Tên sân' },
        {
          name: 'categoryId',
          label: 'Môn thể thao',
          options: categories.map((category) => ({ value: category.id, label: category.name })),
          required: true,
        },
      ]}
    />
  );
};

// ---- Lịch và giá ----
export interface SimpleActionFormProps<T> {
  readonly onSubmit: (values: T) => void | Promise<void>;
  readonly onCancel?: () => void;
  readonly submitting?: boolean;
}

export interface OpeningHoursFormValues {
  readonly open: string;
  readonly close: string;
}

export const OpeningHoursForm = (props: SimpleActionFormProps<OpeningHoursFormValues>) => (
  <SimpleForm<Record<string, unknown>>
    title="Giờ mở cửa"
    {...(props as unknown as Omit<SimpleFormProps<Record<string, unknown>>, 'title' | 'fields'>)}
    initial={{ open: '06:00', close: '22:00' }}
    fields={[
      { name: 'open', label: 'Mở cửa', type: 'time' },
      { name: 'close', label: 'Đóng cửa', type: 'time' },
    ]}
  />
);

export interface PriceFormValues {
  readonly normal: number | string;
  readonly peak: number | string;
}

export const PriceForm = (props: SimpleActionFormProps<PriceFormValues>) => (
  <SimpleForm<Record<string, unknown>>
    title="Bảng giá"
    {...(props as unknown as Omit<SimpleFormProps<Record<string, unknown>>, 'title' | 'fields'>)}
    initial={{ normal: 80000, peak: 120000 }}
    fields={[
      { name: 'normal', label: 'Giá thường (đ/giờ)', type: 'number' },
      { name: 'peak', label: 'Giá cao điểm (đ/giờ)', type: 'number' },
    ]}
  />
);

export interface BlockSlotFormValues {
  readonly date?: string;
  readonly from?: number | string;
  readonly to?: number | string;
  readonly reason?: string;
}

export const BlockSlotForm = (props: SimpleActionFormProps<BlockSlotFormValues>) => (
  <SimpleForm<Record<string, unknown>>
    title="Chặn khung giờ"
    {...(props as unknown as Omit<SimpleFormProps<Record<string, unknown>>, 'title' | 'fields'>)}
    fields={[
      { name: 'date', label: 'Ngày', type: 'date' },
      { name: 'from', label: 'Từ giờ', type: 'number' },
      { name: 'to', label: 'Đến giờ', type: 'number' },
      { name: 'reason', label: 'Lý do' },
    ]}
  />
);

// ---- Provider / Category ----
export interface ProviderTableProps {
  readonly rows: readonly Provider[];
  readonly onEdit?: (provider: Provider) => void;
  readonly onDelete?: (provider: Provider) => void;
}

export const ProviderTable = ({ rows, onEdit, onDelete }: ProviderTableProps) => (
  <Table<Provider>
    rows={rows}
    columns={[
      { key: 'name', title: 'Tên' },
      { key: 'address', title: 'Địa chỉ' },
      { key: 'phoneNumber', title: 'SĐT' },
      rowActions(onEdit, onDelete),
    ]}
  />
);

export interface ProviderFormValues {
  readonly id?: string;
  readonly name?: string;
  readonly address?: string;
  readonly phoneNumber?: string | null;
  readonly description?: string | null;
}

export interface ProviderFormProps {
  readonly initial?: ProviderFormValues;
  readonly onSubmit: (values: ProviderFormValues) => void | Promise<void>;
  readonly onCancel?: () => void;
  readonly submitting?: boolean;
}

export const ProviderForm = (props: ProviderFormProps) => (
  <SimpleForm<Record<string, unknown>>
    title="Provider"
    {...(props as unknown as Omit<SimpleFormProps<Record<string, unknown>>, 'title' | 'fields'>)}
    fields={[
      { name: 'name', label: 'Tên', required: true },
      { name: 'address', label: 'Địa chỉ', required: true },
      { name: 'phoneNumber', label: 'SĐT', type: 'tel' },
      { name: 'description', label: 'Mô tả' },
    ]}
  />
);

export interface CategoryTableProps {
  readonly rows: readonly Category[];
  readonly onEdit?: (category: Category) => void;
  readonly onDelete?: (category: Category) => void;
}

export const CategoryTable = ({ rows, onEdit, onDelete }: CategoryTableProps) => (
  <Table<Category>
    rows={rows}
    columns={[{ key: 'name', title: 'Môn thể thao' }, rowActions(onEdit, onDelete)]}
  />
);

export interface CategoryFormValues {
  readonly id?: string;
  readonly name?: string;
  readonly slug?: string;
  readonly description?: string | null;
}

export interface CategoryFormProps {
  readonly initial?: CategoryFormValues;
  readonly onSubmit: (values: CategoryFormValues) => void | Promise<void>;
  readonly onCancel?: () => void;
  readonly submitting?: boolean;
}

export const CategoryForm = (props: CategoryFormProps) => (
  <SimpleForm<Record<string, unknown>>
    title="Môn thể thao"
    {...(props as unknown as Omit<SimpleFormProps<Record<string, unknown>>, 'title' | 'fields'>)}
    fields={[{ name: 'name', label: 'Tên môn' }]}
  />
);

// ---- User ----
export interface UserTableProps {
  readonly rows: readonly PublicUser[];
  readonly onEdit?: (user: PublicUser) => void;
}

export const UserTable = ({ rows, onEdit }: UserTableProps) => (
  <Table<PublicUser>
    rows={rows}
    columns={[
      { key: 'fullname', title: 'Tên' },
      { key: 'email', title: 'Email' },
      { key: 'phone', title: 'Số điện thoại' },
      { key: 'role', title: 'Vai trò' },
      rowActions(onEdit),
    ]}
  />
);

export interface RoleScopeFormValues {
  readonly id: string;
  readonly role?: Role;
  readonly scope?: string;
}

export interface RoleScopeFormProps {
  readonly initial: PublicUser;
  readonly onSubmit: (values: RoleScopeFormValues) => void | Promise<void>;
  readonly onCancel?: () => void;
  readonly submitting?: boolean;
}

export const RoleScopeForm = (props: RoleScopeFormProps) => (
  <SimpleForm<Record<string, unknown>>
    title="Vai trò và phạm vi"
    {...(props as unknown as Omit<SimpleFormProps<Record<string, unknown>>, 'title' | 'fields'>)}
    fields={[
      { name: 'role', label: 'Vai trò', options: ALL_ROLES },
      { name: 'scope', label: 'Phạm vi (venue được quản lý)' },
    ]}
  />
);
