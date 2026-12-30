import {chromium} from '@playwright/test'
import {createServer} from '../server.mjs'
import {createService,config} from '../ai-provider.mjs'
import {randomBytes} from 'node:crypto'
const token=randomBytes(32).toString('hex')
process.env.IELTSFORGE_PAIRING_TOKEN=token
const server=createServer(createService(config({AI_PROVIDER:'mock'})))
await new Promise(r=>server.listen(0,'127.0.0.1',r))
const browser=await chromium.launch({channel:'msedge',headless:true})
try{
 const page=await browser.newPage();page.on("requestfailed",r=>console.log("Request failed",new URL(r.url()).pathname,r.failure()?.errorText));page.on("console",m=>{if(m.type()==="error")console.log(m.text())})
 const cdp=await browser.newBrowserCDPSession();const {browserContextIds}=await cdp.send('Target.getBrowserContexts');await cdp.send('Browser.grantPermissions',{origin:'https://wonlifelong.github.io',permissions:['loopbackNetwork','localNetworkAccess','localNetwork'],browserContextId:browserContextIds[0]})
 await page.goto('https://wonlifelong.github.io/IELTSForge/')
 await page.getByRole('button',{name:'Settings',exact:true}).click()
 await page.getByLabel('Local backend URL').fill('http://127.0.0.1:'+server.address().port)
 await page.getByLabel('Pairing token').fill(token)
 await page.getByRole('button',{name:'Connect local backend'}).click()
 await page.getByText('Capabilities: text, structured',{exact:true}).waitFor({timeout:12000})
 await page.locator('select').filter({has:page.getByRole('option',{name:'Configured backend'})}).selectOption('real')
 await page.getByRole('button',{name:'AI Tutor',exact:true}).click()
 await page.getByPlaceholder('Ask about an IELTS skill or study strategy').fill('Explain how to practise.')
 page.once('dialog',dialog=>dialog.accept())
 await page.getByRole('button',{name:'Ask tutor'}).click()
 await page.getByText('Mock response: practice guidance only; no assessment or score.',{exact:true}).waitFor({timeout:12000})
 console.log('Live Pages → paired loopback backend → mock text response passed.')
}finally{await browser.close();await new Promise(r=>server.close(r))}


