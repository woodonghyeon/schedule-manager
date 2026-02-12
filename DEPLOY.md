# Schedule Manager - 배포 가이드

## IBM x3650 M4 + Rocky Linux 8.1 + nginx 환경

### 1. 시스템 요구사항

- Rocky Linux 8.1
- Node.js 18+ 
- nginx
- PM2 (프로세스 관리)

### 2. Node.js 설치

```bash
# NodeSource 저장소 추가
curl -fsSL https://rpm.nodesource.com/setup_20.x | bash -

# Node.js 설치
dnf install -y nodejs

# 버전 확인
node -v
npm -v
```

### 3. PM2 설치

```bash
npm install -g pm2
```

### 4. 애플리케이션 배포

```bash
# 프로젝트 디렉토리 생성
mkdir -p /var/www/schedule-manager
cd /var/www/schedule-manager

# 파일 업로드 (빌드된 파일과 server 폴더)
# - dist/ (빌드된 프론트엔드)
# - server/ (백엔드)

# 서버 의존성 설치
cd server
npm install

# 환경 변수 설정
cp .env.example .env
# .env 파일 편집 (VAPID 키 생성 필요)
```

### 5. VAPID 키 생성 (푸시 알림용)

```bash
cd /var/www/schedule-manager/server
npx web-push generate-vapid-keys

# 생성된 키를 .env 파일에 추가
```

### 6. PM2로 서버 실행

```bash
# 서버 시작
pm2 start server.js --name schedule-manager

# PM2 설정 저장
pm2 save

# 부팅 시 자동 시작 설정
pm2 startup systemd
```

### 7. nginx 설정

```bash
# 설정 파일 생성
vi /etc/nginx/conf.d/schedule-manager.conf
```

```nginx
server {
    listen 80;
    server_name your-domain.com;  # 또는 서버 IP

    # 프론트엔드 정적 파일
    location / {
        root /var/www/schedule-manager/dist;
        try_files $uri $uri/ /index.html;
        
        # 캐싱 설정
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }

    # API 프록시
    location /api/ {
        proxy_pass http://localhost:3001/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # 타임아웃 설정
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    # Service Worker (캐싱 방지)
    location /sw.js {
        root /var/www/schedule-manager/dist;
        add_header Cache-Control "no-cache, no-store, must-revalidate";
        add_header Pragma "no-cache";
        expires 0;
    }
}
```

```bash
# nginx 설정 테스트
nginx -t

# nginx 재시작
systemctl restart nginx
```

### 8. 방화벽 설정

```bash
# HTTP/HTTPS 포트 개방
firewall-cmd --permanent --add-service=http
firewall-cmd --permanent --add-service=https
firewall-cmd --reload
```

### 9. SSL 인증서 설정 (Let's Encrypt)

```bash
# certbot 설치
dnf install -y certbot python3-certbot-nginx

# 인증서 발급
certbot --nginx -d your-domain.com

# 자동 갱신 테스트
certbot renew --dry-run
```

### 10. 업데이트 방법

```bash
cd /var/www/schedule-manager

# 새 버전 업로드 후

# 프론트엔드 빌드 (필요시)
npm run build

# 서버 재시작
pm2 restart schedule-manager

# nginx 재시작 (필요시)
systemctl restart nginx
```

### 11. 로그 확인

```bash
# PM2 로그
pm2 logs schedule-manager

# nginx 로그
tail -f /var/log/nginx/access.log
tail -f /var/log/nginx/error.log
```

### 12. 문제 해결

#### 502 Bad Gateway
- Node.js 서버가 실행 중인지 확인: `pm2 status`
- 포트 3001이 열린지 확인: `netstat -tlnp | grep 3001`

#### 푸시 알림이 작동하지 않음
- VAPID 키가 올바르게 설정되었는지 확인
- 브라우저 알림 권한이 허용되었는지 확인
- Service Worker가 등록되었는지 확인 (개발자 도구 > Application)

#### PWA 설치가 안됨
- manifest.json이 올바르게 로드되는지 확인
- HTTPS가 활성화되어 있는지 확인
- Service Worker가 활성화되어 있는지 확인

### 13. 백업

```bash
# 데이터베이스 백업
cp /var/www/schedule-manager/server/schedule.db /backup/schedule-$(date +%Y%m%d).db

# 자동 백업 설정 (crontab)
0 2 * * * cp /var/www/schedule-manager/server/schedule.db /backup/schedule-$(date +\%Y\%m\%d).db
```
