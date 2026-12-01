import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

export const Button = ({ variant = '', size = '', ...p }) => <button className={`btn ${variant} ${size}`} {...p} />;

export const Input = ({ label, ...p }) => (<><label>{label}</label><input {...p} /></>);

export const Select = ({ label, options = [], ...p }) => (
  <>
    {label && <label>{label}</label>}
    <select {...p}>{options.map((o) => <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>)}</select>
  </>
);

export function Modal({ open, title, onClose, children }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => { if (event.key === 'Escape') onClose?.(); };
    document.addEventListener('keydown', onKeyDown);
    ref.current?.focus();
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" tabIndex="-1" ref={ref} onClick={(e) => e.stopPropagation()}>
        <h3 style={{ marginBottom: 12 }}>{title}</h3>
        {children}
      </div>
    </div>
  );
}

export const ConfirmDialog = ({ open, title, message, confirmText = 'Xác nhận', danger, onConfirm, onClose }) => (
  <Modal open={open} title={title} onClose={onClose}>
    <p className="mute">{message}</p>
    <div className="row" style={{ marginTop: 16 }}>
      <Button variant={danger ? 'bad' : ''} onClick={onConfirm}>{confirmText}</Button>
      <Button variant="ghost" onClick={onClose}>Đóng</Button>
    </div>
  </Modal>
);

// columns: [{ key, title, render?(row) }]
export const Table = ({ columns, rows, empty = 'Chưa có dữ liệu.' }) =>
  rows.length === 0 ? <EmptyState text={empty} /> : (
    <div className="card tw">
      <table>
        <thead><tr>{columns.map((c) => <th key={c.key}>{c.title}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={r.id ?? i}>{columns.map((c) => <td key={c.key}>{c.render ? c.render(r) : r[c.key]}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );

export const Pagination = ({ page, pages, onChange }) => (
  <div className="pager">
    <Button variant="ghost" size="sm" disabled={page <= 1} onClick={() => onChange(page - 1)}>Trước</Button>
    <span className="mute" style={{ alignSelf: 'center' }}>Trang {page}/{pages}</span>
    <Button variant="ghost" size="sm" disabled={page >= pages} onClick={() => onChange(page + 1)}>Sau</Button>
  </div>
);

const ToastCtx = createContext(() => {});
export const useToast = () => useContext(ToastCtx);
export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const toast = useCallback((text) => {
    const id = Date.now() + Math.random();
    setItems((a) => [...a, { id, text }]);
    setTimeout(() => setItems((a) => a.filter((t) => t.id !== id)), 3000);
  }, []);
  return (
    <ToastCtx.Provider value={toast}>
      {children}
      <div className="toasts" aria-live="polite">{items.map((t) => <div className="toast" key={t.id}>{t.text}</div>)}</div>
    </ToastCtx.Provider>
  );
}

export const Loading = () => <div className="state">Đang tải…</div>;
export const EmptyState = ({ text = 'Chưa có dữ liệu.', action }) => <div className="state"><p>{text}</p>{action}</div>;
export const ErrorState = ({ text = 'Có lỗi xảy ra. Vui lòng thử lại.', onRetry }) => (
  <div className="state"><p>{text}</p>{onRetry && <Button variant="ghost" onClick={onRetry}>Thử lại</Button>}</div>
);
