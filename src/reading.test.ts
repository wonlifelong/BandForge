import {test,expect} from 'vitest'
import {blankSheet,checkAnswer,verifiedEvidence,importQuestions,remainingTime,demoQuestions,parseAnalysis,fields} from './reading'
test('mark only against supplied keys and enforce word limits',()=>{expect(checkAnswer(demoQuestions[0],'true')).toBe('correct');expect(checkAnswer({...demoQuestions[0],key:''},'True')).toBe('uncertain');expect(checkAnswer(demoQuestions[1],'two words')).toBe('word limit')})
test('evidence must actually appear in passage',()=>{expect(verifiedEvidence('actual passage','An actual passage exists.')).toBe(true);expect(verifiedEvidence('invented quote','actual passage')).toBe(false)})
test('question import validates types and keys',()=>{expect(importQuestions(JSON.stringify(demoQuestions))).toHaveLength(2);expect(()=>importQuestions('[{"type":"invented"}]')).toThrow()})
test('timer derives elapsed time and never becomes negative',()=>{expect(remainingTime({...blankSheet,remaining:60,startedAt:1000},31000)).toBe(30);expect(remainingTime({...blankSheet,remaining:60,startedAt:1000},100000)).toBe(0)})
test('analysis filters invented grammatical spans',()=>{const a=parseAnalysis(JSON.stringify({fields:{'Main clause':'Birds fly'},components:[{text:'Birds',kind:'subject'},{text:'invented',kind:'object'}]}),'Birds fly.','demo');expect(a.components).toHaveLength(1);expect(Object.keys(a.fields)).toHaveLength(fields.length)})
