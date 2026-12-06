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
| Frontend | React 19, Vite 8, React Router 7, Axios, TypeScript |
| Backend | NestJS 12, TypeScript, TypeORM |
| Database | PostgreSQL 16 |
| Runtime | Node.js 24 |
| Hạ tầng | Docker Compose, Nginx 1.27 |

## Yêu cầu

- **Git** để clone repository.
- **Docker** và **Docker Compose** (ví dụ Docker Desktop) nếu chạy toàn bộ stack hoặc chạy PostgreSQL bằng container.
- **Node.js 24 trở lên** và **npm** nếu chạy backend/frontend trực tiếp trên máy.
- **PostgreSQL 16** nếu chạy database trực tiếp không dùng Docker.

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
│   ├── test/
│   ├── Dockerfile
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   ├── public/
│   ├── e2e/
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── .env.example
│   └── package.json
├── .env.example
├── docker-compose.yml
├── DB.md
├── BE.md
└── FE.md
```

## Chạy nhanh bằng Docker

### 1. Clone repository và cấu hình biến môi trường

```bash
git clone <repo-url>
cd BookingApp
```

(Tuỳ chọn) Tạo file `.env` ở thư mục gốc từ `.env.example` để đặt JWT secret riêng cho Docker Compose (nếu bỏ qua, `docker-compose.yml` dùng giá trị dev mặc định):

```bash
# macOS / Linux / Git Bash
cp .env.example .env

# Windows PowerShell
Copy-Item .env.example .env
```

### 2. Build và khởi động các container

```bash
docker compose up -d --build
```

| Thành phần | Địa chỉ |
|---|---|
| Frontend (Nginx) | http://localhost:8081 |
| Backend API | http://localhost:3000/api |
| Swagger API Docs | http://localhost:3000/api/docs |
| PostgreSQL từ máy host | `localhost:5435` |

- Container `backend` tự động chạy `npm run migration:run` trước khi khởi động `node dist/main`.
- Dữ liệu PostgreSQL được lưu trong volume `postgres_data`.
- Ảnh venue upload lên được lưu trong `backend/uploads` trên máy host (bind mount), thư mục này không được commit.
- Frontend trong Docker được build với mặc định `VITE_API_BASE_URL=http://localhost:3000/api`; `frontend/nginx.conf` cũng cấu hình proxy `/api-proxy/` tới `http://backend:3000/`.

### 3. Nạp dữ liệu mẫu trong Docker

Sau khi các container đã chạy (`docker compose ps` thấy `postgres` healthy và `backend` đang chạy):

```bash
docker compose exec backend npm run seed
```

### 4. Dừng hệ thống

```bash
docker compose down
```

(Thêm `-v` nếu muốn xoá luôn volume `postgres_data`.)

## Chạy local (không chạy backend/frontend trong Docker)

### 1. Khởi động PostgreSQL

Dùng Docker chỉ cho database:

```bash
docker compose up -d postgres
```

Thông tin mặc định của PostgreSQL trong `docker-compose.yml`:

```text
Host: localhost
Port: 5435
Database: booking-db
Username: booking-app
Password: booking-app@123
```

*(Nếu dùng PostgreSQL cài trực tiếp trên máy, tạo database `booking-db` và chỉnh lại `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD` tương ứng trong `backend/.env`.)*

### 2. Cấu hình biến môi trường backend

Tạo `backend/.env` từ file mẫu:

```bash
# macOS / Linux / Git Bash
cp backend/.env.example backend/.env

# Windows PowerShell
Copy-Item backend/.env.example backend/.env
```

Các biến được kiểm tra trong `backend/src/config/env.validation.ts`:

| Biến | Bắt buộc | Mặc định / Ghi chú |
|---|---|---|
| `PORT` | Không | `3000` |
| `CORS_ORIGIN` | Không | `*` (nên đặt `http://localhost:5173` khi dev) |
| `DB_HOST` | Có | `localhost` (khi chạy local) |
| `DB_PORT` | Có | `5435` (cổng Docker PostgreSQL map ra host) |
| `DB_USERNAME` | Có | `booking-app` |
| `DB_PASSWORD` | Có | `booking-app@123` |
| `DB_NAME` | Có | `booking-db` |
| `DB_LOGGING` | Không | `false` (`true` để in SQL query trong CLI/migration/seed) |
| `JWT_ACCESS_TOKEN` | Có | Chuỗi bí mật ký access token (không commit) |
| `JWT_REFRESH_TOKEN` | Có | Chuỗi bí mật ký refresh token (không commit) |
| `JWT_ACCESS_TTL` | Không | `15m` |
| `JWT_REFRESH_TTL` | Không | `7d` |

> Không commit các file `.env` hoặc secret thật vào repository.

### 3. Cài dependency, migration, seed và chạy backend

```bash
cd backend
npm install
npm run migration:run
npm run seed
npm run start:dev
```

Backend chạy tại `http://localhost:3000/api` (Swagger tại `http://localhost:3000/api/docs`).

### 4. Cấu hình và chạy frontend

Mở terminal khác:

