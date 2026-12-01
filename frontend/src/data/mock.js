export const fmt = (n) => n.toLocaleString('vi-VN') + 'đ';
export const sports = ['Cầu lông', 'Pickleball', 'Bóng đá mini', 'Tennis'];
export const STATUS = {
  PENDING: ['Chờ duyệt', 'b-wait'], APPROVED: ['Đã duyệt', 'b-ok'],
  REJECTED: ['Bị từ chối', 'b-no'], CANCELLED: ['Đã huỷ', 'b-no'],
};

export const venues = [
  { id: 1, name: 'Cầu lông Thăng Long', area: 'Cầu Giấy', address: '12 Trần Duy Hưng', sport: 'Cầu lông', courts: 4, price: 80000, peak: 120000, open: '06:00–22:00' },
  { id: 2, name: 'Pickle Zone Q7', area: 'Quận 7', address: '45 Nguyễn Thị Thập', sport: 'Pickleball', courts: 5, price: 150000, peak: 200000, open: '06:00–22:00' },
  { id: 3, name: 'Sân 5 người Hòa Bình', area: 'Thanh Xuân', address: '8 Khuất Duy Tiến', sport: 'Bóng đá mini', courts: 3, price: 300000, peak: 400000, open: '15:00–23:00' },
  { id: 4, name: 'Tennis Tây Hồ', area: 'Tây Hồ', address: '99 Xuân Diệu', sport: 'Tennis', courts: 3, price: 200000, peak: 260000, open: '06:00–21:00' },
  { id: 5, name: 'Badminton Riverside', area: 'Long Biên', address: '28 Nguyễn Văn Cừ', sport: 'Cầu lông', courts: 6, price: 90000, peak: 135000, open: '05:30–23:00' },
  { id: 6, name: 'Paddle Garden', area: 'Nam Từ Liêm', address: '18 Hàm Nghi', sport: 'Pickleball', courts: 8, price: 180000, peak: 250000, open: '06:00–23:00' },
  { id: 7, name: 'Sân Cỏ Đông', area: 'Hoàng Mai', address: '55 Tam Trinh', sport: 'Bóng đá mini', courts: 4, price: 280000, peak: 380000, open: '16:00–23:30' },
  { id: 8, name: 'West Lake Tennis Club', area: 'Tây Hồ', address: '10 Lạc Long Quân', sport: 'Tennis', courts: 5, price: 220000, peak: 300000, open: '05:30–22:00' },
];

export const courts = [
  { id: 1, venueId: 1, name: 'Sân 1', sport: 'Cầu lông', active: true }, { id: 2, venueId: 1, name: 'Sân 2', sport: 'Cầu lông', active: true },
  { id: 3, venueId: 1, name: 'Sân 3', sport: 'Cầu lông', active: true }, { id: 4, venueId: 1, name: 'Sân 4', sport: 'Cầu lông', active: false },
  { id: 5, venueId: 2, name: 'Court A', sport: 'Pickleball', active: true }, { id: 6, venueId: 2, name: 'Court B', sport: 'Pickleball', active: true },
  { id: 7, venueId: 2, name: 'Court C', sport: 'Pickleball', active: true }, { id: 8, venueId: 2, name: 'Court D', sport: 'Pickleball', active: true },
  { id: 9, venueId: 2, name: 'Court E', sport: 'Pickleball', active: true }, { id: 10, venueId: 3, name: 'Sân 5A', sport: 'Bóng đá mini', active: true },
  { id: 11, venueId: 3, name: 'Sân 5B', sport: 'Bóng đá mini', active: true }, { id: 12, venueId: 3, name: 'Sân 7', sport: 'Bóng đá mini', active: true },
  { id: 13, venueId: 4, name: 'Court 1', sport: 'Tennis', active: true }, { id: 14, venueId: 4, name: 'Court 2', sport: 'Tennis', active: true },
  { id: 15, venueId: 4, name: 'Court 3', sport: 'Tennis', active: true }, { id: 16, venueId: 5, name: 'Riverside 1', sport: 'Cầu lông', active: true },
  { id: 17, venueId: 5, name: 'Riverside 2', sport: 'Cầu lông', active: true }, { id: 18, venueId: 6, name: 'Paddle 1', sport: 'Pickleball', active: true },
  { id: 19, venueId: 6, name: 'Paddle 2', sport: 'Pickleball', active: true }, { id: 20, venueId: 7, name: 'Cỏ Đông 1', sport: 'Bóng đá mini', active: true },
  { id: 21, venueId: 8, name: 'West Lake 1', sport: 'Tennis', active: true },
];

