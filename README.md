# Booking Sport App

Ứng dụng đặt sân thể thao gồm frontend React và backend NestJS. Người dùng có thể xem cơ sở, sân, lịch bận, giá và đặt sân; nhân viên/quản trị viên có thể quản lý booking, cơ sở, sân, giá và giờ cao điểm.

## Tính năng

- Đăng ký, đăng nhập, refresh token và đăng xuất.
- Phân quyền `CUSTOMER`, `STAFF`, `ADMIN`.
- Danh sách cơ sở/sân có tìm kiếm, lọc và phân trang.
- Giữ chỗ tạm thời trong 10 phút, đặt sân, xác nhận, từ chối và hủy booking.
- Chống trùng lịch bằng PostgreSQL exclusion constraint và advisory lock.
- Tính giá theo giá thường và khung giờ cao điểm riêng của từng sân.
- Xem lịch bận. Trang báo cáo theo năm / tháng: số đơn theo trạng thái, booking theo tháng, doanh thu và doanh thu theo ngày.
- Giao diện quản trị cho provider, venue, category, court (giá, giờ cao điểm, giờ mở cửa), booking và user.
- Upload ảnh cho venue (JPEG / PNG / WebP, tối đa 2 MB), hiển thị ở trang danh sách và chi tiết sân.
- Lịch các sân cho staff (6:00–23:00), mỗi ô tô màu theo trạng thái giống trang quản lý booking.
- Danh sách trong trang quản trị phân trang 10 dòng mỗi trang.
- Ẩn / hiện provider, venue, court. Ẩn provider hoặc venue thì các sân trực thuộc cũng ẩn với khách.
- Chính sách huỷ: chủ booking tự huỷ thì tính phí 0 / 30 / 100%; staff, admin huỷ booking của người khác thì miễn phí.
- Swagger API, unit test và e2e smoke test cho backend.

## Công nghệ

| Phần | Công nghệ |
|---|---|
| Frontend | React 19, Vite 8, React Router 7, Axios |
| Backend | NestJS 12, TypeScript, TypeORM |
| Database | PostgreSQL 16 |
| Runtime | Node.js 24 |
| Hạ tầng | Docker Compose, Nginx |

## Yêu cầu

- Node.js 24 trở lên.
- npm.
- Docker Desktop nếu chạy bằng Docker.
- PostgreSQL nếu chạy backend trực tiếp.

## Cấu trúc dự án

```text
BookingApp/
├── backend/
│   ├── src/
│   │   ├── common/
│   │   ├── config/
│   │   ├── database/
│   │   │   ├── migrations/
│   │   │   └── seed-data*.ts
│   │   └── features/
│   │       ├── auths/
│   │       ├── bookings/
│   │       ├── categories/
│   │       ├── courts/
│   │       ├── providers/
│   │       ├── users/
│   │       └── venues/
│   └── package.json
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
├── docker-compose.yml
├── DB.md
└── AGENTS.md
```

## Chạy nhanh bằng Docker

Từ thư mục gốc:

```bash
docker compose up -d --build
```

| Thành phần | Địa chỉ |
|---|---|
| Frontend | http://localhost:8081 |
| Backend API | http://localhost:3000/api |
| Swagger | http://localhost:3000/api/docs |
| PostgreSQL từ máy host | `localhost:5435` |

Container backend sẽ chạy migration trước khi khởi động ứng dụng. Database được lưu trong volume `postgres_data`. Ảnh venue upload lên được lưu ở `backend/uploads` trên máy (bind mount), thư mục này không được commit.

Đổi JWT secret khi chạy Docker:

```bash
JWT_ACCESS_TOKEN="replace-with-a-long-access-secret" \
JWT_REFRESH_TOKEN="replace-with-a-long-refresh-secret" \
docker compose up -d --build
```

## Chạy local

### 1. Khởi động PostgreSQL

```bash
docker compose up -d postgres
```

Thông tin mặc định của database Docker:

```text
Host: localhost
Port: 5435
Database: booking-db
Username: booking-app
Password: booking-app@123
```

### 2. Cấu hình backend

Tạo `backend/.env`:

```env
PORT=3000
CORS_ORIGIN=http://localhost:5173

DB_HOST=localhost
DB_PORT=5435
DB_USERNAME=booking-app
DB_PASSWORD=booking-app@123
DB_NAME=booking-db

JWT_ACCESS_TOKEN=replace-with-a-secret-at-least-32-bytes
JWT_REFRESH_TOKEN=replace-with-a-secret-at-least-32-bytes
JWT_ACCESS_TTL=15m
JWT_REFRESH_TTL=7d
```

Không commit `.env` hoặc secret thật vào repository.

### 3. Cài dependency, migration và chạy backend

```bash
cd backend
npm install
npm run migration:run
npm run start:dev
```

Backend chạy tại `http://localhost:3000`.

### 4. Chạy frontend

Mở terminal khác:

```bash
cd frontend
npm install
npm run dev
```

Frontend chạy tại địa chỉ Vite hiển thị trong terminal, thường là `http://localhost:5173`.

