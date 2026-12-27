const sent=new Map()
export async function api(request,env){
 const {pathname,origin}=new URL(request.url)
 if(!pathname.startsWith('/api/'))return null
 const fail=(status=400)=>Response.json({ok:false},{status})
 if(pathname==='/api/pay/status')return Response.json({keysBound:false,ready:false,mode:'setup'})
 if(request.method!=='POST')return fail(404)
 if(request.headers.has('origin')&&request.headers.get('origin')!==origin)return fail(403)
 try{
 const data=await request.json(),now=new Date().toISOString(),id=crypto.randomUUID().replaceAll('-','').slice(0,16)
 if(pathname==='/api/_site/contact'){
 const {email,message,name=''}=data
 if(typeof message!=='string'||!message.trim()||message.length>5000||typeof email!=='string'||email.length>254||!/^\S+@\S+\.\S+$/.test(email))return fail()
 const ip=request.headers.get('cf-connecting-ip');for(const [k,v] of sent)if(v.time<Date.now()-60000)sent.delete(k)
 const row=sent.get(ip)||{time:Date.now(),count:0};sent.set(ip,row);if(++row.count>6)return fail(429)
 await env.DB.prepare('INSERT INTO shipsite_contact_messages VALUES(?,?,?,?)').bind('msg_'+id,'/contact/',JSON.stringify({name,email,message}),now).run()
 }else if(pathname==='/api/_site/events'){
 if(!['page_view','file_selected','file_ready','task_start','task_complete','task_error','price_view','cta_click','download','export','stylesheet_error','stylesheet_recovered','paywall_shown'].includes(data.name))return fail()
 const props={};for(const k of ['retry','probe','site_version_id','tool','capability','operation','reason','moment','offer','variant','experiment','product','tier','error'])if(data.props?.[k]!=null)props[k]=data.props[k]
 await env.DB.prepare('INSERT INTO shipsite_events VALUES(?,?,?,?,?,?)').bind(id,data.name,String(data.path||'/').split('?')[0],JSON.stringify(props),now,'').run()
 }else return fail(404)
 return Response.json({ok:true})
 }catch{return fail()}
}
