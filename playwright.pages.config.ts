import {defineConfig} from '@playwright/test'
export default defineConfig({testDir:'./e2e',use:{baseURL:'https://wonlifelong.github.io/BandForge/',channel:'msedge',serviceWorkers:'block'}})
