# Deployment Guide (Hướng dẫn Deploy)

## Production Deployment với SSL

Ứng dụng này được thiết kế để chạy **HTTP trong container** và **SSL được xử lý bởi reverse proxy** (nginx, IIS, Cloudflare, etc.). Đây là cách phổ biến và an toàn nhất.

## Kiến trúc Production

```
Internet (HTTPS)
    ↓
Reverse Proxy (nginx/IIS/Cloudflare) - Xử lý SSL
    ↓
Docker Container (HTTP only) - Port 8080
```

## Các phương án Deploy

### 1. Docker + nginx (Recommended cho Linux)

**nginx.conf:**
```nginx
server {
    listen 80;
    listen 443 ssl;
    server_name yourdomain.com;

    ssl_certificate /path/to/certificate.crt;
    ssl_certificate_key /path/to/private.key;

    location / {
        proxy_pass http://localhost:8080;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

**Docker command:**
```bash
docker run -d --name pos-visnam -p 8080:8080 \
  -e ASPNETCORE_URLS=http://+:8080 \
  -e ASPNETCORE_ENVIRONMENT=Production \
  pos-visnam
```

### 2. Docker + IIS (Windows Server)

1. Cài đặt IIS với URL Rewrite và ARR (Application Request Routing)
2. Cấu hình reverse proxy từ HTTPS → `http://localhost:8080`
3. Chạy Docker container trên port 8080

### 3. Cloud Platforms

#### Azure Container Instances / App Service
- Container chạy HTTP trên port 8080
- Azure tự động xử lý SSL termination
- Cấu hình environment variable: `ASPNETCORE_URLS=http://+:8080`

#### AWS ECS / Fargate
- Sử dụng Application Load Balancer (ALB) với SSL certificate
- ALB forward HTTP đến container port 8080
- Container chỉ cần chạy HTTP

#### Google Cloud Run
- Cloud Run tự động xử lý SSL
- Container chỉ cần expose port 8080 (HTTP)
- Set environment: `ASPNETCORE_URLS=http://+:8080`

#### Railway / Render / Fly.io
- Các platform này tự động xử lý SSL
- Chỉ cần đảm bảo container expose port 8080
- Set environment: `ASPNETCORE_URLS=http://+:8080`

### 4. Docker Compose (Production)

**docker-compose.yml:**
```yaml
version: '3.8'

services:
  api:
    build: .
    container_name: pos-visnam
    ports:
      - "8080:8080"
    environment:
      - ASPNETCORE_URLS=http://+:8080
      - ASPNETCORE_ENVIRONMENT=Production
    restart: unless-stopped

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - api
    restart: unless-stopped
```

## Environment Variables

### Development
```bash
ASPNETCORE_ENVIRONMENT=Development
ASPNETCORE_URLS=http://+:8080
```

### Production
```bash
ASPNETCORE_ENVIRONMENT=Production
ASPNETCORE_URLS=http://+:8080
```

## Frontend Configuration

Khi deploy frontend, cập nhật API URL trong file `.env.production`:

```
VITE_API_BASE_URL=https://yourdomain.com
```

Hoặc nếu frontend và backend cùng domain:
```
VITE_API_BASE_URL=/api
```

## Lưu ý quan trọng

1. **Container chỉ chạy HTTP**: Không cần certificate trong container
2. **Reverse proxy xử lý SSL**: SSL termination ở tầng reverse proxy
3. **Forwarded Headers**: Code đã được cấu hình để nhận đúng thông tin từ reverse proxy
4. **CORS**: Cập nhật CORS origins trong `Program.cs` để cho phép domain production

## CORS Configuration cho Production

Sửa trong `Program.cs`:

```csharp
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
        policy.WithOrigins(
            "https://yourdomain.com",
            "https://www.yourdomain.com")
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials());
});
```

## Health Check

Thêm health check endpoint (optional):

```csharp
app.MapGet("/health", () => Results.Ok(new { status = "healthy" }));
```

## Monitoring & Logging

- Sử dụng logging built-in của ASP.NET Core
- Có thể tích hợp với Application Insights, CloudWatch, etc.
- Logs sẽ xuất ra console (stdout) trong container

## Backup & Restore

- Data hiện tại là in-memory, sẽ mất khi restart
- Để persist data, cần thêm database (SQL Server, PostgreSQL, etc.)
- Xem thêm trong phần "Future Improvements"

