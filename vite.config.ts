import {defineConfig} from 'vitest/config'
import react from '@vitejs/plugin-react'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
export default defineConfig({
 base:(process.env.IELTSFORGE_PAGES||process.env.BANDFORGE_PAGES)==='1'?'/IELTSForge/':'/',
 plugins:[react(),{
  name:'ieltsforge-offline-assets',
  generateBundle(_options,bundle){
   const assets=Object.keys(bundle).filter(name=>name.startsWith('assets/')).sort()
   const version=createHash('sha256').update(assets.join('\n')).digest('hex').slice(0,16)
   this.emitFile({type:'asset',fileName:'offline-assets.json',source:JSON.stringify({version,assets})}); this.emitFile({type:'asset',fileName:'sw.js',source:readFileSync('public/sw.js','utf8')+'\n// Offline build '+version})
  }
 }],
 test:{include:['src/**/*.test.ts']},
 server:{proxy:{'/api':'http://127.0.0.1:8787'}}
})

