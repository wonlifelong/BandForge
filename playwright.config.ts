import {defineConfig} from '@playwright/test'
export default defineConfig({testDir:'./e2e',testIgnore:'**/pages-offline.spec.ts',use:{baseURL:'http://127.0.0.1:43177',channel:'msedge'},webServer:{command:'npm run dev -- --host 127.0.0.1 --strictPort --port 43177',url:'http://127.0.0.1:43177',reuseExistingServer:true}})


