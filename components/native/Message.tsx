'use client'
import {useState} from 'react'
export default function Message({u}:{u:Record<string,string>}){
 const [status,set]=useState(''),busy=status===u.fitSending
 return <form data-shipsite-contact className="message" onSubmit={async e=>{e.preventDefault();if(busy)return;const form=e.currentTarget;set(u.fitSending);try{const r=await fetch('/api/_site/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(form))),signal:AbortSignal.timeout(20000)});if(!r.ok||!(await r.json()).ok)throw Error();set(u.fitSent);form.reset()}catch{set(u.fitFail)}}}>
 <label>{u.fitEmail}<input required name="email" type="email" maxLength={254}/></label><label>{u.fitMsg}<textarea required name="message" rows={5} maxLength={5000}/></label><button type="submit" className="save" disabled={busy} aria-busy={busy}>{busy?u.fitSending:u.fitSend}</button><p data-shipsite-status role="status" aria-live="polite">{status}</p></form>
}
