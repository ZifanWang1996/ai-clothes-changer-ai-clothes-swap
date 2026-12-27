export type Fit = {x:number,y:number,width:number,height:number,waist:number,tilt:number,threshold:number}
export const initial:Fit={x:50,y:31,width:62,height:47,waist:90,tilt:0,threshold:38}
export async function decode(url:string){const image=new Image();image.src=url;await image.decode();if(!image.naturalWidth)throw Error();return image}
function surface(w:number,h:number){const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');if(!ctx)throw Error();return ctx}
// Edge-connected matte: preserve enclosed prints, including white lettering.
function matte(image:HTMLImageElement,threshold:number):{canvas:HTMLCanvasElement,l:number,t:number,w:number,h:number}{
 const scale=Math.min(1,2000/Math.max(image.naturalWidth,image.naturalHeight)),w=Math.max(1,Math.round(image.naturalWidth*scale)),h=Math.max(1,Math.round(image.naturalHeight*scale)),n=w*h
 const ctx=surface(w,h);ctx.drawImage(image,0,0,w,h);const frame=ctx.getImageData(0,0,w,h),d=frame.data
 const queue=new Uint32Array(n),seen=new Uint8Array(n);let end=0
 const palette=[0,w-1,n-w,n-1].map(i=>d.slice(i*4,i*4+4))
 function add(i:number){if(seen[i])return;seen[i]=1;const p=i*4;if(d[p+3]<20||palette.some(c=>c[3]>200&&Math.max(Math.abs(c[0]-d[p]),Math.abs(c[1]-d[p+1]),Math.abs(c[2]-d[p+2]))<threshold)){queue[end++]=i;d[p+3]=0}}
 for(let x=0;x<w;x++){add(x);add(n-1-x)}for(let y=0;y<h;y++){add(y*w);add(y*w+w-1)}
 for(let k=0;k<end;k++){const i=queue[k];if(i%w)add(i-1);if(i%w<w-1)add(i+1);if(i>=w)add(i-w);if(i<n-w)add(i+w)}
 if(end>n*.985&&threshold)return matte(image,0)
 let l=w,r=0,t=h,b=0
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(d[(y*w+x)*4+3]){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)}}
 if(l>r)throw Error();ctx.putImageData(frame,0,0);return {canvas:ctx.canvas,l,t,w:r-l+1,h:b-t+1}
}
export async function compose(person:HTMLImageElement,garment:HTMLImageElement,f:Fit,step:(n:number)=>void){
 const pause=()=>new Promise(resolve=>setTimeout(resolve,40));await pause();const m=matte(garment,f.threshold);step(2);await pause()
 const w=person.naturalWidth,h=person.naturalHeight,ctx=surface(w,h);ctx.drawImage(person,0,0);ctx.translate(w*f.x/100,h*f.y/100);ctx.rotate(f.tilt*Math.PI/180)
 const length=Math.round(h*f.height/100)
 // Horizontal mesh strips follow independently sized shoulder and waist lines.
 for(let y=0;y<length;y++){const u=y/length,s=u*u*(3-2*u),width=w*f.width/100*(1+(f.waist/100-1)*s);ctx.drawImage(m.canvas,m.l,m.t+u*m.h,m.w,m.h/length,-width/2,y,width,1.35)}
 step(3);await pause();return new Promise<string>((resolve,reject)=>ctx.canvas.toBlob(blob=>blob?resolve(URL.createObjectURL(blob)):reject(Error()),'image/png'))
}
