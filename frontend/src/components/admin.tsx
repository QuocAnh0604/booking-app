import { useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ALL_ROLES, TIME_OPTIONS } from '../constants';
import type {
  Category,
  CourtView,
  Provider,
  PublicUser,
  Role,
  SelectOption,
  VenueView,
} from '../types';
import { uploadsApi } from '../api/uploads.api';
import { assetUrl, courtHiddenBy, getApiErrorMessage } from '../utils';
import { Button, Input, Select, Table, useToast, type TableColumn } from './ui';

interface FormField {
  readonly name: string;
  readonly label: string;
  readonly type?: string;
  readonly options?: readonly (string | SelectOption)[];
  readonly required?: boolean;
  /** Custom control for values a text input cannot edit (e.g. an image upload). */
  readonly render?: (value: unknown, onChange: (value: unknown) => void) => ReactNode;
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
        field.render ? (
          <div key={field.name}>
            <label>{field.label}</label>
            {field.render(form[field.name], (value) => setForm({ ...form, [field.name]: value }))}
          </div>
        ) : field.options ? (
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

export interface RowToggle<T> {
  readonly isActive: (row: T) => boolean;
  readonly onToggle: (row: T) => void;
}

function rowActions<T>(
  onEdit?: (row: T) => void,
  onDelete?: (row: T) => void,
  toggle?: RowToggle<T>,
): TableColumn<T> {
  return {
    key: 'act',
    title: '',
    render: (row) => (
      <div className="row">
        {toggle && (
          <Button size="sm" variant="ghost" onClick={() => toggle.onToggle(row)}>
            {toggle.isActive(row) ? 'Ẩn' : 'Hiện'}
          </Button>
        )}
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

/** "Đang hiện" / "Đang ẩn", plus why a shown item is still hidden from customers. */
const visibilityColumn = <T,>(
  isActive: (row: T) => boolean,
  hiddenBy?: (row: T) => string | null,
): TableColumn<T> => ({
  key: 'visibility',
  title: 'Hiển thị',
  render: (row) => {
    const parent = isActive(row) ? hiddenBy?.(row) : null;
    return (
      <span className={isActive(row) && !parent ? 'b-ok' : 'mute'}>
        {!isActive(row) ? 'Đang ẩn' : parent ? `Ẩn theo ${parent}` : 'Đang hiện'}
      </span>
    );
  },
});

// ---- Venue ----
export interface VenueTableProps {
  readonly rows: readonly VenueView[];
  readonly onEdit?: (venue: VenueView) => void;
  readonly onDelete?: (venue: VenueView) => void;
  readonly onToggle?: (venue: VenueView) => void;
}

const venueActive = (venue: VenueView) => venue.status === 'ACTIVE';

export const VenueTable = ({ rows, onEdit, onDelete, onToggle }: VenueTableProps) => (
  <Table<VenueView>
    rows={rows}
    columns={[
      { key: 'provider', title: 'Provider', render: (venue) => venue.provider?.name || 'Chưa gán' },
      { key: 'name', title: 'Tên sân ' },
      { key: 'area', title: 'Khu vực' },
      { key: 'sport', title: 'Môn' },
      {
        key: 'courts',
        title: 'số sân',
        render: (venue) => <Link to={`/admin/venues/${venue.id}/courts`}>{venue.courts} sân</Link>,
      },
      visibilityColumn(venueActive, (venue) =>
        venue.provider?.status === 'INACTIVE' ? 'nhà cung cấp' : null,
      ),
      rowActions(onEdit, onDelete, onToggle && { isActive: venueActive, onToggle }),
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
  readonly imageUrl?: string;
}

export interface VenueFormProps {
  readonly providers?: readonly Provider[];
  readonly initial?: VenueFormValues;
  readonly onSubmit: (values: VenueFormValues) => void | Promise<void>;
  readonly onCancel?: () => void;
  readonly submitting?: boolean;
}

export interface ImageUploadProps {
  readonly value: string | undefined;
  readonly onChange: (url: string) => void;
}

/** Picks a JPEG / PNG / WebP, uploads it at once and reports the stored path; shows a preview. */
export function ImageUpload({ value, onChange }: ImageUploadProps) {
  const toast = useToast();
  const [uploading, setUploading] = useState<boolean>(false);

  const pick = async (event: ChangeEvent<HTMLInputElement>): Promise<void> => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      onChange((await uploadsApi.image(file)).url);
    } catch (error: unknown) {
      toast(getApiErrorMessage(error, 'Không thể tải ảnh lên.'));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="image-upload">
      {value ? (
        <img className="image-preview" src={assetUrl(value)} alt="Ảnh khu vực sân" />
      ) : (
        <div className="vimg" />
      )}
      <div className="row">
        <label className="btn ghost sm">
          {uploading ? 'Đang tải…' : value ? 'Đổi ảnh' : 'Chọn ảnh'}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            hidden
            disabled={uploading}
            onChange={(event) => void pick(event)}
          />
        </label>
        {value && (
          <Button type="button" size="sm" variant="ghost" onClick={() => onChange('')}>
            Bỏ ảnh
          </Button>
        )}
      </div>
      <p className="mute" style={{ fontSize: 12 }}>JPEG, PNG hoặc WebP, tối đa 2 MB.</p>
    </div>
  );
}

export const VenueForm = ({ providers = [], ...props }: VenueFormProps) => (
  <SimpleForm<Record<string, unknown>>
    title="Venue"
    {...(props as unknown as Omit<SimpleFormProps<Record<string, unknown>>, 'title' | 'fields'>)}
    fields={[
      {
        name: 'providerId',
        label: 'Provider',
        options: providers.map((provider) => ({ value: provider.id, label: provider.name })),
        required: true,
      },
      { name: 'name', label: 'Tên venue' },
      { name: 'address', label: 'Địa chỉ' },
      { name: 'area', label: 'Khu vực' },
      { name: 'open', label: 'Giờ mở cửa', options: TIME_OPTIONS },
      { name: 'close', label: 'Giờ đóng cửa', options: TIME_OPTIONS },
      {
        name: 'imageUrl',
        label: 'Ảnh khu vực sân',
        render: (value, onChange) => (
          <ImageUpload value={value ? String(value) : undefined} onChange={onChange} />
        ),
      },
    ]}
  />
);

// ---- Court ----
export interface CourtTableProps {
  readonly rows: readonly CourtView[];
  readonly onEdit?: (court: CourtView) => void;
  readonly onDelete?: (court: CourtView) => void;
  readonly onToggle?: (court: CourtView) => void;
}

const courtActive = (court: CourtView) => court.active;

export const CourtTable = ({ rows, onEdit, onDelete, onToggle }: CourtTableProps) => (
  <Table<CourtView>
    rows={rows}
    columns={[
      { key: 'name', title: 'Tên sân' },
      { key: 'sport', title: 'Môn' },
      visibilityColumn(courtActive, courtHiddenBy),
      {
        key: 'sched',
        title: '',
        render: (court) => <Link to={`/admin/courts/${court.id}/schedule`}>Lịch và giá</Link>,
      },
      rowActions(onEdit, onDelete, onToggle && { isActive: courtActive, onToggle }),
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
  const initialWithCategory = {
    ...formInitial,
    categoryId: formInitial.categoryId ?? categories[0]?.id ?? '',
  };
  return (
    <SimpleForm<Record<string, unknown>>
      title="Sân"
      initial={initialWithCategory}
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
  readonly initial?: T;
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
    initial={{ open: '06:00', close: '22:00' }}
    {...(props as unknown as Omit<SimpleFormProps<Record<string, unknown>>, 'title' | 'fields'>)}
    fields={[
      { name: 'open', label: 'Mở cửa', options: TIME_OPTIONS },
      { name: 'close', label: 'Đóng cửa', options: TIME_OPTIONS },
    ]}
  />
);

// Empty first entry: no peak window.
const PEAK_TIME_OPTIONS = [{ value: '', label: 'Không có' }, ...TIME_OPTIONS];

export interface PriceFormValues {
  readonly normal: number | string;
  readonly peak: number | string;
  readonly peakStart: string;
  readonly peakEnd: string;
}

export const PriceForm = (props: SimpleActionFormProps<PriceFormValues>) => (
  <SimpleForm<Record<string, unknown>>
    title="Bảng giá"
    initial={{ normal: 0, peak: '', peakStart: '', peakEnd: '' }}
    {...(props as unknown as Omit<SimpleFormProps<Record<string, unknown>>, 'title' | 'fields'>)}
    fields={[
      { name: 'normal', label: 'Giá thường (đ/giờ)', type: 'number' },
      { name: 'peak', label: 'Giá cao điểm (đ/giờ, để trống nếu không có)', type: 'number' },
      { name: 'peakStart', label: 'Giờ cao điểm bắt đầu', options: PEAK_TIME_OPTIONS },
      { name: 'peakEnd', label: 'Giờ cao điểm kết thúc', options: PEAK_TIME_OPTIONS },
    ]}
  />
);

// ---- Provider / Category ----
export interface ProviderTableProps {
  readonly rows: readonly Provider[];
  readonly onEdit?: (provider: Provider) => void;
  readonly onDelete?: (provider: Provider) => void;
  readonly onToggle?: (provider: Provider) => void;
}

const providerActive = (provider: Provider) => provider.status !== 'INACTIVE';

export const ProviderTable = ({ rows, onEdit, onDelete, onToggle }: ProviderTableProps) => (
  <Table<Provider>
    rows={rows}
    columns={[
      { key: 'name', title: 'Tên' },
      { key: 'address', title: 'Địa chỉ' },
      { key: 'phoneNumber', title: 'SĐT' },
      visibilityColumn(providerActive),
      rowActions(onEdit, onDelete, onToggle && { isActive: providerActive, onToggle }),
    ]}
  />
);

export interface ProviderFormValues {
  readonly id?: string;
  readonly name?: string;
  readonly address?: string;
  readonly phoneNumber?: string | null;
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
  readonly onDelete?: (user: PublicUser) => void;
}

export const UserTable = ({ rows, onEdit, onDelete }: UserTableProps) => (
  <Table<PublicUser>
    rows={rows}
    columns={[
      { key: 'fullName', title: 'Tên' },
      { key: 'email', title: 'Email' },
      { key: 'phone', title: 'Số điện thoại' },
      { key: 'role', title: 'Vai trò' },
      rowActions(onEdit, onDelete),
    ]}
  />
);

export interface UserFormValues {
  readonly id: string;
  readonly fullName?: string;
  readonly email?: string;
  readonly phone?: string;
  readonly role?: Role;
}

export interface UserFormProps {
  readonly initial: PublicUser;
  readonly onSubmit: (values: UserFormValues) => void | Promise<void>;
  readonly onCancel?: () => void;
  readonly submitting?: boolean;
}

export const UserForm = (props: UserFormProps) => (
  <SimpleForm<Record<string, unknown>>
    title="Sửa người dùng"
    {...(props as unknown as Omit<SimpleFormProps<Record<string, unknown>>, 'title' | 'fields'>)}
    fields={[
      { name: 'fullName', label: 'Họ và tên', required: true },
      { name: 'email', label: 'Email', type: 'email', required: true },
      { name: 'phone', label: 'Số điện thoại', type: 'tel', required: true },
      { name: 'role', label: 'Vai trò', options: ALL_ROLES },
    ]}
  />
);
