import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="state">
      <h2>404 – Không tìm thấy trang</h2>
      <p>Đường dẫn có thể đã đổi hoặc không tồn tại.</p>
      <Link className="btn" to="/">
        Về trang chủ
      </Link>
    </div>
  );
}
