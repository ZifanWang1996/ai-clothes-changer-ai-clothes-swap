'use client'
import {useState,useEffect,useRef} from 'react'
import {PrimaryAction} from '../Layout'
import type {UiStrings} from '../../lib/ui-strings'
import {compose,decode,initial,type Fit} from './fit'
const keys=Object.keys(initial) as (keyof Fit)[]
export default function Fitting({u}:{u:UiStrings}){
 const [pics,setPics]=useState<(HTMLImageElement|null)[]>([null,null]),[info,setInfo]=useState(['','']),[drag,setDrag]=useState(-1),[f,set]=useState(initial),[step,progress]=useState(0),[result,show]=useState(''),[error,warn]=useState('')
 const urls=useRef(new Set<string>()), generations=useRef([0,0]),more=useRef<HTMLDetailsElement>(null)
 function free(url?:string){if(url&&urls.current.delete(url))URL.revokeObjectURL(url)}
 useEffect(()=>{const failed=()=>warn(u.fitChunk);window.addEventListener('tool-load-error',failed);return()=>{window.removeEventListener('tool-load-error',failed);urls.current.forEach(free)}},[u])
 const names=[u.fitPerson,u.fitTop],reading=info.includes(u.fitRead),missing=pics.findIndex(p=>!p)
 async function load(i:number,file?:File){if(!file||step)return;const id=++generations.current[i],url=URL.createObjectURL(file);urls.current.add(url);const note=(v:string)=>setInfo(a=>a.map((x,j)=>i===j?v:x));note(u.fitRead);warn('');try{const p=await decode(url);if(id!==generations.current[i])return free(url);free(pics[i]?.src);setPics(a=>a.map((v,j)=>i===j?p:v));note('');free(result);show('');if(!i)set(initial)}catch{free(url);if(id===generations.current[i])note(u.fitBad)}}
 async function demo(){
 if(step||reading||pics.some(Boolean))return
 const ids=generations.current.map((_,i)=>++generations.current[i]);setInfo([u.fitRead,u.fitRead]);warn('')
 try{const pair=await Promise.all(['/model.jpg','/shirt.jpg'].map(decode));if(ids.every((id,i)=>id===generations.current[i])){setPics(pair);set({...initial,y:30,width:59,height:54,waist:105,threshold:10})}}
 catch{warn(u.fitError)}finally{setInfo(a=>a.map((v,i)=>ids[i]===generations.current[i]?'':v))}
 }
 async function run(){if(step||reading)return;if(missing>=0){setInfo(a=>a.map((v,i)=>missing===i?v||u.fitNeed:v));document.getElementById(missing?'garment':'person')?.focus();return}warn('');progress(1);if(more.current)more.current.open=false;try{const url=await compose(pics[0]!,pics[1]!,f,progress);urls.current.add(url);free(result);show(url)}catch{warn(u.fitError)}finally{progress(0)}}
 return <div id="tool" className={'studio'+(result?' finished':'')} data-tool="local-fit" data-capability="local-fit" data-operation="local-fit" data-state={step?'working':error?'error':result?'success':'idle'}>
 <p>浅色上衣更易贴合。手与衣物颜色接近或双臂交叉时可能遮错，请改用双手自然下垂的正面照。露出原衣时，调大肩宽、腰宽或衣长后重新预览。</p><div className="pair">{['person','garment'].map((key,i)=><div key={key}><label className={'slot'+(drag===i?' over':'')} onDragOver={e=>{e.preventDefault();setDrag(i)}} onDragLeave={()=>setDrag(-1)} onDrop={e=>{e.preventDefault();setDrag(-1);load(i,e.dataTransfer.files[0])}}>
 <input id={key} name={key} type="file" accept="image/*" data-tool-input={key} disabled={!!step} aria-label={names[i]} onChange={e=>{load(i,e.target.files?.[0]);e.target.value=''}}/>
 <strong>{names[i]}</strong>{pics[i]?<span className="still"><img src={pics[i]!.src} alt={names[i]}/>{!i&&!result&&<span className="outline" style={{top:f.y+'%',left:f.x+'%',width:f.width+'%',height:f.height+'%',transform:`translateX(-50%) rotate(${f.tilt}deg)`}}/>}</span>:<svg width="48" height="48" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M24 31V6M14 16 24 6 34 16M6 28v12h36V28"/></svg>}
 <span className="pick">{pics[i]?u.fitReplace:u.fitChoose}</span></label><div role="status">{info[i]}</div></div>)}</div>
 {pics[0]&&<details ref={more}><summary>{u.fitMore}</summary><div className="adjust">{keys.map((k,i)=><label key={k}>{u.fitFields.split(',')[i]} <output>{f[k]}{i===5?'°':i===6?'':'%'}</output><input type="range" min={[0,0,5,5,45,-45,0][i]} max={[100,100,160,120,160,45,120][i]} value={f[k]} disabled={!!step} onChange={e=>set({...f,[k]:Number(e.target.value)})}/></label>)}<button disabled={!!step} onClick={()=>set(initial)}>{u.fitReset}</button></div></details>}
 <PrimaryAction data-tool-primary aria-disabled={missing>=0||!!step||reading} onClick={run}>{step?u.fitStages.split(',')[step-1]:reading?u.fitRead:!pics.some(Boolean)?u.fitBoth:missing>=0?names[missing]:u.fitRun}</PrimaryAction>
 {step>0&&<progress value={step} max={3} aria-label={u.fitRun}/>}{error&&<p role="alert">{error}</p>}
 {result?<div data-tool-output data-state="success"><strong>{u.fitDone}</strong> <a className="save" href={result} download="clothes.png">{u.fitSave}</a><p>浅色上衣更易贴合。手与衣物颜色接近或双臂交叉时可能遮错，请改用双手自然下垂的正面照。露出原衣时，调大肩宽、腰宽或衣长后重新预览。</p><div className="pair">{[pics[0]!.src,result].map((src,i)=><figure key={src}><img src={src} alt={i?u.fitAfter:u.fitBefore}/><figcaption>{i?u.fitAfter:u.fitBefore}</figcaption></figure>)}</div></div>:<p>{u.fitHint}</p>}
 <div data-shipsite-sample className="try-pair">{!pics.some(Boolean)&&<button data-shipsite-example disabled={reading} onClick={demo}>{u.fitLoadDemo}</button>} <small data-shipsite-example-credit><a href="https://images.unsplash.com/photo-1527719327859-c6ce80353573?w=900">{u.fitBefore}</a> / <a href="https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=900">{u.fitSource}</a> <a href="https://unsplash.com/license">{u.fitCredit}</a></small></div>
 </div>
}

export function Example({u}:{u:UiStrings}){
 const [width,setWidth]=useState(59),[result,setResult]=useState(''),[error,setError]=useState(false),[retry,again]=useState(0)
 useEffect(()=>{
 let active=true
 const delay=setTimeout(async()=>{try{
 const [a,b]=await Promise.all(['/model.jpg','/shirt.jpg'].map(decode))
 const url=await compose(a,b,{...initial,y:30,width,height:54,waist:105,threshold:10},()=>{})
 if(active){setResult(url);setError(false)}else URL.revokeObjectURL(url)
 }catch{if(active)setError(true)}},100)
 return()=>{active=false;clearTimeout(delay)}
 },[width,retry])
 useEffect(()=>()=>{if(result)URL.revokeObjectURL(result)},[result])
 return <section className="example" data-shipsite-sample="true"><h2>{u.fitExample}</h2><div>{['/model.jpg','/shirt.jpg',result].map((src,i)=>{const label=[u.fitBefore,u.fitSource,u.fitAfter][i];return src?<figure key={i}><img src={src} alt={label}/><figcaption>{label}</figcaption></figure>:null})}</div>
 {error&&<p role="alert">{u.fitError}</p>}<label>{u.fitTry} <output>{width}%</output><input type="range" min="40" max="80" value={width} onChange={e=>setWidth(+e.target.value)}/></label><button onClick={()=>{setWidth(59);again(n=>n+1)}}>{u.fitReset}</button></section>
}
