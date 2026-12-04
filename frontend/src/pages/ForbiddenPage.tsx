import { Link } from 'react-router-dom';

export default function ForbiddenPage() {
  return (
    <div className="state">
      <h2>403 – Không có quyền truy cập</h2>
      <p>Tài khoản của bạn không được vào trang này.</p>
      <Link className="btn" to="/home">
        Về trang chủ
      </Link>
    </div>
  );
}
