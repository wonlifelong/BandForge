import {defineConfig} from '@playwright/test'
export default defineConfig({testDir:'./e2e',workers:1,use:{baseURL:'https://wonlifelong.github.io/IELTSForge/',channel:'msedge',serviceWorkers:'block'}})

