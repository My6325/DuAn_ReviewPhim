# Movie Review Web App

Ứng dụng web review phim dùng dữ liệu từ TMDB API, lưu dữ liệu trên Supabase PostgreSQL, backend bằng FastAPI và frontend bằng React/Vite.

Người dùng có thể đăng ký, đăng nhập, xem phim, tìm kiếm, lọc thể loại, xem chi tiết phim, viết review, bình luận, reply, thả reaction và lưu phim yêu thích.

## Tính Năng Chính

- Đăng ký, đăng nhập, đăng xuất bằng JWT.
- Xem danh sách phim được cache từ TMDB vào Supabase.
- Tìm kiếm phim theo tên.
- Lọc phim theo thể loại.
- Xem chi tiết phim gồm poster, backdrop, mô tả, ngày phát hành, runtime và điểm TMDB.
- Viết review và chấm điểm phim từ 0 đến 10.
- Bình luận dưới review và reply lồng nhau.
- Thả reaction cho review hoặc comment: `like`, `love`, `haha`, `sad`, `angry`.
- Lưu phim yêu thích và quản lý danh sách favorite trong profile.
- Cập nhật profile gồm username, bio, avatar URL hoặc upload ảnh avatar từ máy.

Ghi chú: chức năng trailer/video chưa được triển khai vì schema hiện tại chưa lưu `trailer_key` hoặc dữ liệu video từ TMDB.

## Công Nghệ Sử Dụng

### Frontend

| Công nghệ | Vai trò |
|---|---|
| React | Xây dựng UI bằng component |
| Vite | Dev server và build frontend |
| React Router | Điều hướng giữa các trang |
| Fetch API | Gọi REST API backend trong `frontend/src/services/api.js` |
| CSS thuần | Styling giao diện |

### Backend

| Công nghệ | Vai trò |
|---|---|
| Python | Ngôn ngữ backend |
| FastAPI | Xây dựng REST API |
| Uvicorn | Chạy FastAPI server |
| SQLAlchemy | ORM ánh xạ bảng Supabase |
| psycopg2-binary | Driver PostgreSQL |
| httpx | Gọi TMDB API |
| bcrypt | Hash và kiểm tra mật khẩu |
| python-jose | Tạo và xác thực JWT |
| python-multipart | Nhận file upload từ form avatar |
| pydantic-settings | Đọc cấu hình từ `.env` |

### Database Và Dịch Vụ Ngoài

| Công nghệ | Vai trò |
|---|---|
| Supabase PostgreSQL | Lưu users, movies, reviews, comments, reactions, favorites |
| TMDB API | Nguồn dữ liệu phim, poster, backdrop và thể loại |

## Cấu Trúc Thư Mục

```text
DuAnPython/
├── backend/
│   ├── app/
│   │   ├── models/
│   │   │   ├── __init__.py
│   │   │   ├── user.py
│   │   │   ├── movie.py
│   │   │   ├── review.py
│   │   │   ├── comment.py
│   │   │   ├── favorite.py
│   │   │   └── reaction.py
│   │   ├── schemas/
│   │   │   ├── __init__.py
│   │   │   ├── user.py
│   │   │   ├── token.py
│   │   │   ├── movie.py
│   │   │   ├── review.py
│   │   │   ├── comment.py
│   │   │   ├── favorite.py
│   │   │   └── reaction.py
│   │   ├── routes/
│   │   │   ├── __init__.py
│   │   │   ├── auth.py
│   │   │   ├── movies.py
│   │   │   ├── users.py
│   │   │   ├── reviews.py
│   │   │   ├── comments.py
│   │   │   ├── favorites.py
│   │   │   └── reactions.py
│   │   ├── services/
│   │   │   ├── __init__.py
│   │   │   ├── auth_service.py
│   │   │   ├── storage_service.py
│   │   │   └── tmdb_service.py
│   │   ├── __init__.py
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── dependencies.py
│   │   └── main.py
│   ├── .env
│   ├── .env.example
│   ├── requirements.txt
│   └── venv/
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js
│   ├── .env.example
│   ├── src/
│   │   ├── assets/
│   │   │   └── icons/
│   │   │       ├── angry.png
│   │   │       ├── favorite.png
│   │   │       ├── haha.png
│   │   │       ├── heart.png
│   │   │       ├── like.png
│   │   │       ├── sad.png
│   │   │       └── search.png
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── MovieCard.jsx
│   │   │   ├── StarRating.jsx
│   │   │   ├── ReviewCard.jsx
│   │   │   ├── CommentBox.jsx
│   │   │   ├── FavoriteButton.jsx
│   │   │   └── ReactionButtons.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── hooks/
│   │   │   └── useAuth.js
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── MovieDetail.jsx
│   │   │   └── Profile.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── node_modules/
│   └── dist/
└── README.md
```