```bash
# Tạo file cấu hình từ mẫu
cp frontend/.env.example frontend/.env
# (Windows PowerShell: Copy-Item frontend/.env.example frontend/.env)

cd frontend
npm install
npm run dev
```

Biến môi trường frontend (`frontend/.env`):

- `VITE_API_BASE_URL`: URL gốc của API backend, mặc định `http://localhost:3000/api` nếu không khai báo.
- `VITE_BACKEND_URL`: Tuỳ chọn, mặc định `http://localhost:3000` cho proxy `/api-proxy` trong `vite.config.ts`.

Frontend chạy tại địa chỉ Vite hiển thị trong terminal, thường là `http://localhost:5173`.

## Seed dữ liệu mẫu

Script `npm run seed` trong `backend/package.json` chạy lần lượt 6 file theo đúng thứ tự phụ thuộc:

1. `seed:user` (`src/database/seed-dataUser.ts`)
2. `seed:provider` (`src/database/seed-dataProvider.ts`)
3. `seed:category` (`src/database/seed-dataCategory.ts`)
4. `seed:venue` (`src/database/seed-dataVenue.ts`)
5. `seed:court` (`src/database/seed-dataCourt.ts`)
6. `seed:booking` (`src/database/seed-dataBooking.ts`)

Chạy trên local:

```bash
cd backend
npm run seed
```

Hoặc chạy trong container Docker:

```bash
docker compose exec backend npm run seed
```

- **Chạy lại nhiều lần (idempotent):** `seed-dataUser.ts` tra cứu theo `email` để tạo mới hoặc cập nhật, 5 file còn lại upsert theo UUID cố định nên chạy lại nhiều lần trên database đã seed sẽ không tạo bản ghi trùng.
- **Lưu ý:** Nếu database trước đó đã có dữ liệu tạo thủ công trùng `slug` category, `(providerId, name)` venue, `(venueId, name)` court, `phone` user hoặc trùng khung giờ booking với dữ liệu mẫu, quá trình seed có thể gặp lỗi ràng buộc unique/exclusion.

Tài khoản mẫu được khai báo trong `backend/src/database/seed-dataUser.ts`:

| Email | Mật khẩu | Vai trò |
|---|---|---|
| `admin@vach.vn` | `Admin@123` | `ADMIN` |
| `staff@vach.vn` | `Staff@123` | `STAFF` |
| `staff2@vach.vn` | `Staff2@123` | `STAFF` |
| `an@email.com` | `Customer@123` | `CUSTOMER` |
| `binh@email.com` | `Customer2@123` | `CUSTOMER` |
| `chi@email.com` | `Customer3@123` | `CUSTOMER` |
| `duy@email.com` | `Customer4@123` | `CUSTOMER` |
| `mai@email.com` | `Customer5@123` | `CUSTOMER` |

> Đây chỉ là credential development. Không sử dụng trong production.

## Frontend routes

| Route | Mô tả |
|---|---|
| `/` | Landing page |
| `/login`, `/register` | Đăng nhập và đăng ký |
| `/home` | Trang khách hàng |
| `/venues/:id` | Chi tiết cơ sở và sân |
| `/bookings/new/confirm`, `/bookings/:id/confirm` | Xác nhận đặt sân |
| `/my-bookings` | Danh sách booking |
| `/my-bookings/:id` | Chi tiết booking |
| `/profile` | Hồ sơ người dùng |
| `/admin` | Dashboard quản trị |
| `/admin/bookings`, `/admin/bookings/:id` | Quản lý và chi tiết booking |
| `/admin/venues`, `/admin/venues/:id/courts` | Quản lý venue và sân theo venue |
| `/admin/courts`, `/admin/courts/:id/schedule` | Tổng quan và lịch sân |
| `/admin/providers` | Quản lý provider |
| `/admin/categories` | Quản lý category |
| `/admin/calendar` | Lịch booking |
| `/admin/users` | Quản lý user, chỉ dành cho `ADMIN` |

## API

Swagger đầy đủ tại `http://localhost:3000/api/docs`. Danh sách endpoint,
request/response, quyền truy cập và quy ước lỗi được tách riêng tại
[API.md](./API.md).

## Migration và database

TypeORM migration được bật; `synchronize` không được sử dụng.

```bash
cd backend
npm run migration:show
npm run migration:run
npm run migration:revert
```

Các bảng chính gồm `users`, `providers`, `categories`, `venues`, `courts`, `bookings` và `refresh_tokens`. Xem chi tiết tại [DB.md](./DB.md).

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

- Không commit secret hoặc file `.env`.
- Không sửa schema trực tiếp; tạo migration mới.
- Booking phải tiếp tục được bảo vệ bởi transaction/lock và constraint chống trùng lịch.
- Controller chỉ xử lý request/response; nghiệp vụ nằm trong service.
- Sau khi sửa backend, chạy lint, type-check, build và test liên quan.

## Tài liệu liên quan

- [API.md](./API.md): danh sách và giải thích các API.
- [DB.md](./DB.md): thiết kế database và migration.
