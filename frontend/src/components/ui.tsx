import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
} from 'react';
import type { SelectOption } from '../types';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  readonly variant?: '' | 'ghost' | 'bad';
  readonly size?: '' | 'sm';
}

export const Button = ({ variant = '', size = '', ...props }: ButtonProps) => (
  <button className={`btn ${variant} ${size}`} {...props} />
);

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  readonly label?: string;
}

export const Input = ({ label, ...props }: InputProps) => (
  <>
    {label && <label>{label}</label>}
    <input {...props} />
  </>
);

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  readonly label?: string;
  readonly options?: readonly (string | SelectOption)[];
}

export const Select = ({ label, options = [], ...props }: SelectProps) => (
  <>
    {label && <label>{label}</label>}
    <select {...props}>
      {options.map((option) => {
        const value = typeof option === 'string' ? option : option.value;
        const text = typeof option === 'string' ? option : option.label;
        return (
          <option key={value} value={value}>
            {text}
          </option>
        );
      })}
    </select>
  </>
);

export interface ModalProps {
  readonly open: boolean;
  readonly title: string;
  readonly onClose?: () => void;
  readonly children?: ReactNode;
}

export function Modal({ open, title, onClose, children }: ModalProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', onKeyDown);
    ref.current?.focus();
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="modal-bg" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        tabIndex={-1}
        ref={ref}
        onClick={(e) => e.stopPropagation()}
      >
        <h3 style={{ marginBottom: 12 }}>{title}</h3>
        {children}
      </div>
    </div>
  );
}

export interface ConfirmDialogProps {
  readonly open: boolean;
  readonly title: string;
  readonly message: string;
  readonly confirmText?: string;
  readonly danger?: boolean;
  readonly onConfirm: () => void;
  readonly onClose: () => void;
}

export const ConfirmDialog = ({
  open,
  title,
  message,
  confirmText = 'Xác nhận',
  danger,
  onConfirm,
  onClose,
}: ConfirmDialogProps) => (
  <Modal open={open} title={title} onClose={onClose}>
    <p className="mute">{message}</p>
    <div className="row" style={{ marginTop: 16 }}>
      <Button variant={danger ? 'bad' : ''} onClick={onConfirm}>
        {confirmText}
      </Button>
      <Button variant="ghost" onClick={onClose}>
        Đóng
      </Button>
    </div>
  </Modal>
);

export interface TableColumn<T> {
  readonly key: string;
  readonly title: string;
  readonly render?: (row: T) => ReactNode;
}

export interface TableProps<T> {
  readonly columns: readonly TableColumn<T>[];
  readonly rows: readonly T[];
  readonly empty?: string;
  /** Rows per page; the pager shows only when there is more than one page. */
  readonly pageSize?: number;
}

export function Table<T extends object>({
  columns,
  rows,
  empty = 'Chưa có dữ liệu.',
  pageSize = 10,
}: TableProps<T>) {
  const [page, setPage] = useState<number>(1);
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  // A filter or delete can shrink the list below the current page.
  const current = Math.min(page, pages);
  const visibleRows = rows.slice((current - 1) * pageSize, current * pageSize);

  if (rows.length === 0) {
    return <EmptyState text={empty} />;
  }

  return (
    <>
      <div className="card tw">
        <table>
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column.key}>{column.title}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((row, index) => {
              const rowRecord = row as Record<string, unknown>;
              const rowKey =
                typeof rowRecord.id === 'string' || typeof rowRecord.id === 'number'
                  ? rowRecord.id
                  : index;
              return (
                <tr key={rowKey}>
                  {columns.map((column) => {
                    const rawValue = rowRecord[column.key];
                    const cellContent: ReactNode = column.render
                      ? column.render(row)
                      : typeof rawValue === 'string' || typeof rawValue === 'number'
                        ? rawValue
                        : null;
                    return <td key={column.key}>{cellContent}</td>;
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {pages > 1 && <Pagination page={current} pages={pages} onChange={setPage} />}
    </>
  );
}

export interface PaginationProps {
  readonly page: number;
  readonly pages: number;
  readonly onChange: (page: number) => void;
}

export const Pagination = ({ page, pages, onChange }: PaginationProps) => (
  <div className="pager">
    <Button variant="ghost" size="sm" disabled={page <= 1} onClick={() => onChange(page - 1)}>
      Trước
    </Button>
    <span className="mute" style={{ alignSelf: 'center' }}>
      Trang {page}/{pages}
    </span>
    <Button variant="ghost" size="sm" disabled={page >= pages} onClick={() => onChange(page + 1)}>
      Sau
    </Button>
  </div>
);

interface ToastItem {
  readonly id: number;
  readonly text: string;
}

type ToastFn = (text: string) => void;

const ToastCtx = createContext<ToastFn>(() => {});
// eslint-disable-next-line react-refresh/only-export-components
export const useToast = (): ToastFn => useContext(ToastCtx);

export function ToastProvider({ children }: { readonly children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const toast = useCallback((text: string) => {
    const id = Date.now() + Math.random();
    setItems((current) => [...current, { id, text }]);
    setTimeout(() => setItems((current) => current.filter((item) => item.id !== id)), 3000);
  }, []);

  return (
    <ToastCtx.Provider value={toast}>
      {children}
      <div className="toasts" aria-live="polite">
        {items.map((item) => (
          <div className="toast" key={item.id}>
            {item.text}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

export const Loading = () => <div className="state">Đang tải…</div>;

export interface EmptyStateProps {
  readonly text?: string;
  readonly action?: ReactNode;
}

export const EmptyState = ({ text = 'Chưa có dữ liệu.', action }: EmptyStateProps) => (
  <div className="state">
    <p>{text}</p>
    {action}
  </div>
);

export interface ErrorStateProps {
  readonly text?: string;
  readonly onRetry?: () => void;
}

export const ErrorState = ({
  text = 'Có lỗi xảy ra. Vui lòng thử lại.',
  onRetry,
}: ErrorStateProps) => (
  <div className="state">
    <p>{text}</p>
    {onRetry && (
      <Button variant="ghost" onClick={onRetry}>
        Thử lại
      </Button>
    )}
  </div>
);
