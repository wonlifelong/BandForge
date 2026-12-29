import {defineConfig} from '@playwright/test'
export default defineConfig({testDir:'./e2e',testIgnore:'**/pages-offline.spec.ts',use:{baseURL:'http://127.0.0.1:8787',channel:'msedge',serviceWorkers:'block'},webServer:{command:'npm start',url:'http://127.0.0.1:8787',reuseExistingServer:true}})

