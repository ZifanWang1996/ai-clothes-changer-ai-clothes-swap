import {SiteHeader,SiteFooter} from '../site/SiteChrome'
import {Section,Faq,Plans} from '../Layout'
import {uiStringsFor} from '../../lib/ui-strings'
import type {NativeRouteProps} from './registry'
import type {ReactNode} from 'react'
function rich(s:string){return s.split(/(\[[^\]]+\]\([^)]+\))/).map((v,i)=>{const m=v.match(/^\[(.+)\]\((.+)\)$/);return m?<a key={i} href={m[2]==='/#tool'?'#tool':m[2]}>{m[1]}</a>:v})}
export function Reading({content:c,config}:NativeRouteProps){const u=uiStringsFor(config.language);return <>{c.sections.map(s=>{const t=s.table,items=s.items||s.steps||[];return <Section key={s.id} id={s.id==='tool'?'instructions':s.id} title={s.title} className={'read '+s.id}>
<p>{rich(s.body)}</p>
{s.id==='plans'&&items.length===5?<Plans periods={{month:u.fitMonth,year:u.fitYear}}>{items.map((v,i)=><article className="ss-plan" key={i} data-billing={!i?undefined:i%2?'month':'year'}><h3>{v.title}</h3><p><b className="rate">{v.body.split("。")[0]}</b>{rich(v.body.slice(v.body.indexOf("。")+1))}</p>{i===0?<a className="save" href="/">{c.ctas[0]?.label}</a>:<strong>{u.fitClosed}</strong>}</article>)}</Plans>:items.length>0?<div className="notes">{items.map((v,i)=><article key={i}><h3>{v.title}</h3><p>{rich(v.body)}</p></article>)}</div>:null}
{t&&<div className="ss-scroll"><table><thead><tr>{t.columns.map(v=><th key={v}>{v}</th>)}</tr></thead><tbody>{t.rows.map((r,i)=><tr key={i}>{r.cells.map((v,j)=><td key={j}>{v}</td>)}</tr>)}</tbody></table></div>}
{s.id==='faq'&&<Faq items={c.faq||[]}/>}
</Section>})}{!c.sections.some(s=>s.id==='faq')&&<Faq items={c.faq||[]}/>}</>}
export function Paper({page,children,kind}:{page:NativeRouteProps,children?:ReactNode,kind:string}){const u=uiStringsFor(page.config.language);return <><SiteHeader {...page}/><main id="main" className={'ss-container paper '+kind}><Section level={1} title={page.content.h1} lead={page.content.heroText}>{children}</Section><Reading {...page}/>{kind!=='pricing'&&<p className="return"><a href="/">{u.fitReturn}</a></p>}</main><SiteFooter {...page}/></>}
