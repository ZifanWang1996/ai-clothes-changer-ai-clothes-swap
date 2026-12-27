export type Fit = {x:number,y:number,width:number,height:number,waist:number,tilt:number,threshold:number}
export const initial:Fit={x:50,y:31,width:62,height:47,waist:100,tilt:0,threshold:38}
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
 if(end>n*.985&&threshold)return matte(image,Math.floor(threshold/2))
 let l=w,r=0,t=h,b=0
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(d[(y*w+x)*4+3]){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)}}
 if(l>r)throw Error();ctx.putImageData(frame,0,0);return {canvas:ctx.canvas,l,t,w:r-l+1,h:b-t+1}
}
export async function compose(person:HTMLImageElement,garment:HTMLImageElement,f:Fit,step:(n:number)=>void){
 const pause=()=>new Promise(resolve=>setTimeout(resolve,40));await pause();const m=matte(garment,f.threshold);step(2);await pause()
 const w=person.naturalWidth,h=person.naturalHeight,ctx=surface(w,h);ctx.drawImage(person,0,0);
 const length=Math.max(1,Math.round(h*f.height/100)),span=w*f.width/100
 const cx=w*f.x/100,top=h*f.y/100
 // Measure the old light shirt in garment coordinates. Reject uniform walls
 // and weak matches; never infer a silhouette from the entire photograph.
 const scale=Math.min(1,900/Math.max(length,span)),W=Math.ceil(span*scale),H=Math.ceil(length*scale)
 const probe=surface(W,H),angle=f.tilt*Math.PI/180
 probe.translate(W/2,0);probe.scale(scale,scale);probe.rotate(-angle);probe.drawImage(person,-cx,-top)
 const pixels=probe.getImageData(0,0,W,H),d=pixels.data
 const rows:{left:number;right:number;count:number}[]=[];let good=0
 for(let y=0;y<H;y++){
  let left=W,right=-1,count=0
  for(let x=0;x<W;x++){
   const i=(y*W+x)*4,r=d[i],g=d[i+1],b=d[i+2]
   if(d[i+3]&&g>145&&Math.abs(r-b)<30&&Math.abs(g-b)<25){left=Math.min(left,x);right=x;count++}
  }
  if(count>W*.22&&count<W*.94&&left<W*.42&&right>W*.58)good++
  rows.push({left,right,count})
 }
 const trace=good>H*.52&&W>40
 const src=m.canvas.getContext('2d')!,cloth=src.getImageData(m.l,m.t,m.w,m.h),rgba=cloth.data
 // Open the back neck of flat-lay tops, including the interior label.
 if(trace){
  for(let y=0;y<m.h*.135;y++)for(let x=0;x<m.w;x++){
   const i=(y*m.w+x)*4,dist=Math.hypot((x/m.w-.5)/.137,y/m.h/.132)
   rgba[i+3]*=Math.min(1,Math.max(0,(dist-.97)*32))
  }
  src.putImageData(cloth,m.l,m.t)
 }
 ctx.translate(cx,top);ctx.rotate(angle)
 for(let y=0;y<length;y++){
  const u=y/length,s=u*u*(3-2*u),width=span*(1+(f.waist/100-1)*s)
  let l=0,r=m.w-1,dx=-width/2,dw=width
  if(trace&&u>.12){
   const start=Math.floor(u*m.h)*m.w
   while(l<r&&rgba[(start+l)*4+3]<128)l++
   while(r>l&&rgba[(start+r)*4+3]<128)r--
   const row=rows[Math.floor(u*H)]
   if(row.count>W*.17&&row.left<W*.45&&row.right>W*.55&&r-l>m.w*.25){
    const ease=Math.min(1,(u-.12)*12),a=width*(l/m.w-.5),b=width*((r+1)/m.w-.5)
    // Reject isolated bright pixels and smooth the contour across scan lines.
    const near=rows.slice(Math.max(0,Math.floor(u*H)-4),Math.floor(u*H)+5).filter(v=>v.count>W*.17)
    const median=(k:'left'|'right')=>near.map(v=>v[k]).sort((a,b)=>a-b)[near.length>>1]
    const taper=1+(f.waist/100-1)*s
    const x1=a+ease*((median('left')-W/2-2)*taper/scale-a),x2=b+ease*((median('right')-W/2+2)*taper/scale-b)
    dx=x1;dw=x2-x1
   }else{l=0;r=m.w-1}
  }
  ctx.drawImage(m.canvas,m.l+l,m.t+u*m.h,r-l+1,m.h/length,dx,y,dw,1.35)
 }
 if(trace){
  // Feather warm foreground pixels, retaining the original fingers and arms.
  for(let i=0;i<d.length;i+=4){
   const r=d[i],g=d[i+1],b=d[i+2]
   d[i+3]*=Math.max(0,Math.min(1,(r-b-16)/15,(r-g-4)/9,(g-b+10)/12))
  }
  probe.putImageData(pixels,0,0);ctx.drawImage(probe.canvas,-W/(2*scale),0,W/scale,H/scale)
 }
 step(3);await pause();return new Promise<string>((resolve,reject)=>ctx.canvas.toBlob(blob=>blob?resolve(URL.createObjectURL(blob)):reject(Error()),'image/png'))
}
