import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
const [phase,profile]=process.argv.slice(2)
const context=await chromium.launchPersistentContext(profile,{channel:'msedge',headless:true})
try{
 const page=context.pages()[0]
 const old=phase==='old'
 await page.goto('https://wonlifelong.github.io/'+(old?'BandForge':'IELTSForge')+'/')
 if(!old)assert.match(await page.title(),/IELTSForge/)
 await page.getByRole('heading',{name:'Make progress, one skill at a time.'}).waitFor({timeout:20000})
 await page.getByRole('button',{name:'Vocabulary',exact:true}).click()
 if(old){await page.getByLabel('Word',{exact:true}).fill('migration');await page.getByLabel('Meaning',{exact:true}).fill('Moving without losing records');await page.getByRole('button',{name:'Add word'}).click()}
 await page.getByText('migration',{exact:true}).waitFor()
 await page.getByRole('button',{name:'Resource library',exact:true}).click()
 if(old){await page.locator('input[aria-label="Import resources"]').setInputFiles({name:'migration-original.txt',mimeType:'text/plain',buffer:Buffer.from('Original personal passage for rename verification.')})}
 await page.locator('strong').getByText('migration-original.txt',{exact:true}).waitFor()
 await page.getByRole('button',{name:'Open',exact:true}).click()
 await page.getByText('Original personal passage for rename verification.',{exact:true}).waitFor()
 await page.getByRole('button',{name:'Writing',exact:true}).click()
 const essay=page.getByPlaceholder('Write your essay here…')
 if(old){await essay.fill('My saved essay before the project rename.');await page.getByRole('button',{name:'Save session'}).click()}
 else assert.equal(await essay.inputValue(),'My saved essay before the project rename.')
 await page.reload();await page.getByRole('button',{name:'Writing',exact:true}).click()
 assert.equal(await essay.inputValue(),'My saved essay before the project rename.')
 console.log(phase+' origin data verification passed.')
}finally{await context.close()}
