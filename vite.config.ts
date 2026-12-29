import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
export default defineConfig({base:process.env.BANDFORGE_PAGES==="1"?"/BandForge/":"/",plugins:[react()],test:{include:['src/**/*.test.ts']},server:{proxy:{'/api':'http://127.0.0.1:8787'}}})


