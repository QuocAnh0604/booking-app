import { Loading } from '../components/ui';

export default function LoadingPage() {
  return (
    <main className="wrap loading-page">
      <div className="card">
        <div className="loading-orb" />
        <h1>Đang tải dữ liệu</h1>
        <p className="mute">Vui lòng chờ trong giây lát.</p>
        <Loading />
      </div>
    </main>
  );
}
