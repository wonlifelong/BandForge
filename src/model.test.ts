import {test,expect} from 'vitest'
import 'fake-indexeddb/auto'
import {initial,loadState,saveState,words,resourceKind,feedback} from './model'
test('word count',()=>{expect(words('  one   two\nthree ')).toBe(3);expect(words('')).toBe(0)})
test('resource types',()=>{expect(resourceKind('abc.PDF')).toBe('PDF');expect(resourceKind('abc.exe')).toBeUndefined()})
test('offline feedback and empty input',async()=>{expect(await feedback('mock','writing','An essay')).toContain('Mock feedback');await expect(feedback('mock','writing',' ')).rejects.toThrow()})
test('persists workspace and binary resources',async()=>{await saveState({...initial,target:8,resources:[{id:'1',kind:'TXT',name:'notes.txt',blob:new Blob(['hello']),created:'now'}]});const data=await loadState();expect(data.target).toBe(8);expect(data.resources[0].blob.size).toBe(5)})
import {daysUntil,dueWords,totalMinutes} from './model'
test('dashboard metrics derive only from actual records',()=>{
 expect(totalMinutes(initial)).toBe(0)
 expect(dueWords(initial)).toEqual([])
 const state={...initial,history:[{id:'1',skill:'Reading' as const,title:'practice',date:'2026-01-01',duration:120}],vocabulary:[{id:'1',word:'word',meaning:'meaning',due:'2026-01-01',reviews:0}]}
 expect(totalMinutes(state)).toBe(2)
 expect(dueWords(state,new Date('2026-01-02'))).toHaveLength(1)
 expect(daysUntil('2026-01-05',new Date(2026,0,1))).toBe(4)
})
