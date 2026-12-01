import { useState } from 'react';
import { Button, Modal } from '../components/ui';

const errors = [
  ['Mất kết nối', 'Không thể kết nối tới dữ liệu mẫu. Kiểm tra mạng rồi thử lại.'],
  ['Slot bị trùng', 'Khung giờ vừa được người khác giữ. Hãy chọn khung giờ khác.'],
  ['Hết phiên', 'Phiên làm việc đã hết. Vui lòng đăng nhập lại để tiếp tục.'],
  ['Lỗi máy chủ', 'Hệ thống chưa sẵn sàng. Thử lại sau ít phút.'],
];

export default function ErrorDemoPage() {
  const [selected, setSelected] = useState(0);
  const [open, setOpen] = useState(true);
  const [title, message] = errors[selected];
  return (
    <main className="wrap error-demo-page">
      <p className="mute">Xem thử từng loại lỗi:</p>
      <div className="chips">{errors.map(([label], index) => <button key={label} className={`chip ${selected === index ? 'on' : ''}`} onClick={() => { setSelected(index); setOpen(true); }}>{label}</button>)}</div>
      <Button onClick={() => setOpen(true)}>Mở hộp thoại lỗi</Button>
      <Modal open={open} title={title} onClose={() => setOpen(false)}>
        <div className="error-icon">!</div>
        <p className="mute">{message}</p>
        <Button onClick={() => setOpen(false)}>Đã hiểu</Button>
      </Modal>
    </main>
  );
}
