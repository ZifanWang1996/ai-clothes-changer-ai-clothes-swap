import {chromium} from 'playwright'
import sharp from 'sharp'
const browser=await chromium.launch()
try{
 const p=await browser.newPage();await p.goto(process.env.SHIPSITE_URL,{waitUntil:'networkidle'})
 await p.setInputFiles('#person','public/model.jpg');await p.setInputFiles('#garment','public/shirt.jpg');await p.waitForSelector('.pair>div:nth-child(2) .still img');await p.waitForSelector('.outline');await p.click('[data-tool-primary]')
 const pending=p.waitForEvent('download');await p.click('.finished .save');const img=sharp(await (await pending).path());const {width,height,format}=await img.metadata()
 const report=(name,value,ok,unit,detail)=>{console.log('MEASURE '+JSON.stringify({name,value,ok,unit,detail}));if(!ok)process.exitCode=1}
 report('PNG dimensions',width*height,format==='png'&&width===900&&height===1125,'pixels',`${width}x${height}`)
 const src=await sharp('public/model.jpg').removeAlpha().raw().toBuffer(),dst=await img.removeAlpha().raw().toBuffer()
 let changed=0,outside=0
 for(let i=0;i<dst.length;i+=3)if(Math.abs(dst[i]-src[i])+Math.abs(dst[i+1]-src[i+1])+Math.abs(dst[i+2]-src[i+2])>60){changed++;if(i<width*height*.75)outside++}
 report('torso changes',changed,changed>40000&&changed<400000,'pixels','40k–400k affected');report('face preservation',outside,outside<100,'pixels','under 100 changes in top quarter')
}finally{await browser.close()}
