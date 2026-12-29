import {test,expect} from 'vitest'
import {initial} from './model'
import {rate,ratings,dailyPlan,mistake,readingRecords,measured,reviewStats} from './memory'
import {blankSheet,demoQuestions} from './reading'
test('FSRS persists real cards and review history through JSON',async()=>{const now=new Date('2026-01-01T00:00:00Z');const first=await rate({},ratings[2],now);expect(first.reviewHistory).toHaveLength(1);expect(new Date(first.due).getTime()).toBeGreaterThan(now.getTime());const restored=JSON.parse(JSON.stringify(first));const second=await rate(restored,ratings[0],new Date(first.due));expect(second.reviewHistory).toHaveLength(2);expect(second.card.reps).toBe(2)})
test('daily planner respects workload, priorities and time cap',()=>{const plan=dailyPlan({...initial,learner:{...initial.learner,dailyMinutes:15,workload:'intensive',priorities:['Writing']}});expect(plan.reduce((n,t)=>n+t.minutes,0)).toBe(15);expect(plan[0].title).toContain('Writing')})
test('due reviews are prioritized',()=>{const plan=dailyPlan({...initial,mistakes:[mistake('Reading','Example')]});expect(plan[0].title).toContain('Review')})
test('reading results produce measured accuracy and cross-module mistakes',()=>{const result=readingRecords({...blankSheet,questions:demoQuestions,answers:{'demo-1':'True','demo-2':'wrong answer'}});expect(result.attempts).toHaveLength(2);expect(result.mistakes).toHaveLength(1);expect(measured({...initial,attempts:result.attempts},'Reading').accuracy).toBe(50);expect(measured(initial,'Speaking').accuracy).toBeUndefined();expect(reviewStats(initial).reviews).toBe(0)})
