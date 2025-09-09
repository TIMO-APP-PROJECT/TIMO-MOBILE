# TIMO 웹뷰 앱

React Native + Expo로 제작된 웹뷰 기반 모바일 앱

## 🚀 빠른 시작

### 필수 요구사항

- **Node.js**: 20.x 이상
- **npm**: 10.x 이상

```bash
# Node 버전 확인 (20.x 권장)
node --version

# NVM 사용시 버전 자동 설정
nvm use
```

### 설치 및 실행

```bash
# 의존성 설치
npm install

# 개발 서버 시작
npm start

# 플랫폼별 실행
npm run web      # 웹 브라우저
npm run android  # 안드로이드
npm run ios      # iOS (Mac만)
```

### Expo Go로 실행

1. 스마트폰에 **Expo Go** 앱 설치
2. `npm start` 실행 후 QR 코드 스캔 or 링크 복붙 후 브라우저로 연결

## 📱 시뮬레이터 사용법

### iOS 시뮬레이터 (Mac)

- **개발자 메뉴**: `Cmd + D`
- **새로고침**: `Cmd + R`
- **디버거 연결**: `Cmd + M`

### 웹 브라우저

- **새로고침**: `Cmd + R` / `Ctrl + R`
- **개발자 도구**: `F12`

## ⚙️ 개발 도구

```bash
# 코드 린팅
npm run lint

# 자동 수정
npm run lint:fix

# 코드 포맷팅
npm run format
```