Nếu backend không chạy ở `http://localhost:3000/api`, đặt `VITE_API_BASE_URL` trong `frontend/.env`.

## Seed dữ liệu mẫu

Sau khi migration hoàn tất, chạy các seed theo thứ tự:

```bash
cd backend
npx ts-node src/database/seed-dataUser.ts
npx ts-node src/database/seed-dataProvider.ts
npx ts-node src/database/seed-dataCategory.ts
npx ts-node src/database/seed-dataVenue.ts
npx ts-node src/database/seed-dataCourt.ts
npx ts-node src/database/seed-dataBooking.ts
```

Tài khoản mẫu được khai báo trong `backend/src/database/seed-dataUser.ts`:

| Email | Mật khẩu | Vai trò |
|---|---|---|
| `admin@vach.vn` | `Admin@123` | `ADMIN` |
| `staff@vach.vn` | `Staff@123` | `STAFF` |
| `staff2@vach.vn` | `Staff2@123` | `STAFF` |
| `an@email.com` | `Customer@123` | `CUSTOMER` |
| `binh@email.com` | `Customer2@123` | `CUSTOMER` |

> Đây chỉ là credential development. Không sử dụng trong production.

## Frontend routes

| Route | Mô tả |
|---|---|
| `/` | Landing page |
| `/login`, `/register` | Đăng nhập và đăng ký |
| `/home` | Trang khách hàng |
| `/venues/:id` | Chi tiết cơ sở và sân |
| `/my-bookings` | Danh sách booking |
| `/my-bookings/:id` | Chi tiết booking |
| `/profile` | Hồ sơ người dùng |
| `/admin` | Dashboard quản trị |
| `/admin/bookings` | Quản lý booking |
| `/admin/venues` | Quản lý venue |
| `/admin/courts` | Tổng quan sân |
| `/admin/providers` | Quản lý provider |
| `/admin/categories` | Quản lý category |
| `/admin/calendar` | Lịch booking |
| `/admin/users` | Quản lý user, chỉ dành cho `ADMIN` |

## API chính

Swagger đầy đủ tại `http://localhost:3000/api/docs`.

```text
POST   /api/auth/register       POST   /api/auth/login
POST   /api/auth/refresh        POST   /api/auth/logout
GET    /api/auth/me

GET    /api/providers            GET    /api/categories
GET    /api/venues               GET    /api/courts
GET    /api/courts/:id
GET    /api/courts/:id/availability?date=YYYY-MM-DD
GET    /api/courts/:id/price?startAt=...&endAt=...

POST   /api/bookings/hold        POST   /api/bookings
GET    /api/bookings             GET    /api/bookings/:id
PATCH  /api/bookings/:id/submit-hold
PATCH  /api/bookings/:id/confirm
PATCH  /api/bookings/:id/reject
PATCH  /api/bookings/:id/cancel
GET    /api/bookings/reports/summary?year=2026&month=11
PATCH  /api/providers/:id/activate | /deactivate
PATCH  /api/venues/:id/activate   | /deactivate
PATCH  /api/courts/:id/activate   | /deactivate
POST   /api/uploads/images          (multipart, field "file")
GET    /uploads/<file>              (ảnh tĩnh, ngoài /api)
```

Các endpoint cần xác thực dùng:

```http
Authorization: Bearer <access-token>
```

Thời gian booking phải là ISO date-time có timezone, ví dụ `2030-01-01T10:00:00+07:00` hoặc `2030-01-01T03:00:00Z`. Backend lưu thời gian theo UTC và xử lý giờ vận hành theo `Asia/Ho_Chi_Minh`.

## Migration và database

TypeORM migration được bật; `synchronize` không được sử dụng.

```bash
cd backend
npm run migration:show
npm run migration:run
npm run migration:revert
```

Các bảng chính gồm users, providers, categories, venues, courts, bookings và refresh tokens. Xem chi tiết tại [DB.md](./DB.md).

## Build và kiểm thử

Backend:

```bash
cd backend
npm run lint
npm run build
npm test
npm run test:e2e
npm run test:cov
```

Frontend:

```bash
cd frontend
npm run lint
npm run build
```

## Quy tắc phát triển

- Đọc [AGENTS.md](./AGENTS.md) trước khi sửa code.
- Không commit secret hoặc file `.env`.
- Không sửa schema trực tiếp; tạo migration mới.
- Booking phải tiếp tục được bảo vệ bởi transaction/lock và constraint chống trùng lịch.
- Controller chỉ xử lý request/response; nghiệp vụ nằm trong service.
- Sau khi sửa backend, chạy lint, type-check, build và test liên quan.

## Tài liệu liên quan

- [AGENTS.md](./AGENTS.md): quy tắc clean code.
- [DB.md](./DB.md): thiết kế database và migration.
- [TEST.md](./TEST.md): hướng dẫn kiểm thử.
- [PROJECT_REVIEW.md](./PROJECT_REVIEW.md): đánh giá dự án.
- [CHANGES.md](./CHANGES.md): lịch sử thay đổi.
- [update.md](./update.md): các hạng mục clean code đã xử lý và còn lại.
