import {test,expect} from 'vitest'
import {initial} from './model'
import {importResources,searchResources,removeResource,backup,restore} from './resources'
test('import, deduplicate, organize, delete and restore binary resources',async()=>{
 const f=new File(['original notes'],'study.txt',{type:'text/plain'})
 const result=await importResources([f,f,new File(['x'],'bad.exe')],[])
 expect(result.added).toHaveLength(1)
 expect(result.duplicates).toBe(1)
 expect(result.unsupported).toBe(1)
 const r={...result.added[0],folder:'IELTS/Reading',collection:'Personal',book:'My book',test:'2',tags:['practice'],opened:new Date().toISOString(),bookmarked:true}
 expect(searchResources([r],'practice','IELTS','TXT',true)).toEqual([r])
 const restored=restore(await backup({...initial,resources:[r]}))
 expect(await restored.resources[0].blob.text()).toBe('original notes')
 expect(restored.resources[0].test).toBe('2')
 expect(removeResource(restored.resources,r.id)).toEqual([])
 expect(()=>restore('{}')).toThrow()
})
import {validFile} from './resources'
test('reject spoofed PDF and audio, accept real headers',async()=>{
 expect(await validFile(new Blob(['not a PDF']),'PDF')).toBe(false)
 expect(await validFile(new Blob(['not audio']),'WAV')).toBe(false)
 expect(await validFile(new Blob(['%PDF-1.7\n']),'PDF')).toBe(true)
 expect(await validFile(new Blob(['RIFF0000WAVE']),'WAV')).toBe(true)
})
test('large local files have bounded signature inspection',async()=>{
 const file=new Blob(['%PDF-1.7\n',new Uint8Array(20*1024*1024)])
 expect(await validFile(file,'PDF')).toBe(true)
})
