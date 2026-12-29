import {test,expect} from '@playwright/test'
function originalPdf(){
 const objects=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>','<< /Type /Page /Parent 2 0 R /MediaBox [0 0 300 200] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>']
 const stream='BT /F1 16 Tf 25 150 Td (Original garden study passage.) Tj ET'
 objects.push('<< /Length '+stream.length+' >>\nstream\n'+stream+'\nendstream')
 let pdf='%PDF-1.4\n';const offsets=[0]
 for(let i=0;i<objects.length;i++){offsets.push(pdf.length);pdf+=(i+1)+' 0 obj\n'+objects[i]+'\nendobj\n'}
 const xref=pdf.length;pdf+='xref\n0 '+offsets.length+'\n0000000000 65535 f \n'+offsets.slice(1).map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n'
 return Buffer.from(pdf,'ascii')
}
test('public PDF render, bookmark, backup and restore',async({page})=>{
 await page.goto('./')
 await page.getByRole('button',{name:'Resource library',exact:true}).click()
 await page.locator('input[aria-label="Import resources"]').setInputFiles({name:'original.pdf',mimeType:'application/pdf',buffer:originalPdf()})
 await expect(page.locator('strong').getByText('original.pdf',{exact:true})).toBeVisible()
 await page.getByRole('button',{name:'Open',exact:true}).click()
 await expect(page.locator('.textLayer')).toContainText('Original garden study passage.',{timeout:20000})
 await expect.poll(()=>page.locator('.pdf-stack canvas').evaluate(c=>(c as HTMLCanvasElement).width)).toBeGreaterThan(0)
 await page.getByRole('button',{name:'Bookmark page',exact:true}).click()
 await expect(page.getByRole('button',{name:'Unbookmark page',exact:true})).toBeVisible()
 await page.getByRole('button',{name:'Resource library',exact:true}).click()
 const downloadPromise=page.waitForEvent('download')
 await page.getByRole('button',{name:'Export backup',exact:true}).click()
 const download=await downloadPromise
 const path=await download.path()
 expect(path).toBeTruthy()
 page.once('dialog',d=>d.accept())
 await page.getByRole('button',{name:'Delete',exact:true}).click()
 await expect(page.getByText('No matching files.')).toBeVisible()
 page.once('dialog',d=>d.accept())
 await page.locator('input[type=file][accept=".json"]').setInputFiles(path!)
 await expect(page.locator('strong').getByText('original.pdf',{exact:true})).toBeVisible()
 await page.getByRole('button',{name:'Open',exact:true}).click()
 await expect(page.getByRole('button',{name:'Unbookmark page',exact:true})).toBeVisible()
})


