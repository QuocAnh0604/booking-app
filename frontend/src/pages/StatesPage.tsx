import { Link } from 'react-router-dom';
import { Button, EmptyState, ErrorState, Loading } from '../components/ui';
import ForbiddenPage from './ForbiddenPage';
import NotFoundPage from './NotFoundPage';

export default function StatesPage() {
  return (
    <div className="wrap state-gallery">
      <div className="section-heading">
        <div>
          <p className="kicker">COMPONENT STATES</p>
          <h1>Trạng thái giao diện</h1>
        </div>
        <Link className="btn ghost" to="/">
          Về trang chủ
        </Link>
      </div>
      <div className="state-gallery-grid">
        <section className="card">
          <h2>403</h2>
          <ForbiddenPage />
        </section>
        <section className="card">
          <h2>404</h2>
          <NotFoundPage />
        </section>
        <section className="card">
          <h2>Đang tải</h2>
          <Loading />
        </section>
        <section className="card">
          <h2>Chưa có booking</h2>
          <EmptyState
            text="Chọn một sân để tạo booking đầu tiên."
            action={
              <Link className="btn" to="/home">
                Chọn sân
              </Link>
            }
          />
        </section>
        <section className="card">
          <h2>Lỗi tải dữ liệu</h2>
          <ErrorState
            text="Không tải được dữ liệu. Hãy thử lại."
            onRetry={() => window.location.reload()}
          />
        </section>
        <section className="card state-conflict">
          <h2>Slot vừa được giữ</h2>
          <p>Lịch đã được tải lại. Hãy chọn giờ khác.</p>
          <Button variant="ghost">Chọn giờ khác</Button>
        </section>
      </div>
    </div>
  );
}
