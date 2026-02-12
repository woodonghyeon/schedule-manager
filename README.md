# Schedule Manager

IBM x3650 M4 서버에서 구동되는 경량 일정 관리 앱입니다. PWA(Progressive Web App)로 개발되어 웹과 모바일에서 모두 사용 가능합니다.

## 기능

- 📅 **캘린더 뷰**: 월/주/일 단위 보기
- 📝 **일정 관리**: 추가, 수정, 삭제
- 🔔 **푸시 알림**: 일정 알림 (브라우저 푸시)
- 📱 **PWA 지원**: 홈 화면에 설치 가능
- 🌐 **반응형**: 모바일/데스크톱 모두 지원
- 💾 **오프라인 지원**: Service Worker 캐싱

## 기술 스택

- **Frontend**: React + TypeScript + Vite + Tailwind CSS + shadcn/ui
- **Backend**: Node.js + Express
- **Database**: SQLite (경량, 서버 리소스 절약)
- **Push**: Web Push API

## 개발 환경 설정

```bash
# 의존성 설치
npm run install:all

# 개발 서버 실행 (프론트엔드 + 백엔드)
npm run dev
```

- 프론트엔드: http://localhost:5173
- 백엔드 API: http://localhost:3001

## 빌드

```bash
# 프로덕션 빌드
npm run build

# 빌드된 파일은 dist/ 폴더에 생성됨
```

## 배포

자세한 내용은 [DEPLOY.md](DEPLOY.md)를 참조하세요.

### 간단 배포 요약

```bash
# 서버에 파일 업로드 후
cd /var/www/schedule-manager

# 서버 의존성 설치
cd server && npm install

# 환경 변수 설정
cp .env.example .env
# VAPID 키 생성 및 .env에 추가
npx web-push generate-vapid-keys

# PM2로 실행
pm2 start server.js --name schedule-manager
pm2 save
pm2 startup

# nginx 설정 후 재시작
systemctl restart nginx
```

## 프로젝트 구조

```
schedule-manager/
├── src/                    # 프론트엔드 소스
│   ├── components/         # React 컴포넌트
│   │   ├── calendar/       # 캘린더 관련 컴포넌트
│   │   └── ui/             # shadcn/ui 컴포넌트
│   ├── hooks/              # Custom hooks
│   ├── lib/                # 유틸리티 함수
│   ├── types/              # TypeScript 타입
│   └── App.tsx             # 메인 앱
├── server/                 # 백엔드
│   ├── server.js           # Express 서버
│   ├── package.json
│   └── .env.example
├── public/                 # 정적 파일
│   ├── icons/              # PWA 아이콘
│   ├── manifest.json       # PWA 매니페스트
│   └── sw.js               # Service Worker
├── dist/                   # 빌드 출력 (생성됨)
├── DEPLOY.md               # 배포 가이드
└── README.md               # 이 파일
```

## 라이선스

MIT