`node_modules/`, `dist/`, `backend/venv/` và `.env` là thư mục/file môi trường hoặc build output, không phải source code chính.

## Chức Năng Từng Phần

### Backend

| Đường dẫn | Chức năng |
|---|---|
| `backend/app/main.py` | Khởi tạo FastAPI app, CORS, health check và gắn router |
| `backend/app/config.py` | Đọc biến môi trường từ `backend/.env` |
| `backend/app/database.py` | Tạo SQLAlchemy engine/session, xử lý Supabase pooler URL và `sslmode=require` |
| `backend/app/dependencies.py` | Lấy user hiện tại từ JWT Bearer token |
| `backend/app/models/` | SQLAlchemy models khớp schema thật trên Supabase |
| `backend/app/schemas/` | Pydantic schemas cho request/response |
| `backend/app/routes/` | Các endpoint REST API |
| `backend/app/services/auth_service.py` | Hash password, verify password và tạo JWT |
| `backend/app/services/storage_service.py` | Upload avatar lên Supabase Storage và trả về public URL |
| `backend/app/services/tmdb_service.py` | Gọi TMDB API để lấy phim/thể loại |

### Frontend

| Đường dẫn | Chức năng |
|---|---|
| `frontend/src/main.jsx` | Entry point render React app |
| `frontend/src/App.jsx` | Khai báo routing chính |
| `frontend/src/index.css` | CSS toàn cục cho toàn bộ giao diện |
| `frontend/src/services/api.js` | API client dùng `fetch`, tự gắn JWT khi cần auth |
| `frontend/src/context/AuthContext.jsx` | Quản lý user hiện tại, login, register, logout, refreshMe |
| `frontend/src/hooks/useAuth.js` | Hook lấy auth context trong component |
| `frontend/src/pages/Home.jsx` | Trang chủ, search phim, lọc genre, danh sách phim |
| `frontend/src/pages/MovieDetail.jsx` | Chi tiết phim, favorite, review, comment, reaction |
| `frontend/src/pages/Login.jsx` | Form đăng nhập |
| `frontend/src/pages/Register.jsx` | Form đăng ký |
| `frontend/src/pages/Profile.jsx` | Hồ sơ người dùng, upload avatar, cập nhật profile, danh sách favorite |
| `frontend/src/components/Navbar.jsx` | Thanh điều hướng theo trạng thái đăng nhập |
| `frontend/src/components/ProtectedRoute.jsx` | Chặn route cần đăng nhập |
| `frontend/src/components/MovieCard.jsx` | Card hiển thị phim |
| `frontend/src/components/ReviewCard.jsx` | Card hiển thị review và comment của review |
| `frontend/src/components/CommentBox.jsx` | Tạo comment/reply và hiển thị comment lồng nhau |
| `frontend/src/components/FavoriteButton.jsx` | Thêm phim vào danh sách yêu thích |
| `frontend/src/components/ReactionButtons.jsx` | Thả reaction cho review/comment |
| `frontend/src/components/StarRating.jsx` | Hiển thị điểm rating |
| `frontend/src/assets/icons/` | Icon PNG cho search, favorite và reactions |

## Cơ Sở Dữ Liệu

| Bảng | Mô tả |
|---|---|
| `users` | Tài khoản người dùng, password hash, avatar, bio |
| `movies` | Cache thông tin phim từ TMDB |
| `genres` | Thể loại phim, có `tmdb_id` để map với TMDB |
| `movie_genres` | Bảng liên kết nhiều-nhiều giữa movies và genres |
| `reviews` | Review và rating của user cho phim |
| `comments` | Comment dưới review và reply qua `parent_id` |
| `favorites` | Danh sách phim yêu thích của user |
| `reactions` | Reaction của user cho review/comment |

Ghi chú quan trọng:

- Hầu hết bảng nghiệp vụ dùng UUID làm khóa chính: `users`, `movies`, `reviews`, `comments`, `favorites`, `reactions`.
- `genres.id` là integer nội bộ của database.
- `genres.tmdb_id` là ID thể loại từ TMDB.
- `movies.id` là UUID nội bộ dùng cho review/favorite/comment flow.
- `movies.tmdb_id` là ID phim từ TMDB.
- Khi tạo review hoặc favorite, frontend dùng `movies.id`, không dùng `movies.tmdb_id`.

Quan hệ chính:

```text
users ── reviews ── movies ── movie_genres ── genres
  │          │
  │          └── comments ── comments(parent_id)
  │
  ├── favorites ── movies
  └── reactions ── review/comment target
```

## Luồng Hoạt Động Tổng Quan

```mermaid
flowchart TD
  userBrowser["User Browser"] --> reactApp["React + Vite Frontend"]
  reactApp --> apiClient["frontend/src/services/api.js"]
  apiClient --> fastApi["FastAPI Backend"]
  fastApi --> supabase["Supabase PostgreSQL"]
  fastApi --> supabaseStorage["Supabase Storage"]
  fastApi --> tmdb["TMDB API"]
  reactApp --> localStorage["localStorage JWT"]
```

## Luồng Đăng Ký, Đăng Nhập Và JWT

1. User nhập thông tin ở trang `Register`.
2. Frontend gọi `POST /auth/register`.
3. Backend hash password bằng `bcrypt` và lưu user vào Supabase.
4. Sau khi register thành công, frontend gọi `POST /auth/login`.
5. Backend kiểm tra password và trả về JWT.
6. Frontend lưu JWT vào `localStorage` với key `movie_review_token`.
7. Các request cần đăng nhập gửi header `Authorization: Bearer <token>`.
8. Backend dùng `dependencies.py` để decode JWT và lấy current user.

## Luồng Upload Avatar

1. User đăng nhập và mở trang Profile.
2. User chọn ảnh `.jpg`, `.png` hoặc `.webp` từ máy.
3. Frontend gửi file bằng `FormData` đến `POST /users/me/avatar`.
4. Backend kiểm tra định dạng và dung lượng file.
5. Backend upload file lên Supabase Storage bucket `avatars`.
6. Supabase trả public URL của file ảnh.
7. Backend lưu URL đó vào `users.avatar_url`.
8. Frontend refresh user để hiển thị avatar mới.

## Luồng Xem Phim Và Cache TMDB

1. Trang Home gọi `GET /movies`, `GET /movies/genres` hoặc `GET /movies/search?q=...`.
2. Backend ưu tiên đọc dữ liệu đã có trong Supabase.
3. Nếu chưa có dữ liệu phù hợp và `sync_tmdb=true`, backend gọi TMDB API.
4. Backend cache phim/thể loại vào `movies`, `genres`, `movie_genres`.
5. Frontend nhận danh sách phim có `id` UUID nội bộ.
6. Khi user click phim, frontend chuyển đến `/movies/:movieId`.
7. Trang chi tiết gọi `GET /movies/{movie_id}` và `GET /reviews/movie/{movie_id}`.

## Luồng Review, Comment Và Reply

1. User đăng nhập và mở trang chi tiết phim.
2. Frontend dùng `movie.id` để gọi `POST /reviews`.
3. Backend tạo review trong bảng `reviews`.
4. Frontend gọi `GET /reviews/movie/{movie_id}` để hiển thị reviews.
5. Với mỗi review, `CommentBox` gọi `GET /comments/review/{review_id}`.
6. User comment bằng `POST /comments` với `parent_id=null`.
7. Nếu user reply comment khác, frontend gửi `parent_id` là `comments.id` của comment cha.
8. Backend chỉ cho reply nếu comment cha thuộc cùng review.

## Luồng Favorite

1. User đăng nhập và mở trang chi tiết phim.
2. User bấm `Add to favorites`.
3. Frontend gọi `POST /favorites` với `movie_id`.
4. Backend lưu vào bảng `favorites`.
5. Trang Profile gọi `GET /users/me/favorites` để hiển thị watchlist.
6. User có thể xóa favorite bằng `DELETE /favorites/{favorite_id}`.

## Luồng Reaction

1. User đăng nhập.
2. User thả reaction cho review hoặc comment.
3. Frontend gọi `POST /reactions` với:

```json
{
  "target_type": "review",
  "target_id": "uuid-cua-review",
  "reaction_type": "like"
}
```

Hoặc:

```json
{
  "target_type": "comment",
  "target_id": "uuid-cua-comment",
  "reaction_type": "love"
}
```

4. Backend upsert reaction theo unique key `user_id + target_type + target_id`.
5. Frontend gọi `GET /reactions/{target_type}/{target_id}` để hiển thị số lượng reaction.

## Cài Đặt Và Chạy Dự Án

### Yêu Cầu

- Python 3.10+
- Node.js 18+
- Tài khoản Supabase
- TMDB API Key

### Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

Tạo file `backend/.env` từ `backend/.env.example` và điền giá trị thật:

```env
DATABASE_URL=postgresql://postgres.project_ref:YOUR_PASSWORD@aws-1-ap-southeast-1.pooler.supabase.com:6543/postgres?pgbouncer=true
TMDB_API_KEY=your_tmdb_api_key
SECRET_KEY=your_long_random_secret
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_DAYS=7
BACKEND_CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
SUPABASE_AVATAR_BUCKET=avatars
MAX_AVATAR_SIZE_MB=2
```

Chạy backend:

```bash
cd backend
venv\Scripts\activate
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Backend chạy tại `http://127.0.0.1:8000`.

Swagger API docs: `http://127.0.0.1:8000/docs`.

### Frontend

```bash
cd frontend
npm install
```

Tạo file `frontend/.env` nếu cần:

```env
VITE_API_BASE_URL=http://localhost:8000
```

Chạy frontend:

```bash
cd frontend
npm run dev -- --host 127.0.0.1 --port 5173
```

Frontend chạy tại `http://127.0.0.1:5173`.

Build production:

```bash
cd frontend
npm run build
```

## Biến Môi Trường

### Backend `.env`

| Biến | Bắt buộc | Mô tả |
|---|---|---|
| `DATABASE_URL` | Có | Connection string Supabase PostgreSQL |
| `TMDB_API_KEY` | Có | API key từ TMDB |
| `SECRET_KEY` | Có | Secret dùng ký JWT |
| `ALGORITHM` | Không | Thuật toán JWT, mặc định `HS256` |
| `ACCESS_TOKEN_EXPIRE_DAYS` | Không | Số ngày token có hiệu lực |
| `BACKEND_CORS_ORIGINS` | Không | Danh sách origin frontend được phép gọi backend |
| `SUPABASE_URL` | Có nếu upload avatar | Project URL của Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Có nếu upload avatar | Key backend dùng để upload lên Supabase Storage |
| `SUPABASE_AVATAR_BUCKET` | Không | Bucket lưu avatar, mặc định `avatars` |
| `MAX_AVATAR_SIZE_MB` | Không | Dung lượng avatar tối đa, mặc định `2` |

### Frontend `.env`

| Biến | Bắt buộc | Mô tả |
|---|---|---|
| `VITE_API_BASE_URL` | Có | Base URL của backend FastAPI |

Không commit file `.env` thật vì có thể chứa password, API key và JWT secret.

## API Endpoints

### Health

| Method | Endpoint | Auth | Mô tả |
|---|---|---|---|
| GET | `/health` | Không | Kiểm tra backend còn sống |
| GET | `/health/db` | Không | Kiểm tra kết nối database |

### Auth

| Method | Endpoint | Auth | Mô tả |
|---|---|---|---|
| POST | `/auth/register` | Không | Đăng ký user mới |
| POST | `/auth/login` | Không | Đăng nhập và nhận JWT |
| POST | `/auth/logout` | Không | Client xóa token ở localStorage |

### Movies

| Method | Endpoint | Auth | Mô tả |
|---|---|---|---|
| GET | `/movies` | Không | Danh sách phim, có thể sync TMDB nếu DB trống |
| GET | `/movies/search?q=` | Không | Tìm kiếm phim |
| GET | `/movies/genre/{genre_id}` | Không | Lọc phim theo `genres.tmdb_id` |
| GET | `/movies/genres` | Không | Danh sách thể loại |
| GET | `/movies/{movie_id}` | Không | Chi tiết phim theo UUID nội bộ |
| POST | `/movies/tmdb/{tmdb_id}` | Không | Cache phim cụ thể từ TMDB |

### Users