const customer = (name, email, phone) => ({ name, email, phone });
export const bookings = [
  { id: 1042, venue: 'Cầu lông Thăng Long', court: 'Sân 2', date: '2026-12-01', from: 18, to: 20, status: 'PENDING', total: 240000, reason: '', customer: customer('Nguyễn An', 'an@email.com', '0901 234 567') },
  { id: 1041, venue: 'Pickle Zone Q7', court: 'Court A', date: '2026-11-28', from: 7, to: 8, status: 'APPROVED', total: 150000, reason: '', customer: customer('Trần Bình', 'binh@email.com', '0902 111 222') },
  { id: 1040, venue: 'Sân 5 người Hòa Bình', court: 'Sân 7', date: '2026-11-30', from: 19, to: 21, status: 'REJECTED', total: 800000, reason: 'Sân bảo trì', customer: customer('Lê Chi', 'chi@email.com', '0903 333 444') },
  { id: 1039, venue: 'Tennis Tây Hồ', court: 'Court 1', date: '2026-12-03', from: 17, to: 19, status: 'APPROVED', total: 520000, reason: '', customer: customer('Phạm Duy', 'duy@email.com', '0904 444 555') },
  { id: 1038, venue: 'Badminton Riverside', court: 'Riverside 1', date: '2026-12-04', from: 6, to: 8, status: 'PENDING', total: 180000, reason: '', customer: customer('Nguyễn An', 'an@email.com', '0901 234 567') },
  { id: 1037, venue: 'Paddle Garden', court: 'Paddle 1', date: '2026-12-05', from: 18, to: 20, status: 'CANCELLED', total: 500000, reason: 'Khách đổi lịch', customer: customer('Hoàng Mai', 'mai@email.com', '0905 555 666') },
  { id: 1036, venue: 'Sân Cỏ Đông', court: 'Cỏ Đông 1', date: '2026-12-06', from: 20, to: 22, status: 'PENDING', total: 760000, reason: '', customer: customer('Trần Bình', 'binh@email.com', '0902 111 222') },
  { id: 1035, venue: 'West Lake Tennis Club', court: 'West Lake 1', date: '2026-12-07', from: 9, to: 11, status: 'APPROVED', total: 440000, reason: '', customer: customer('Lê Chi', 'chi@email.com', '0903 333 444') },
];

export const providers = [
  { id: 1, name: 'Công ty Thăng Long Sports', phone: '024 3333 4444', email: 'contact@thanglong.vn' },
  { id: 2, name: 'Riverside Active Group', phone: '024 3555 6666', email: 'hello@riverside.vn' },
  { id: 3, name: 'West Lake Sport Co.', phone: '024 3777 8888', email: 'support@westlake.vn' },
];
export const categories = [{ id: 1, name: 'Cầu lông' }, { id: 2, name: 'Pickleball' }, { id: 3, name: 'Bóng đá mini' }, { id: 4, name: 'Tennis' }];
export const users = [
  { id: 1, name: 'Admin tổng', email: 'admin@vach.vn', role: 'ADMIN', scope: 'Tất cả' },
  { id: 2, name: 'Lan Staff', email: 'staff@vach.vn', role: 'STAFF', scope: 'Cầu lông Thăng Long' },
  { id: 3, name: 'Minh Staff', email: 'staff2@vach.vn', role: 'STAFF', scope: 'Pickle Zone Q7' },
  { id: 4, name: 'Nguyễn An', email: 'an@email.com', role: 'CUSTOMER', scope: '-' },
  { id: 5, name: 'Trần Bình', email: 'binh@email.com', role: 'CUSTOMER', scope: '-' },
  { id: 6, name: 'Lê Chi', email: 'chi@email.com', role: 'CUSTOMER', scope: '-' },
];
export const demoAccounts = [
  { email: 'admin@vach.vn', password: 'Admin@123', userId: 1 }, { email: 'staff@vach.vn', password: 'Staff@123', userId: 2 },
  { email: 'staff2@vach.vn', password: 'Staff2@123', userId: 3 }, { email: 'an@email.com', password: 'Customer@123', userId: 4 },
  { email: 'binh@email.com', password: 'Customer2@123', userId: 5 }, { email: 'chi@email.com', password: 'Customer3@123', userId: 6 },
];
export const monthly = [['T6', 40], ['T7', 55], ['T8', 48], ['T9', 70], ['T10', 82], ['T11', 100]];
