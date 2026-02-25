import { defineConfig } from '@apps-in-toss/web-framework/config';

export default defineConfig({
  appName: 'wq-ev-subsidy',
  brand: {
    displayName: '전기차 보조금 찾기', // 화면에 노출될 앱의 한글 이름으로 바꿔주세요.
    primaryColor: '#3182F6', // 화면에 노출될 앱의 기본 색상으로 바꿔주세요.
    icon: 'https://static.toss.im/appsintoss/8211/856c2647-7052-492e-924a-55466d8ad776.png', // 화면에 노출될 앱의 아이콘 이미지 주소로 바꿔주세요.
  },
  web: {
    host: '172.20.10.2', // 앱 내 웹뷰에 사용될 host
    port: 5173,
    commands: {
      dev: 'vite', // 개발 모드 실행
      build: 'tsc -b && vite build', // 빌드 명령어
    },
  },
  permissions: [],
});

