import { Link } from 'react-router-dom';
import { LANDING_BENEFITS, LANDING_CATEGORIES } from '../constants';
import '../landing-scroll.css';

export function HeroSection() {
  return (
    <section className="landing-hero" id="top">
      <div className="wrap landing-hero-grid">
        <div className="landing-copy">
          <p className="kicker">
            <span /> SPORTS COURT BOOKING
          </p>
          <h1>
            Chọn sân đúng lúc. <i>Chơi hết mình.</i>
          </h1>
          <p className="landing-lede">
            Tìm sân thể thao phù hợp, xem lịch trống theo thời gian thực và đặt lịch nhanh chóng —
            không cần gọi điện.
          </p>
          <div className="landing-actions">
            <Link className="btn landing-primary" to="/home">
              Khám phá sân
            </Link>
            <a className="landing-text-link" href="#how-it-works">
              Cách hoạt động <span>↗</span>
            </a>
          </div>
          <div className="landing-proof">
            <strong>4 môn thể thao</strong>
            <span>·</span>
            <span>lịch sân rõ ràng</span>
            <span>·</span>
            <span>đặt trong vài phút</span>
          </div>
        </div>
        <div className="landing-visual" aria-label="Minh họa sân thể thao">
          <div className="visual-glow" />
          <div className="court-art">
            <div className="court-net" />
            <div className="court-circle" />
            <div className="court-side" />
          </div>
          <div className="visual-note note-hours">
            <small>OPEN TODAY</small>
            <strong>06:00 — 23:00</strong>
            <span>nhiều sân còn trống</span>
          </div>
          <div className="visual-note note-booking">
            <span className="check-mark">✓</span>
            <div>
              <small>BOOKING CONFIRMED</small>
              <strong>Sân 02 · 19:00</strong>
            </div>
          </div>
          <div className="visual-tag">
            PLAY
            <br />
            <i>your</i>
            <br />
            way
          </div>
        </div>
      </div>
    </section>
  );
}

export function FeatureSection() {
  return (
    <>
      <section className="landing-section category-section" id="explore">
        <div className="wrap">
          <div className="section-intro">
            <div>
              <p className="kicker">FIND YOUR GAME</p>
              <h2>
                Môn thể thao
                <br />
                <em>của bạn.</em>
              </h2>
            </div>
            <p>
              Không quan trọng bạn chơi để tập luyện, thi đấu hay gặp bạn bè — luôn có một sân phù
              hợp.
            </p>
          </div>
          <div className="category-grid">
            {LANDING_CATEGORIES.map((item) => (
              <Link className="category-card" to="/home" key={item.name}>
                <span className="category-icon">{item.icon}</span>
                <strong>{item.name}</strong>
                <small>{item.detail}</small>
                <span className="card-arrow">↗</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="landing-section featured-section">
        <div className="wrap">
          <div className="section-intro compact">
            <div>
              <p className="kicker">POPULAR VENUES</p>
              <h2>
                Điểm chơi <em>được yêu thích.</em>
              </h2>
            </div>
            <Link className="landing-text-link" to="/home">
              Xem tất cả sân <span>↗</span>
            </Link>
          </div>
          <div className="featured-grid">
            <p className="mute">Đăng nhập để xem danh sách sân và lịch trống.</p>
          </div>
        </div>
      </section>
      <section className="landing-section process-section" id="how-it-works">
        <div className="wrap">
          <div className="section-intro">
            <div>
              <p className="kicker">HOW IT WORKS</p>
              <h2>
                Từ “muốn chơi”
                <br />
                đến <em>“đã đặt sân”.</em>
              </h2>
            </div>
            <p>Ba bước đơn giản để bạn dành nhiều thời gian hơn cho trận đấu.</p>
          </div>
          <div className="benefit-grid">
            {LANDING_BENEFITS.map(([number, title, body]) => (
              <article key={number}>
                <span>{number}</span>
                <h3>{title}</h3>
                <p>{body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="landing-section trust-section" id="about">
        <div className="wrap trust-grid">
          <div>
            <p className="kicker">WHY BOOK WITH US</p>
            <h2>
              Một trải nghiệm
              <br />
              <em>đáng tin cậy.</em>
            </h2>
          </div>
          <div className="trust-copy">
            <p>
              Chúng tôi giúp người chơi và chủ sân kết nối rõ ràng hơn, từ lịch trống đầu tiên đến
              lúc booking được xác nhận.
            </p>
            <div className="trust-stats">
              <div>
                <strong>10k+</strong>
                <span>lượt đặt sân</span>
              </div>
              <div>
                <strong>4.9/5</strong>
                <span>mức hài lòng</span>
              </div>
              <div>
                <strong>24/7</strong>
                <span>theo dõi lịch</span>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="landing-cta wrap">
        <div>
          <p className="kicker">YOUR NEXT MATCH</p>
          <h2>
            Sân đã sẵn sàng.
            <br />
            <em>Bạn thì sao?</em>
          </h2>
        </div>
        <Link className="btn landing-light" to="/home">
          Tìm sân ngay <span>↗</span>
        </Link>
      </section>
    </>
  );
}

export function Footer() {
  return (
    <footer className="landing-footer">
      <div className="wrap footer-grid">
        <div>
          <Link className="logo footer-logo" to="/">
            <i />
            Sân Nhà
          </Link>
          <p>
            Đặt sân dễ hơn.
            <br />
            Chơi vui hơn.
          </p>
        </div>
        <div className="footer-links">
          <div>
            <strong>Khám phá</strong>
            <Link to="/home">Tìm sân</Link>
            <a href="#how-it-works">Cách hoạt động</a>
          </div>
          <div>
            <strong>Hỗ trợ</strong>
            <a href="#about">Về chúng tôi</a>
            <a href="#about">Liên hệ</a>
          </div>
          <div>
            <strong>Liên hệ</strong>
            <span>hello@sannha.vn</span>
            <span>Hồ Chí Minh, Việt Nam</span>
          </div>
        </div>
      </div>
      <div className="wrap footer-bottom">
        <span>© 2026 Sân Nhà Sports Booking</span>
        <span>Chơi theo cách của bạn.</span>
      </div>
    </footer>
  );
}
