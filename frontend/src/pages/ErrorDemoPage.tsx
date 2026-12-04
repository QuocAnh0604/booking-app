import { useState } from 'react';
import { DEMO_ERROR_ITEMS } from '../constants';
import { Button, Modal } from '../components/ui';

export default function ErrorDemoPage() {
  const [selected, setSelected] = useState<number>(0);
  const [open, setOpen] = useState<boolean>(true);
  const [title, message] = DEMO_ERROR_ITEMS[selected];

  return (
    <main className="wrap error-demo-page">
      <p className="mute">Xem thử từng loại lỗi:</p>
      <div className="chips">
        {DEMO_ERROR_ITEMS.map(([label], index) => (
          <button
            key={label}
            className={`chip ${selected === index ? 'on' : ''}`}
            onClick={() => {
              setSelected(index);
              setOpen(true);
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <Button onClick={() => setOpen(true)}>Mở hộp thoại lỗi</Button>
      <Modal open={open} title={title} onClose={() => setOpen(false)}>
        <div className="error-icon">!</div>
        <p className="mute">{message}</p>
        <Button onClick={() => setOpen(false)}>Đã hiểu</Button>
      </Modal>
    </main>
  );
}
