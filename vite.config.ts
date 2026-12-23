import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages 배포 시 어떤 저장소 이름에서도 동작하도록 상대 경로 사용
export default defineConfig({
  base: './',
  plugins: [react()],
})
