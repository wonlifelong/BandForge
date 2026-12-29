import {test,expect,vi} from 'vitest'
import {begin,tick,advance,question,localAssessment,microphoneMessage,requestVoice} from './speaking'
test('full examination transitions and timing',()=>{let s=begin('full');expect(s.remaining).toBe(270);s=tick(s,270);expect(s.phase).toBe('prepare');expect(s.remaining).toBe(60);s=tick(s,60);expect(s.phase).toBe('part2');expect(s.remaining).toBe(120);s=tick(s,120);expect(s.phase).toBe('followup');s=advance(s);expect(s.phase).toBe('part3');expect(tick(s,270).phase).toBe('finished')})
test('targeted and free modes are independent',()=>{expect(begin('targeted',2).phase).toBe('prepare');expect(advance(advance(advance(begin('targeted',2)))).phase).toBe('finished');expect(begin('free').phase).toBe('practice');expect(question(begin('free'),0,'','gardening')).toContain('gardening')})
test('assessment does not infer pronunciation',()=>{expect(localAssessment([{role:'candidate',text:'I enjoy reading.',at:5}])).toContain('Pronunciation: unavailable')})
test('microphone errors are actionable',()=>{expect(microphoneMessage(new DOMException('Denied','NotAllowedError'))).toContain('permission denied')})
test('provider error gives usable fallback message',async()=>{vi.stubGlobal('fetch',vi.fn().mockResolvedValue({ok:false,status:503}));try{await expect(requestVoice('question',{})).rejects.toThrow('Continue locally')}finally{vi.unstubAllGlobals()}})