| Method | Endpoint | Auth | Mô tả |
|---|---|---|---|
| GET | `/users/me` | Có | Lấy user hiện tại |
| PUT | `/users/me` | Có | Cập nhật username, avatar URL, bio hoặc password |
| POST | `/users/me/avatar` | Có | Upload ảnh avatar lên Supabase Storage và lưu public URL |
| GET | `/users/me/favorites` | Có | Danh sách phim yêu thích của user hiện tại |
| GET | `/users/{user_id}` | Không | Lấy thông tin user public theo UUID |

### Reviews

| Method | Endpoint | Auth | Mô tả |
|---|---|---|---|
| GET | `/reviews/movie/{movie_id}` | Không | Lấy review của một phim |
| POST | `/reviews` | Có | Tạo review mới |
| PUT | `/reviews/{review_id}` | Có | Sửa review của chính user |
| DELETE | `/reviews/{review_id}` | Có | Xóa review của chính user |

### Comments

| Method | Endpoint | Auth | Mô tả |
|---|---|---|---|
| GET | `/comments/review/{review_id}` | Không | Lấy comment gốc và replies của một review |
| POST | `/comments` | Có | Tạo comment hoặc reply |
| DELETE | `/comments/{comment_id}` | Có | Xóa comment của chính user |

### Favorites

| Method | Endpoint | Auth | Mô tả |
|---|---|---|---|
| GET | `/favorites` | Có | Lấy favorites của user hiện tại |
| POST | `/favorites` | Có | Thêm phim vào favorites |
| DELETE | `/favorites/{favorite_id}` | Có | Xóa favorite theo favorite ID hoặc movie ID |

### Reactions

| Method | Endpoint | Auth | Mô tả |
|---|---|---|---|
| GET | `/reactions/{target_type}/{target_id}` | Không | Lấy reactions của review/comment |
| POST | `/reactions` | Có | Tạo hoặc cập nhật reaction |
| DELETE | `/reactions/{reaction_id}` | Có | Xóa reaction của chính user |

## Kiểm Thử Thủ Công

Thứ tự test đề xuất:

1. Mở `GET /health` và `GET /health/db` trong Swagger.
2. Đăng ký bằng `POST /auth/register`.
3. Đăng nhập bằng `POST /auth/login`, copy JWT.
4. Authorize trong Swagger bằng JWT.
5. Gọi `GET /users/me`.
6. Upload avatar bằng `POST /users/me/avatar` với file `.jpg`, `.png` hoặc `.webp`.
7. Gọi `GET /movies/genres`, `GET /movies`, `GET /movies/search?q=...`.
8. Copy `movies.id` để tạo review bằng `POST /reviews`.
9. Tạo comment bằng `POST /comments`.
10. Thả reaction bằng `POST /reactions`.
11. Thêm favorite bằng `POST /favorites`.
12. Mở frontend và test lại toàn bộ flow trên UI.

## Bảo Mật Và Lưu Ý

- Mật khẩu chỉ lưu dạng hash bằng `bcrypt`.
- JWT được ký bằng `SECRET_KEY`.
- Không commit `.env`, API key, database password hoặc JWT secret.
- Không đưa `SUPABASE_SERVICE_ROLE_KEY` vào frontend; key này chỉ được dùng trong backend `.env`.
- `DATABASE_URL` có thể chứa password Supabase; nếu password có ký tự đặc biệt như `@`, cần URL encode thành `%40`.
- Frontend lưu JWT trong `localStorage`, phù hợp cho project học tập/demo; nếu triển khai production cần cân nhắc thêm các biện pháp bảo mật.

## Cấu Hình Supabase Storage Cho Avatar

1. Vào Supabase Dashboard của project.
2. Mở `Storage`.
3. Tạo bucket tên `avatars`.
4. Bật public bucket để ảnh avatar có public URL.
5. Copy `Project URL` vào `SUPABASE_URL`.
6. Copy `service_role key` vào `SUPABASE_SERVICE_ROLE_KEY`.
7. Khởi động lại backend sau khi cập nhật `.env`.

Public URL avatar sẽ có dạng:

```text
https://your-project-ref.supabase.co/storage/v1/object/public/avatars/user-id/file.png
```

## Hướng Phát Triển Tiếp

- Thêm trailer/video bằng cách mở rộng schema `movies` hoặc tạo endpoint lấy videos từ TMDB.
- Thêm endpoint tổng hợp chi tiết phim + reviews + comments để giảm số request frontend.
- Thêm phân trang cho movies, reviews và comments.
- Tách CSS theo component hoặc dùng CSS Modules khi UI lớn hơn.
- Thêm test tự động cho backend và frontend.
