# POS Việt Nam - Point of Sale System

Hệ thống POS (Point of Sale) đơn giản với React và ASP.NET Core 8, hỗ trợ cập nhật realtime qua SignalR và lưu trữ in-memory.

## ✨ Features (Tính năng)

- 🛒 **POS Screen**: Danh sách sản phẩm, giỏ hàng, thanh toán
- 📊 **Realtime Orders**: Hiển thị đơn hàng realtime với SignalR
- 🔔 **Notifications**: Thông báo đơn hàng mới với browser notifications
- ⚡ **Unread Orders**: Đánh dấu và nhấp nháy đơn hàng chưa xem
- 💾 **LocalStorage**: Lưu trạng thái đã xem/chưa xem đơn hàng
- 🔍 **Search**: Tìm kiếm sản phẩm
- 📄 **Pagination**: Phân trang danh sách sản phẩm
- 🐳 **Docker Support**: Sẵn sàng deploy với Docker

### Prerequisites (Yêu cầu hệ thống)
- **.NET SDK 8.0** - [Download](https://dotnet.microsoft.com/download/dotnet/8.0)
- **Node.js 18+** và **npm** - [Download](https://nodejs.org/)
- **Docker** (optional, nếu muốn chạy bằng Docker) - [Download](https://www.docker.com/)

### Getting Started (Bắt đầu)

#### 1. Clone repository
```bash
git clone <https://github.com/tranbao21dthb2/POS_VISNAM.git>
cd POS_VISNAM
```

#### 2. Chạy Backend (API)

**Cách 1: Chạy bằng Docker (Recommended - Port cố định)**
```bash
# Từ thư mục gốc của project
docker build -t pos-visnam .
docker run -d --name pos-visnam -p 8080:8080 \
  -e ASPNETCORE_URLS=http://+:8080 \
  -e ASPNETCORE_ENVIRONMENT=Production \
  pos-visnam
```
Backend sẽ chạy tại:
- HTTP: `http://localhost:8080` (Swagger: `http://localhost:8080/swagger`)

**Lệnh hữu ích:**
```bash
# Xem logs
docker logs -f pos-visnam

# Dừng container
docker stop pos-visnam

# Xóa container
docker rm pos-visnam
```

**Cách 2: Chạy trực tiếp (Local Development)**
```bash
# Từ thư mục gốc của project
dotnet restore
dotnet run --project POS_VISNAM/POS_VISNAM.csproj
```
Backend sẽ chạy tại:
- HTTPS: `https://localhost:7126` (Swagger: `https://localhost:7126/swagger`)
- HTTP: `http://localhost:5036` (Swagger: `http://localhost:5036/swagger`)

**Lưu ý:** Nếu chạy local (Cách 2), cần set biến môi trường cho frontend (xem bên dưới).

#### 3. Chạy Frontend

Mở terminal mới và chạy:
```bash
cd POS_VISNAM/frontend
npm install
npm run dev
```

Frontend sẽ chạy tại `http://localhost:5173` (hoặc port khác nếu 5173 đã được dùng).

**Lưu ý về API URL:**
- **Mặc định:** Frontend kết nối đến `http://localhost:8080` (phù hợp khi chạy Docker)
- **Nếu chạy backend local (không Docker):** Tạo file `.env` trong `POS_VISNAM/frontend/`:
  ```
  VITE_API_BASE_URL=http://localhost:5036
  ```
  Hoặc nếu dùng HTTPS:
  ```
  VITE_API_BASE_URL=https://localhost:7126
  ```

#### 4. Truy cập ứng dụng
- **POS Screen**: `http://localhost:5173/pos`
- **Realtime Orders**: `http://localhost:5173/realtime`
- **API Swagger**: `http://localhost:8080/swagger` (khi dùng Docker) hoặc `http://localhost:5036/swagger` (khi chạy local)

## 🛠️ Tech Stack

### Backend
- **ASP.NET Core 8** - Web API framework
- **SignalR** - Realtime communication
- **Swagger/OpenAPI** - API documentation
- **In-memory storage** - Không cần database (phù hợp cho demo/test)

### Frontend
- **React 19** - UI framework
- **Vite** - Build tool
- **React Router** - Routing
- **@microsoft/signalr** - SignalR client
- **LocalStorage** - Lưu trạng thái đã xem đơn hàng

## 📱 Routes

- `/pos` – Màn hình bán hàng: danh sách sản phẩm, giỏ hàng, thanh toán
- `/realtime` – Màn hình đơn hàng realtime: hiển thị và cập nhật đơn hàng tự động

## 🔄 Realtime Flow

1. User thanh toán ở `/pos` → Gọi `POST /api/orders`
2. Backend lưu đơn hàng vào memory
3. Backend broadcast đơn hàng qua SignalR `OrderCreated` event (`/orderHub`)
4. Trang `/realtime` nhận đơn hàng mới → Tự động cập nhật UI (không cần refresh)
5. Hiển thị notification và đánh dấu đơn hàng chưa xem

## 🔔 Notification & Unread Orders

- **Browser Notification**: Thông báo đơn hàng mới (nếu được phép)
- **Toast Notification**: Thông báo trong UI
- **Unread Badge**: Hiển thị số lượng đơn hàng chưa xem
- **Visual Indicator**: Đơn hàng chưa xem có border đỏ và nhấp nháy
- **Persistent State**: Trạng thái đã xem/chưa xem được lưu trong localStorage

### API Endpoints
- `GET /api/products` – seeded product list
- `GET /api/orders` – all orders
- `POST /api/orders` – create order, body:
```json
{
  "items": [
    { "productId": "guid", "quantity": 2 }
  ]
}
```

### Project Structure
- `Controllers/` – `ProductsController`, `OrdersController`
- `Hubs/` – `OrderHub`
- `Models/` – `Product`, `Order`, `OrderItem`, `CreateOrderRequest`
- `Services/` – `InMemoryStore`
- `frontend/` – React UI (Vite)

## 📋 API Endpoints

### Products
- `GET /api/products` – Lấy danh sách sản phẩm (có seed data sẵn)

### Orders
- `GET /api/orders` – Lấy tất cả đơn hàng
- `POST /api/orders` – Tạo đơn hàng mới

**Request Body:**
```json
{
  "items": [
    { "productId": "guid", "quantity": 2 }
  ]
}
```

**Response:**
```json
{
  "id": "string",
  "items": [
    {
      "productId": "guid",
      "productName": "string",
      "unitPrice": 0,
      "quantity": 0,
      "lineTotal": 0
    }
  ],
  "totalAmount": 0,
  "paidAt": "2025-12-18T15:30:00Z"
}
```

## 📁 Project Structure

```
POS_VISNAM/
├── Controllers/          # API Controllers
│   ├── ProductsController.cs
│   └── OrdersController.cs
├── Hubs/                # SignalR Hubs
│   └── OrderHub.cs
├── Models/              # Data Models
│   ├── Product.cs
│   ├── Order.cs
│   ├── OrderItem.cs
│   └── CreateOrderRequest.cs
├── Services/            # Business Logic
│   └── InMemoryStore.cs
├── frontend/            # React Frontend
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Pos.jsx
│   │   │   └── Realtime.jsx
│   │   ├── api.js
│   │   └── App.jsx
│   └── package.json
├── Dockerfile           # Docker configuration
├── README.md           # This file
└── DEPLOYMENT.md       # Deployment guide
```

## ⚙️ Configuration

### Environment Variables

**Backend (Docker):**
```bash
ASPNETCORE_URLS=http://+:8080
ASPNETCORE_ENVIRONMENT=Production
```

**Frontend:**
Tạo file `.env` trong `POS_VISNAM/frontend/`:
```env
VITE_API_BASE_URL=http://localhost:8080
```

## 🐛 Troubleshooting

### Backend không chạy được
- Kiểm tra .NET SDK 8.0 đã cài đặt: `dotnet --version`
- Kiểm tra port 8080 (hoặc 5036/7126) có bị chiếm không
- Xem logs: `docker logs pos-visnam` (nếu dùng Docker)

### Frontend không kết nối được API
- Kiểm tra backend đang chạy
- Kiểm tra `VITE_API_BASE_URL` trong `.env` file
- Kiểm tra CORS settings trong `Program.cs`
- Mở DevTools (F12) xem lỗi trong Console

### SignalR không hoạt động
- Kiểm tra backend đang chạy
- Kiểm tra connection status badge trên trang `/realtime`
- Xem logs backend để kiểm tra SignalR connection

### Đơn hàng không hiển thị realtime
- Refresh trang `/realtime`
- Kiểm tra SignalR connection status
- Xem browser console để kiểm tra lỗi

## 📝 Notes

- **Data Storage**: Dữ liệu lưu trong memory, sẽ mất khi restart server
- **CORS**: Đã cấu hình mở cho localhost (cần cập nhật cho production)
- **Authentication**: Chưa có authentication (phù hợp cho demo/test)
- **Database**: Chưa có database (có thể thêm SQL Server, PostgreSQL, etc.)

## 🚀 Deployment

Xem file [DEPLOYMENT.md](./DEPLOYMENT.md) để biết cách deploy lên hosting với SSL.

**Tóm tắt:**
- Container chạy HTTP (port 8080)
- SSL được xử lý bởi reverse proxy (nginx, IIS, Cloudflare, etc.)
- Code đã được cấu hình để hoạt động với reverse proxy
- Hỗ trợ các platform: Azure, AWS, Google Cloud, Railway, Render, Fly.io, etc.

## 📄 License

This project is for demonstration purposes.

## 👤 Author

POS Việt Nam - Simple POS System Demo

### Deployment (Deploy lên Production)

Xem file [DEPLOYMENT.md](./DEPLOYMENT.md) để biết cách deploy lên hosting với SSL.

**Tóm tắt:**
- Container chạy HTTP (port 8080)
- SSL được xử lý bởi reverse proxy (nginx, IIS, Cloudflare, etc.)
- Code đã được cấu hình để hoạt động với reverse proxy
- Hỗ trợ các platform: Azure, AWS, Google Cloud, Railway, Render, Fly.io, etc.

