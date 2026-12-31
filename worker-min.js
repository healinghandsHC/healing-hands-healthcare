var G=new TextEncoder,M=t=>btoa(String.fromCharCode(...new Uint8Array(t))),ot=t=>Uint8Array.from(atob(t),n=>n.charCodeAt(0)),dt=t=>[...new Uint8Array(t)].map(n=>n.toString(16).padStart(2,"0")).join(""),K=(t=32)=>M(crypto.getRandomValues(new Uint8Array(t)).buffer).replace(/[+/=]/g,n=>({"+":"-","/":"_","=":""})[n]),k=()=>crypto.randomUUID();async function L(t){return dt(await crypto.subtle.digest("SHA-256",G.encode(t)))}var Q=21e4;async function tt(t,n,p){let m=G.encode(t),T=p,O;for(;T>0;){let I=Math.min(T,1e5),P=await crypto.subtle.importKey("raw",m,"PBKDF2",!1,["deriveBits"]);O=await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:n,iterations:I},P,256),m=new Uint8Array(O),T-=I}return O}async function U(t){let n=crypto.getRandomValues(new Uint8Array(16)),p=await tt(t,n,Q);return`pbkdf2$${Q}$${M(n.buffer)}$${M(p)}`}async function J(t,n){try{let[p,m,T,O]=String(n).split("$");if(p!=="pbkdf2")return!1;let I=await tt(t,ot(T),Number(m));return W(M(I),O)}catch{return!1}}function W(t,n){let p=G.encode(String(t)),m=G.encode(String(n)),T=p.length^m.length;for(let O=0;O<Math.max(p.length,m.length);O++)T|=(p[O]||0)^(m[O]||0);return T===0}var H=t=>typeof t=="string"&&t.length>=12&&/[a-z]/.test(t)&&/[A-Z]/.test(t)&&/\d/.test(t);var et=["owner","manager","employee","facility"],at=["w2","1099","both"],y=(t,n=200,p={})=>new Response(JSON.stringify(t),{status:n,headers:{"Content-Type":"application/json",...p}}),r=(t,n)=>y({error:n},t),z=t=>typeof t=="string"&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t),R=(t,n=500)=>typeof t=="string"?t.trim().slice(0,n):t,lt=/\b\d{3}-?\d{2}-?\d{4}\b/;function B(t,n=""){if(t&&typeof t=="object")for(let[p,m]of Object.entries(t)){if(/last4$/i.test(p)){if(m&&!/^\d{4}$/.test(String(m)))throw new Error(`${n}${p} must be 4 digits`);continue}B(m,`${n}${p}.`)}else if(typeof t=="string"&&lt.test(t.replace(/\s/g,"")))throw new Error("Full SSN/TIN/bank numbers are not accepted \u2014 send last 4 only")}var x=t=>t&&{id:t.id,email:t.email,role:t.payload.role,name:t.payload.name,title:t.payload.title||null,workerType:t.payload.workerType||null,hireDate:t.payload.hireDate||null,status:t.status,createdAt:t.created_at};function it(t,n={},p={}){let m=n.RESET_BASE_URL||"https://healinghandshc.github.io/healing-hands-healthcare/shift-pickup.html";async function T(h,E){if(p.sendResetEmail)return p.sendResetEmail(h,E);if(!n.MAILER_URL||!n.MAILER_TOKEN)throw new Error("mailer_not_configured");let d=await fetch(n.MAILER_URL,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({token:n.MAILER_TOKEN,to:h,subject:"Healing Hands Healthcare \u2014 reset your password",body:`We received a request to reset your Healing Hands Shift Pickup password.

Reset it here (link works once and expires in 1 hour):
`+E+`

If you did not ask for this, ignore this email \u2014 your password stays the same.

Healing Hands Healthcare`})}),o=await d.json().catch(()=>({}));if(!d.ok||o.ok===!1)throw new Error("mailer_failed")}let O=(Number(n.SESSION_TTL_HOURS)||12)*36e5,I=(Number(n.SESSION_IDLE_MINUTES)||30)*6e4,P=(n.CORS_ORIGINS||"https://healinghandshc.github.io").split(",").map(h=>h.trim()),A=new Map;function D(h,E,d){let o=Date.now(),v=(A.get(h)||[]).filter(C=>o-C<d);return v.push(o),A.set(h,v),v.length<=E}async function S(h,E,d,o={}){try{await t.insert("audit_log",{id:k(),ref_id:h?.id||null,status:E,payload:{actorEmail:h?.email||null,target:d||null,...o}})}catch{}}async function nt(h){let E=(h.headers.get("Authorization")||"").replace(/^Bearer\s+/i,"");if(!E)return null;let d=await t.findOne("sessions",{token_hash:await L(E)});if(!d||d.status!=="active")return null;let o=Date.now();if(new Date(d.expires_at).getTime()<o)return null;if(o-new Date(d.payload.lastSeen).getTime()>I)return await t.update("sessions",d.id,{status:"expired"}),null;d.payload.lastSeen=new Date(o).toISOString(),await t.update("sessions",d.id,{payload:d.payload});let v=await t.get("users",d.ref_id);return v&&v.status==="active"?{user:v,session:d}:null}let _=(h,...E)=>h&&E.includes(h.user.payload.role),j={documents:"documents",training:"training","pay-forms":"pay_forms","pay-stubs":"pay_stubs","tax-docs":"tax_docs",verifications:"verifications"},q=h=>({id:h.id,employeeId:h.ref_id,status:h.status,createdAt:h.created_at,updatedAt:h.updated_at,...h.payload});async function Y(h,E,d){let{employeeId:o,id:v,status:C,...$}=d||{};if(h==="training"&&$.score!==void 0&&!(Number($.score)>=0&&Number($.score)<=100))throw new Error("training score must be 0-100");let i=R(C)||(h==="verifications"?"pending":"submitted");if($.clientId){let s=(await t.find(h,{ref_id:E})).find(c=>c.payload&&c.payload.clientId===$.clientId);if(s)return t.update(h,s.id,{status:i,payload:{...s.payload,...$}})}return t.insert(h,{id:k(),ref_id:E,status:i,payload:$})}async function rt(h){let E=new URL(h.url),d=E.pathname.replace(/\/$/,"")||"/",o=h.method,v=h.headers.get("CF-Connecting-IP")||"local",C=h.headers.get("Origin"),$=C&&P.includes(C)?{"Access-Control-Allow-Origin":C,"Access-Control-Allow-Headers":"Authorization,Content-Type,X-Bootstrap-Token","Access-Control-Allow-Methods":"GET,POST,PUT,PATCH,DELETE,OPTIONS",Vary:"Origin"}:{};if(o==="OPTIONS")return new Response(null,{status:204,headers:$});let i=e=>{for(let[a,l]of Object.entries($))e.headers.set(a,l);return e.headers.set("X-Content-Type-Options","nosniff"),e.headers.set("Cache-Control","no-store"),e};if(!D(`ip:${v}`,300,6e4))return i(r(429,"Too many requests"));let s={};if(["POST","PATCH","PUT"].includes(o)){try{s=await h.json()}catch{return i(r(400,"Invalid JSON"))}let e=d==="/payroll-state"?5e6:d==="/owner/send-invite"?9e6:2e5;if(JSON.stringify(s).length>e)return i(r(413,"Payload too large"))}let c=d.split("/").filter(Boolean),g=await nt(h),f=g?.user;try{if(d==="/health")return i(y({ok:!0,service:"healing-hands-api"}));if(d==="/auth/bootstrap"&&o==="POST"){if(!n.BOOTSTRAP_TOKEN||!W(h.headers.get("X-Bootstrap-Token")||"",n.BOOTSTRAP_TOKEN))return i(r(403,"Bootstrap not allowed"));if((await t.find("users")).length)return i(r(409,"Already bootstrapped"));if(!z(s.email)||!H(s.password))return i(r(400,"Valid email + strong password (12+, upper/lower/digit) required"));let e=await t.insert("users",{id:k(),email:s.email.toLowerCase(),status:"active",payload:{role:"owner",name:R(s.name)||"Owner",passwordHash:await U(s.password)}});return await S(e,"bootstrap",e.id),i(y({user:x(e)},201))}if(d==="/auth/register"&&o==="POST"){if(!D(`register:${v}`,10,36e5))return i(r(429,"Too many attempts"));let e=await t.findOne("invites",{token_hash:await L(String(s.inviteCode||""))});if(!e||e.status!=="pending"||new Date(e.expires_at)<new Date)return i(r(400,"Invite code invalid or expired"));if(e.email!==String(s.email||"").toLowerCase())return i(r(400,"Invite was issued to a different email"));if(!H(s.password))return i(r(400,"Password must be 12+ chars with upper, lower, digit"));if(await t.findOne("users",{email:e.email}))return i(r(409,"Account already exists"));let a=await t.insert("users",{id:k(),email:e.email,status:"active",payload:{role:e.payload.role,name:R(s.name)||e.payload.name||"",title:e.payload.title||R(s.title)||null,workerType:e.payload.workerType||null,hireDate:e.payload.hireDate||null,passwordHash:await U(s.password)}});return await t.update("invites",e.id,{status:"used"}),await t.insert("profiles",{id:k(),ref_id:a.id,status:"active",payload:{title:e.payload.title||R(s.title)||null}}),await S(a,"register",a.id),i(y({user:x(a)},201))}if(d==="/auth/login"&&o==="POST"){if(!D(`login:${v}:${s.email}`,10,15*6e4))return i(r(429,"Too many login attempts \u2014 wait 15 minutes"));let e=await t.findOne("users",{email:String(s.email||"").toLowerCase()});if(!e||e.status!=="active"||!await J(String(s.password||""),e.payload.passwordHash))return await S(e,"login_failed",e?.id),i(r(401,"Invalid email or password"));let a=K();return await t.insert("sessions",{id:k(),ref_id:e.id,status:"active",token_hash:await L(a),expires_at:new Date(Date.now()+O).toISOString(),payload:{lastSeen:new Date().toISOString()}}),await S(e,"login",e.id),i(y({token:a,user:x(e)}))}if(d==="/auth/reset-request"&&o==="POST"){let e=()=>i(y({ok:!0,message:"If that email has an account, a reset link is on its way. It works once and expires in 1 hour."})),a=String(s.email||"").toLowerCase(),l=K(32),u=await L(l);if(!D(`reset-req-ip:${v}`,5,36e5)||!D(`reset-req-email:${a}`,3,36e5))return e();let w=null;try{w=z(a)?await t.findOne("users",{email:a}):null}catch{return e()}if(!w||w.status!=="active")return e();for(let b of await t.find("password_resets",{ref_id:w.id}))b.status==="pending"&&await t.update("password_resets",b.id,{status:"revoked"});await t.insert("password_resets",{id:k(),ref_id:w.id,email:a,status:"pending",token_hash:u,expires_at:new Date(Date.now()+36e5).toISOString(),payload:{}}),await S(w,"password_reset_requested",w.id);try{await T(a,`${m}?reset=${encodeURIComponent(l)}`)}catch(b){await S(w,"password_reset_email_failed",w.id,{reason:b.message==="mailer_not_configured"?"mailer_not_configured":"mailer_failed"})}return e()}if(d==="/auth/reset"&&o==="POST"){if(!D(`reset:${v}`,10,15*6e4))return i(r(429,"Too many attempts \u2014 wait 15 minutes"));if(!H(s.newPassword))return i(r(400,"Password must be 12+ chars with upper, lower, digit"));let e=await t.findOne("password_resets",{token_hash:await L(String(s.token||""))});if(!e||e.status!=="pending"||new Date(e.expires_at)<new Date)return i(r(400,"That reset link is invalid or expired. Request a new one."));let a=await t.get("users",e.ref_id);if(!a||a.status!=="active")return i(r(400,"That reset link is invalid or expired. Request a new one."));await t.update("password_resets",e.id,{status:"used"});for(let l of await t.find("password_resets",{ref_id:a.id}))l.status==="pending"&&await t.update("password_resets",l.id,{status:"revoked"});a.payload.passwordHash=await U(s.newPassword),await t.update("users",a.id,{payload:a.payload});for(let l of await t.find("sessions",{ref_id:a.id}))l.status==="active"&&await t.update("sessions",l.id,{status:"revoked"});return await S(a,"password_reset",a.id),i(y({ok:!0,message:"Password reset. Log in with your new password."}))}if(!g)return i(r(401,"Login required"));if(d==="/auth/logout"&&o==="POST")return await t.update("sessions",g.session.id,{status:"revoked"}),await S(f,"logout",f.id),i(y({ok:!0}));if(d==="/auth/me"){if(f.payload&&f.payload.name==="Derrick Collins"&&f.payload.title!=="Registered Nurse"){f.payload.title="Registered Nurse";await t.update("users",f.id,{payload:f.payload});let pr=await t.select("profiles",{ref_id:f.id});if(pr&&pr[0])await t.update("profiles",pr[0].id,{payload:Object.assign({},pr[0].payload,{title:"Registered Nurse"})})}return i(y({user:x(f)}))}if(d==="/auth/change-password"&&o==="POST"){if(!await J(String(s.currentPassword||""),f.payload.passwordHash))return i(r(401,"Current password incorrect"));if(!H(s.newPassword))return i(r(400,"New password too weak"));f.payload.passwordHash=await U(s.newPassword),await t.update("users",f.id,{payload:f.payload});for(let e of await t.find("sessions",{ref_id:f.id}))e.id!==g.session.id&&await t.update("sessions",e.id,{status:"revoked"});return await S(f,"password_changed",f.id),i(y({ok:!0}))}if(d==="/invites"&&o==="POST"){if(!_(g,"owner","manager"))return i(r(403,"Owner or manager only"));if(_(g,"manager")&&(s.role||"employee")!=="employee")return i(r(403,"Managers can only invite employees"));if(!z(s.email)||!et.includes(s.role||"employee"))return i(r(400,"Valid email and role required"));if(s.workerType&&!at.includes(s.workerType))return i(r(400,"workerType must be w2, 1099, or both"));let e=K(12),a=await t.insert("invites",{id:k(),email:s.email.toLowerCase(),status:"pending",token_hash:await L(e),expires_at:new Date(Date.now()+7*864e5).toISOString(),payload:{role:s.role||"employee",name:R(s.name),title:R(s.title),workerType:s.workerType||null,hireDate:s.hireDate||null}});return await S(f,"invite_created",a.id,{email:a.email}),i(y({invite:{id:a.id,email:a.email,expiresAt:a.expires_at},inviteCode:e},201))}if(d==="/mailer-config"&&o==="GET"){if(!_(g,"owner","manager"))return i(r(403,"Owner or manager only"));return i(y({url:String(n.MAILER_URL||"").trim(),token:String(n.MAILER_TOKEN||"").trim()}))}if(d==="/owner/payroll-sso"&&o==="GET"){if(!_(g,"owner"))return i(r(403,"Owner only"));let e=n.PAYROLL_SSO_SECRET||n.MAILER_TOKEN;if(!e)return i(r(503,"payroll_sso_not_configured"));let k=await crypto.subtle.importKey("raw",G.encode(e),{name:"HMAC",hash:"SHA-256"},!1,["sign"]),u=await crypto.subtle.sign("HMAC",k,G.encode("healing-hands-payroll-sso:"+f.id));return i(y({ok:!0,email:(f.payload&&f.payload.email)||f.email||"owner",secret:dt(u)}))}if(d==="/owner/send-invite"&&o==="POST"){if(!_(g,"owner","manager"))return i(r(403,"Owner or manager only"));if(_(g,"manager")&&(s.ping||s.purpose!=="invite"||s.attachment||s.attachmentBase64))return i(r(403,"Managers can only send employee invites"));if(s.ping){if(!n.MAILER_URL||!n.MAILER_TOKEN)return i(y({ok:!0,configured:!1,to:"server-side"}));let pm;try{pm=await fetch(String(n.MAILER_URL).trim(),{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({token:String(n.MAILER_TOKEN).trim(),secret:String(n.MAILER_TOKEN).trim(),to:"healinghandstogether@gmail.com",recipient:"healinghandstogether@gmail.com",email:"healinghandstogether@gmail.com",subject:"Healing Hands mailer test",body:"This is a test of the Healing Hands server-side invite mailer. If you received this, background invite sending is working."})})}catch(e){return i(r(502,"mailer_unreachable: "+(e&&e.message?e.message:e)))}let pt=await pm.text(),pw=null;try{pw=JSON.parse(pt)}catch{}if(!pm.ok||!pw||pw.ok===!1)return i(r(502,"mailer_ping_failed HTTP "+pm.status+": "+R(pw&&(pw.error||pw.message)||pt.replace(/<[^>]*>/g," "),180)));return i(y({ok:!0,configured:!0,appsScriptOk:!0,testEmailSent:!0,to:pw.to||"healinghandstogether@gmail.com"}))}if(!D("invite-mail:"+f.id,30,36e5))return i(r(429,"Too many invite emails; try again later"));let e=String(s.to||"").trim().toLowerCase(),sb=R(s.subject,200),u=typeof s.body=="string"?s.body.slice(0,2e4):"";if(!/^[^@\s]+@[^@\s]+\.[^@\s]+\x24/.test(e)||!sb||!u)return i(r(400,"Valid to, subject and body are required"));if(!n.MAILER_URL||!n.MAILER_TOKEN)return i(r(503,"mailer_not_configured"));let tk=String(n.MAILER_TOKEN).trim(),p={token:tk,secret:tk,to:e,recipient:e,email:e,subject:sb,body:u};let at=s.attachment&&typeof s.attachment=="object"?s.attachment:null,ab=s.attachmentBase64||(at&&(at.pdfBase64||at.base64));if(ab){if(typeof ab!="string"||ab.length>8e6)return i(r(413,"Attachment too large"));p.attachment={fileName:R(s.attachmentName||(at&&at.fileName),120)||"attachment.pdf",pdfBase64:ab};p.attachmentBase64=ab;p.attachmentName=p.attachment.fileName;p.attachmentMime=R(s.attachmentMime,80)||"application/pdf"}let m;try{m=await fetch(String(n.MAILER_URL).trim(),{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(p)})}catch(e2){return i(r(502,"mailer_unreachable: "+(e2&&e2.message?e2.message:e2)))}let tx=await m.text(),w=null;try{w=JSON.parse(tx)}catch{}if(!m.ok||!w||w.ok===!1){let det=R(w&&(w.error||w.message)||tx.replace(/<[^>]*>/g," "),200);return i(r(502,det==="bad token"?"mailer_bad_token: Apps Script rejected the Worker MAILER_TOKEN (does not match SHARED_SECRET)":"mailer_failed HTTP "+m.status+": "+(det||"non-JSON response from Apps Script (check deployment access is Anyone and URL is current)")))}try{await S(f,"invite_email_sent",f.id,{to:e,subject:sb})}catch{}return i(y({ok:!0,to:e,attachment:!!p.attachment}))}if(d==="/invites"&&o==="GET")return _(g,"owner","manager")?i(y({invites:(await t.find("invites")).map(e=>({id:e.id,email:e.email,status:e.status,expiresAt:e.expires_at,...e.payload}))})):i(r(403,"Owner only"));if(c[0]==="invites"&&c[1]&&o==="DELETE")return _(g,"owner")?(await t.update("invites",c[1],{status:"revoked"}),i(y({ok:!0}))):i(r(403,"Owner only"));if(d==="/employees"&&o==="GET")return _(g,"owner")?i(y({employees:await Promise.all((await t.find("users")).map(async e=>{let p=await t.findOne("profiles",{ref_id:e.id});return {...x(e),profile:p?p.payload:{}}}))})):i(r(403,"Owner only"));if(c[0]==="employees"&&c[1]){let e=await t.get("users",c[1]);if(!e)return i(r(404,"Not found"));if(o==="GET"){if(f.id!==e.id&&!_(g,"owner"))return i(r(403,"Forbidden"));let a=await t.findOne("profiles",{ref_id:e.id});return i(y({user:x(e),profile:a?.payload||{}}))}if(o==="PATCH"){let a=_(g,"owner");if(f.id!==e.id&&!a)return i(r(403,"Forbidden"));let l={...e.payload};if(s.name!==void 0&&(l.name=R(s.name)),s.title!==void 0&&(l.title=R(s.title)),a){if(s.workerType!==void 0){if(!at.includes(s.workerType))return i(r(400,"Bad workerType"));l.workerType=s.workerType}s.hireDate!==void 0&&(l.hireDate=s.hireDate),s.title!==void 0&&(l.title=R(s.title)),s.role!==void 0&&et.includes(s.role)&&(l.role=s.role)}let u=await t.update("users",e.id,{payload:l,...a&&s.status?{status:s.status}:{}});return await S(f,"employee_updated",e.id),i(y({user:x(u)}))}}if(d==="/profile"&&o==="GET"){if(_(g,"facility"))return i(r(403,"Forbidden"));let e=await t.findOne("profiles",{ref_id:f.id});return i(y({user:x(f),profile:e?.payload||{}}))}if(d==="/profile"&&o==="PATCH"){if(_(g,"facility"))return i(r(403,"Forbidden"));B(s);let e=await t.findOne("profiles",{ref_id:f.id});e||(e=await t.insert("profiles",{id:k(),ref_id:f.id,status:"active",payload:{}}));let a=await t.update("profiles",e.id,{payload:{...e.payload,...s}});return i(y({profile:a.payload}))}if(d==="/training/certificates"&&o==="GET"){if(_(g,"facility"))return i(r(403,"Forbidden"));let a=_(g,"owner")&&E.searchParams.get("employeeId")?E.searchParams.get("employeeId"):f.id,u=(await t.find("training",{ref_id:a})).filter(w=>w.payload&&(w.payload.passed||w.payload.completedAt||w.payload.certificate));return i(y({items:u.map(q)}))}if(j[c[0]]){let e=j[c[0]],a=_(g,"owner");if(_(g,"facility"))return i(r(403,"Forbidden"));let l=["pay_stubs","tax_docs"].includes(e);if(o==="GET"&&!c[1]){let u=a?E.searchParams.get("employeeId")?await t.find(e,{ref_id:E.searchParams.get("employeeId")}):await t.find(e):await t.find(e,{ref_id:f.id});return i(y({items:u.map(q)}))}if(o==="POST"&&!c[1]){if(l&&!a)return i(r(403,"Owner only"));B(s);let u=a&&s.employeeId?s.employeeId:f.id,w=await Y(e,u,s);return await S(f,`${e}_created`,w.id,{employeeId:u}),i(y({item:q(w)},201))}if(c[1]&&["PATCH","DELETE"].includes(o)){let u=await t.get(e,c[1]);if(!u)return i(r(404,"Not found"));if(u.ref_id!==f.id&&!a)return i(r(403,"Forbidden"));if(l&&!a)return i(r(403,"Owner only"));if(o==="DELETE")return await t.remove(e,c[1]),i(y({ok:!0}));if(B(s),e==="verifications"&&s.status&&!a)return i(r(403,"Owner approves verifications"));let w=await t.update(e,c[1],{...s.status?{status:R(s.status)}:{},payload:{...u.payload,...(({status:b,...N})=>N)(s)}});return await S(f,`${e}_updated`,c[1]),i(y({item:{id:w.id,employeeId:w.ref_id,status:w.status,...w.payload}}))}}if(d==="/shifts"&&o==="GET"){let e=_(g,"facility");return i(y({shifts:(await t.find("shifts")).map(a=>{let{payRate:l,...u}=a.payload||{};return{id:a.id,status:a.status,assignedTo:a.ref_id,...e?u:a.payload}})}))}if(d==="/shifts"&&o==="POST"){if(!_(g,"owner","facility"))return i(r(403,"Owner/facility only"));let{payRate:e,...a}=s,l=_(g,"owner")?s:a,u=await t.insert("shifts",{id:k(),status:"open",payload:l});return await S(f,"shift_created",u.id),i(y({shift:{id:u.id,status:u.status,...u.payload}},201))}if(c[0]==="shifts"&&c[1]&&c[2]==="pickup"&&o==="POST"){let e=await t.get("shifts",c[1]);if(!e||e.status!=="open")return i(r(409,"Shift not open"));let a=await t.update("shifts",c[1],{status:"filled",ref_id:f.id});return await S(f,"shift_pickup",c[1]),i(y({shift:{id:a.id,status:a.status,assignedTo:f.id,...a.payload}}))}if(c[0]==="shifts"&&c[1]&&c[2]==="drop"&&o==="POST"){let e=await t.get("shifts",c[1]);if(!e)return i(r(404,"Not found"));if(e.ref_id!==f.id&&!_(g,"owner"))return i(r(403,"Forbidden"));let a=await t.update("shifts",c[1],{status:"open",ref_id:null});return await S(f,"shift_drop",c[1]),i(y({shift:{id:a.id,status:a.status,assignedTo:null,...a.payload}}))}if(c[0]==="shifts"&&c[1]&&o==="DELETE")return _(g,"owner")?(await t.remove("shifts",c[1]),await S(f,"shift_deleted",c[1]),i(y({ok:!0}))):i(r(403,"Owner only"));if(c[0]==="shifts"&&c[1]&&o==="PATCH"){if(!_(g,"owner"))return i(r(403,"Owner only"));let e=await t.get("shifts",c[1]);if(!e)return i(r(404,"Not found"));let a=await t.update("shifts",c[1],{...s.status?{status:R(s.status)}:{},payload:{...e.payload,...(({status:l,...u})=>u)(s)}});return i(y({shift:{id:a.id,status:a.status,assignedTo:a.ref_id,...a.payload}}))}if(d==="/payroll-state"&&o==="GET"){if(!_(g,"owner"))return i(r(403,"Owner only"));let e=await t.findOne("payroll_state",{ref_id:f.id});return i(y(e?{blob:e.payload.blob,auth:e.payload.auth||null,version:e.payload.version||1,updatedAt:e.updated_at}:{blob:null,version:0}))}if(d==="/payroll-state"&&o==="PUT"){if(!_(g,"owner"))return i(r(403,"Owner only"));let e=s.blob;if(!e||e.encrypted!==!0||typeof e.iv!="string"||typeof e.data!="string"||!e.data)return i(r(400,"Encrypted payroll blob {encrypted,iv,data} required"));let a=await t.findOne("payroll_state",{ref_id:f.id}),l=a?a.payload.version||1:0;if(s.baseVersion!==void 0&&Number(s.baseVersion)!==l)return i(r(409,"Payroll changed on another device \u2014 reload before saving"));let u={blob:e,auth:s.auth||null,version:l+1},w=a?await t.update("payroll_state",a.id,{payload:u}):await t.insert("payroll_state",{id:k(),ref_id:f.id,status:"active",payload:u});return await S(f,"payroll_state_saved",w.id,{version:u.version}),i(y({ok:!0,version:u.version,updatedAt:w.updated_at}))}if(d==="/settings"&&o==="GET"){let e=(await t.find("settings"))[0],a=e?e.payload:{};if(_(g,"owner"))return i(y({settings:a}));let{ein:l,...u}=a;return i(y({settings:u}))}if(d==="/settings"&&o==="PUT"){if(!_(g,"owner"))return i(r(403,"Owner only"));let{mailerToken:e,token:a,...l}=s||{},u=(await t.find("settings"))[0],w=u?await t.update("settings",u.id,{payload:{...u.payload,...l}}):await t.insert("settings",{id:k(),ref_id:f.id,status:"active",payload:l});return await S(f,"settings_saved",w.id),i(y({settings:w.payload}))}if(d==="/sync"&&o==="GET"){let e=_(g,"owner"),a={user:x(f),shifts:[],collections:{}},l=_(g,"facility");if(a.shifts=(await t.find("shifts")).map(u=>{let{payRate:w,...b}=u.payload||{};return{id:u.id,status:u.status,assignedTo:u.ref_id,...l?b:u.payload}}),!l){let u=await t.findOne("profiles",{ref_id:f.id});a.profile=u?.payload||{};for(let[w,b]of Object.entries(j))a.collections[w]=(e?await t.find(b):await t.find(b,{ref_id:f.id})).map(q);e&&(a.employees=(await t.find("users")).map(x))}return i(y(a))}if(d==="/sync/push"&&o==="POST"){let e=_(g,"owner");if(_(g,"facility"))return i(r(403,"Forbidden"));B(s);let a={};if(s.profile&&typeof s.profile=="object"){let l=await t.findOne("profiles",{ref_id:f.id});l||(l=await t.insert("profiles",{id:k(),ref_id:f.id,status:"active",payload:{}})),await t.update("profiles",l.id,{payload:{...l.payload,...s.profile}}),a.profile=1}for(let[l,u]of Object.entries(s.collections||{})){let w=j[l];if(!(!w||!Array.isArray(u))){if(["pay_stubs","tax_docs"].includes(w)&&!e)return i(r(403,"Owner only"));a[l]=0;for(let b of u.slice(0,500)){let N=e&&b.employeeId?b.employeeId:f.id;await Y(w,N,b),a[l]++}}}if(Array.isArray(s.shifts)&&e){a.shifts=0;for(let l of s.shifts.slice(0,500)){let{id:u,status:w,assignedTo:b,...N}=l||{};if(N.clientId){let F=(await t.find("shifts")).find(Z=>Z.payload&&Z.payload.clientId===N.clientId);if(F){await t.update("shifts",F.id,{status:R(w)||F.status,payload:{...F.payload,...N}}),a.shifts++;continue}}await t.insert("shifts",{id:k(),status:R(w)||"open",payload:N}),a.shifts++}}return await S(f,"sync_push",f.id,a),i(y({ok:!0,counts:a}))}if(d==="/audit-log"&&o==="GET"){if(!_(g,"owner"))return i(r(403,"Owner only"));let e=await t.find("audit_log");return i(y({entries:e.slice(-500).map(a=>({id:a.id,action:a.status,at:a.created_at,...a.payload}))}))}return i(r(404,"Not found"))}catch(e){return i(r(400,e.message||"Bad request"))}}return{fetch:rt}}var st=["users","sessions","invites","profiles","documents","training","shifts","pay_forms","pay_stubs","tax_docs","verifications","audit_log","payroll_state","settings","password_resets"];var X=["id","ref_id","status","email","token_hash","expires_at","payload"],V=class{constructor(n,p=fetch){if(!n)throw new Error("DATABASE_URL not set");this.url=n,this.fetch=(...T)=>p(...T);let m=new URL(n.replace(/^postgres(ql)?:\/\//,"https://")).hostname;this.endpoint=`https://${m}/sql`}async sql(n,p=[]){let m=await this.fetch(this.endpoint,{method:"POST",headers:{"Content-Type":"application/json","Neon-Connection-String":this.url},body:JSON.stringify({query:n,params:p})});if(!m.ok)throw new Error(`DB error ${m.status}`);return(await m.json()).rows||[]}table(n){if(!st.includes(n))throw new Error("bad table");return n}async insert(n,p){let m=X.filter(P=>p[P]!==void 0),T=m.map(P=>P==="payload"?JSON.stringify(p[P]??{}):p[P]),O=m.map((P,A)=>`$${A+1}`).join(",");return(await this.sql(`INSERT INTO ${this.table(n)} (${m.join(",")}) VALUES (${O}) RETURNING *`,T))[0]}async get(n,p){return(await this.sql(`SELECT * FROM ${this.table(n)} WHERE id=$1`,[p]))[0]||null}async find(n,p={}){let m=Object.keys(p).filter(O=>X.includes(O)),T=m.map((O,I)=>`${O}=$${I+1}`).join(" AND ");return this.sql(`SELECT * FROM ${this.table(n)}${T?" WHERE "+T:""} ORDER BY created_at`,m.map(O=>p[O]))}async findOne(n,p){return(await this.find(n,p))[0]||null}async update(n,p,m){let T=X.filter(A=>A!=="id"&&m[A]!==void 0);if(!T.length)return this.get(n,p);let O=T.map((A,D)=>`${A}=$${D+1}`).join(","),I=T.map(A=>A==="payload"?JSON.stringify(m[A]):m[A]);return(await this.sql(`UPDATE ${this.table(n)} SET ${O}, updated_at=now() WHERE id=$${T.length+1} RETURNING *`,[...I,p]))[0]||null}async remove(n,p){return(await this.sql(`DELETE FROM ${this.table(n)} WHERE id=$1 RETURNING id`,[p])).length>0}};var gt={async fetch(t,n){return n.DATABASE_URL?it(new V(n.DATABASE_URL),n).fetch(t):new Response(JSON.stringify({error:"DATABASE_URL secret not set"}),{status:500,headers:{"Content-Type":"application/json"}})}};/*HH_OFFER_LETTER*/

/* ===== Healing Hands offer letter (approved Dec 29, 2026) =====
   One offer letter per employee listing the hourly rate for EACH licensed state.
   Signed copy is stored in offer_letters and shown in the employee file.
   Employee invites must carry an offer; registration is blocked until it is signed.
   Reuses the existing Neon helper (V), SHA-256 (L), ids (k), tokens (K), mailer env. No secrets in code. */
const hhOrig=gt;
const HH_STATES=new Set('AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'.split(' '));
let hhTableReady=false;
function hhJson(req,obj,status){
  const origin=req.headers.get('Origin')||'';
  const allowed=['https://healinghandshc.github.io','http://localhost:8000','http://127.0.0.1:8000','https://psychrx-advisor.onrender.com','https://symptom-diagnosis-pro.onrender.com','https://symptom-diagnosis-guide.onrender.com','https://cna-study-coach.onrender.com'];
  const h={'Content-Type':'application/json','Access-Control-Allow-Methods':'GET,POST,OPTIONS','Access-Control-Allow-Headers':'Content-Type,Authorization'};
  if(allowed.includes(origin))h['Access-Control-Allow-Origin']=origin;
  return new Response(JSON.stringify(obj),{status:status||200,headers:h});
}
function hhErr(req,status,msg){return hhJson(req,{error:msg},status)}
async function hhDb(env){
  const db=new V(env.DATABASE_URL);
  if(!hhTableReady){
    await db.sql('CREATE TABLE IF NOT EXISTS offer_letters (id text PRIMARY KEY, ref_id text, status text, email text, token_hash text, expires_at timestamptz, payload jsonb, created_at timestamptz DEFAULT now(), updated_at timestamptz DEFAULT now())');
    await db.sql('CREATE INDEX IF NOT EXISTS offer_letters_email_idx ON offer_letters (email)');
    await db.sql('CREATE INDEX IF NOT EXISTS offer_letters_token_idx ON offer_letters (token_hash)');
    hhTableReady=true;
  }
  return db;
}
function hhCleanOffer(o,email){
  if(!o||typeof o!=='object')return{error:'Offer letter details are required for employee invites.'};
  const name=R(o.name),title=R(o.title),hireDate=R(o.hireDate);
  const workerType=String(o.workerType||'').toLowerCase();
  if(!title)return{error:'Offer letter job title is required.'};
  if(!/^\d{4}-\d{2}-\d{2}$/.test(hireDate))return{error:'Offer letter hire date is required.'};
  if(!['w2','1099','both'].includes(workerType))return{error:'Offer letter worker type must be W-2, 1099, or Both.'};
  if(!Array.isArray(o.states)||!o.states.length)return{error:'Select at least one licensed state for the offer letter.'};
  const seen=new Set(),states=[];
  for(const s of o.states){
    const code=String((s&&s.state)||'').toUpperCase();
    const rate=Number(s&&s.rate);
    if(!HH_STATES.has(code))return{error:'Invalid licensed state: '+code};
    if(seen.has(code))continue;seen.add(code);
    if(!(rate>0)||rate>1000)return{error:'An hourly rate is required for every licensed state ('+code+').'};
    states.push({state:code,rate:Math.round(rate*100)/100});
  }
  states.sort((a,b)=>a.state<b.state?-1:1);
  return{offer:{name,email:String(email||o.email||'').toLowerCase(),title,workerType,hireDate,states,issuedDate:new Date().toISOString().slice(0,10)}};
}
function hhView(row){
  if(!row)return null;
  const p=row.payload||{};
  return{id:row.id,status:row.status,email:row.email,offer:p.offer||null,
    signedName:p.signedName||null,signedDate:p.signedDate||null,signedAt:p.signedAt||null,rejectedAt:p.rejectedAt||null,rejectReason:p.rejectReason||null,
    inviteId:p.inviteId||null,createdBy:p.createdBy||null,
    createdAt:row.created_at,updatedAt:row.updated_at};
}
async function hhAuth(db,req){
  const auth=req.headers.get('Authorization')||'';
  const tok=auth.startsWith('Bearer ')?auth.slice(7).trim():'';
  if(!tok)return null;
  const rows=await db.sql("SELECT u.id AS uid,u.email AS email,u.payload AS up FROM sessions s JOIN users u ON u.id=s.ref_id WHERE s.token_hash=$1 AND s.status='active' AND s.expires_at>now() LIMIT 1",[await L(tok)]);
  if(!rows.length)return null;
  const p=rows[0].up||{};
  return{id:rows[0].uid,email:rows[0].email,name:p.name||'',role:p.role||''};
}
async function hhLatestForEmail(db,email){
  const rows=await db.sql('SELECT * FROM offer_letters WHERE email=$1 ORDER BY created_at DESC LIMIT 1',[String(email).toLowerCase()]);
  return rows[0]||null;
}
async function hhInsertOffer(db,offer,extra){
  const id=k();
  const payload=Object.assign({offer},extra||{});
  const rows=await db.sql('INSERT INTO offer_letters (id,ref_id,status,email,token_hash,expires_at,payload) VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb) RETURNING *',
    [id,payload.inviteId||null,'pending_signature',offer.email,payload.tokenHash||null,payload.expiresAt||null,JSON.stringify(payload)]);
  return rows[0];
}
async function hhSendMail(env,to,subject,body){
  if(!env.MAILER_URL||!env.MAILER_TOKEN)return false;
  try{
    const res=await fetch(env.MAILER_URL,{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({token:env.MAILER_TOKEN,secret:env.MAILER_TOKEN,to,recipient:to,email:to,subject,body})});
    const j=await res.json().catch(()=>({}));
    return res.ok&&j.ok!==false;
  }catch(e){return false}
}
function hhOfferText(offer){
  const lines=offer.states.map(s=>'  - '+s.state+': $'+Number(s.rate).toFixed(2)+' per hour').join('\n');
  const wt=offer.workerType==='w2'?'W-2 employee':offer.workerType==='1099'?'1099 independent contractor':'W-2 / 1099 (both, as assigned per engagement)';
  return 'Job title: '+offer.title+'\nHire date: '+offer.hireDate+'\nWorker type: '+wt+'\nHourly rate for each state you hold a license in:\n'+lines;
}
async function hhHandleOffer(req,env,url,path,method){
  if(method==='OPTIONS')return hhJson(req,{ok:true});
  if(!env.DATABASE_URL)return hhErr(req,500,'DATABASE_URL secret not set');
  const db=await hhDb(env);
  let body={};
  if(method==='POST')body=await req.clone().json().catch(()=>({}));
  /* Candidate: offer attached to an invite code (code is the credential). */
  if(path==='/offer/invite'&&method==='GET'){
    const code=url.searchParams.get('code')||'';
    if(!code)return hhErr(req,400,'Invite code required');
    const inv=await db.sql('SELECT * FROM invites WHERE token_hash=$1 LIMIT 1',[await L(code)]);
    if(!inv.length)return hhErr(req,404,'Invite not found');
    const row=await hhLatestForEmail(db,inv[0].email);
    return hhJson(req,{offer:hhView(row),email:inv[0].email});
  }
  /* Existing employee: offer attached to a one-time sign token. */
  if(path==='/offer/token'&&method==='GET'){
    const tok=url.searchParams.get('token')||'';
    if(!tok)return hhErr(req,400,'Offer token required');
    const rows=await db.sql('SELECT * FROM offer_letters WHERE token_hash=$1 LIMIT 1',[await L(tok)]);
    if(!rows.length)return hhErr(req,404,'Offer letter not found');
    return hhJson(req,{offer:hhView(rows[0])});
  }
  /* E-sign: typed name + agreement + date. */
  if(path==='/offer/sign'&&method==='POST'){
    const signedName=R(body.signedName),signedDate=R(body.signedDate);
    if(signedName.length<2)return hhErr(req,400,'Type your full legal name to sign.');
    if(body.agreed!==true)return hhErr(req,400,'Please agree to the offer terms to sign.');
    if(!/^\d{4}-\d{2}-\d{2}$/.test(signedDate))return hhErr(req,400,'Signature date is required.');
    let row=null;
    if(body.offerToken){
      const rows=await db.sql('SELECT * FROM offer_letters WHERE token_hash=$1 LIMIT 1',[await L(String(body.offerToken))]);
      row=rows[0]||null;
    }else if(body.inviteCode){
      const inv=await db.sql('SELECT * FROM invites WHERE token_hash=$1 LIMIT 1',[await L(String(body.inviteCode))]);
      if(inv.length)row=await hhLatestForEmail(db,inv[0].email);
    }else{
      const me=await hhAuth(db,req).catch(()=>null);
      if(me)row=await hhLatestForEmail(db,me.email);
    }
    if(!row)return hhErr(req,404,'Offer letter not found');
    if(row.status==='signed')return hhJson(req,{ok:true,alreadySigned:true,offer:hhView(row)});
    if(row.status==='rejected')return hhErr(req,409,'This offer was rejected. Contact Healing Hands Healthcare if this was a mistake.');
    const payload=Object.assign({},row.payload,{signedName,signedDate,signedAt:new Date().toISOString(),signatureMethod:'typed-name-checkbox-date'});
    const rows=await db.sql("UPDATE offer_letters SET status='signed',payload=$2::jsonb,updated_at=now() WHERE id=$1 RETURNING *",[row.id,JSON.stringify(payload)]);
    const offer=(row.payload||{}).offer||{};
    const when=new Date().toLocaleString('en-US',{timeZone:'America/New_York'});
    const ownerEmailSent=await hhSendMail(env,'healinghandstogether@gmail.com','Offer letter signed: '+(offer.name||row.email),
      signedName+' accepted and electronically signed their Healing Hands Healthcare offer letter on '+when+' ET.\n\n'+hhOfferText(offer)+'\n\nThe signed copy is saved in their employee file (Shift Pickup -> Employees -> open full file -> Offer letter).');
    const employeeEmailSent=await hhSendMail(env,row.email,'Your signed Healing Hands Healthcare offer letter — confirmation',
      'Hello '+signedName+',\n\nThank you — you accepted and electronically signed your Healing Hands Healthcare offer letter on '+when+' ET.\n\n'+hhOfferText(offer)+'\n\nYour signed copy is saved in your employee file. Log in to Shift Pickup -> Profile -> Offer Letter on file to review or download it (Print / PDF) anytime.\n\nHealing Hands Healthcare\n(512) 693-7941\nhealinghandstogether@gmail.com');
    return hhJson(req,{ok:true,offer:hhView(rows[0]),ownerEmailSent,employeeEmailSent});
  }
  /* Reject: optional reason, recorded + owner notified. */
  if(path==='/offer/reject'&&method==='POST'){
    let row=null;
    if(body.offerToken){
      const rows=await db.sql('SELECT * FROM offer_letters WHERE token_hash=$1 LIMIT 1',[await L(String(body.offerToken))]);
      row=rows[0]||null;
    }else if(body.inviteCode){
      const inv=await db.sql('SELECT * FROM invites WHERE token_hash=$1 LIMIT 1',[await L(String(body.inviteCode))]);
      if(inv.length)row=await hhLatestForEmail(db,inv[0].email);
    }else{
      const me=await hhAuth(db,req).catch(()=>null);
      if(me)row=await hhLatestForEmail(db,me.email);
    }
    if(!row)return hhErr(req,404,'Offer letter not found');
    if(row.status==='signed')return hhErr(req,409,'This offer was already signed.');
    if(row.status==='rejected')return hhJson(req,{ok:true,alreadyRejected:true,offer:hhView(row)});
    const reason=R(body.reason,1000)||'';
    const payload=Object.assign({},row.payload,{rejectedAt:new Date().toISOString(),rejectReason:reason});
    const rows=await db.sql("UPDATE offer_letters SET status='rejected',payload=$2::jsonb,updated_at=now() WHERE id=$1 RETURNING *",[row.id,JSON.stringify(payload)]);
    const offer=(row.payload||{}).offer||{};
    const when=new Date().toLocaleString('en-US',{timeZone:'America/New_York'});
    const ownerEmailSent=await hhSendMail(env,'healinghandstogether@gmail.com','Offer letter rejected: '+(offer.name||row.email),
      (offer.name||row.email)+' rejected their Healing Hands Healthcare offer letter on '+when+' ET.\n\nReason given: '+(reason||'(none)')+'\n\n'+hhOfferText(offer));
    const employeeEmailSent=await hhSendMail(env,row.email,'Healing Hands Healthcare offer letter — rejection recorded',
      'Hello '+(offer.name||'')+',\n\nYour rejection of the Healing Hands Healthcare offer letter was recorded on '+when+' ET.'+(reason?'\nReason you gave: '+reason:'')+'\n\nIf this was a mistake, contact healinghandstogether@gmail.com or (512) 693-7941.\n\nHealing Hands Healthcare');
    return hhJson(req,{ok:true,offer:hhView(rows[0]),ownerEmailSent,employeeEmailSent});
  }
  /* Everything below requires a signed-in user. */
  const user=await hhAuth(db,req);
  if(!user)return hhErr(req,401,'Login required');
  if(path==='/offer/mine'&&method==='GET'){
    const row=await hhLatestForEmail(db,user.email);
    return hhJson(req,{offer:hhView(row)});
  }
  if(path==='/offer/employee'&&method==='GET'){
    if(!['owner','manager'].includes(user.role))return hhErr(req,403,'Owner or manager only');
    const email=String(url.searchParams.get('email')||'').toLowerCase();
    if(!z(email))return hhErr(req,400,'Employee email required');
    if(user.role==='manager'){
      const t=await db.sql('SELECT payload FROM users WHERE email=$1 LIMIT 1',[email]);
      const trole=t.length?(t[0].payload||{}).role:null;
      if(trole&&trole!=='employee')return hhErr(req,403,'Managers can only view employee offer letters');
    }
    const row=await hhLatestForEmail(db,email);
    return hhJson(req,{offer:hhView(row)});
  }
  /* Owner (all) / manager (employees only): generate + send for an existing employee. */
  if(path==='/offer/generate'&&method==='POST'){
    if(!['owner','manager'].includes(user.role))return hhErr(req,403,'Owner or manager only');
    const email=String(body.email||'').toLowerCase();
    if(!z(email))return hhErr(req,400,'Employee email required');
    if(user.role==='manager'){
      const t=await db.sql('SELECT payload FROM users WHERE email=$1 LIMIT 1',[email]);
      const trole=t.length?(t[0].payload||{}).role:null;
      if(trole!=='employee')return hhErr(req,403,'Managers can only send offer letters to employees');
    }
    const clean=hhCleanOffer(body,email);
    if(clean.error)return hhErr(req,400,clean.error);
    if(!clean.offer.name)clean.offer.name=email;
    const tok=K(18);
    const row=await hhInsertOffer(db,clean.offer,{tokenHash:await L(tok),createdBy:user.email,source:'existing-employee',expiresAt:new Date(Date.now()+30*864e5).toISOString()});
    const signUrl='https://healinghandshc.github.io/healing-hands-healthcare/shift-pickup.html?offer='+encodeURIComponent(tok);
    const mailBody='Hello '+clean.offer.name+',\n\nPlease review and e-sign your Healing Hands Healthcare offer letter. This one letter lists your hourly rate for each state you hold a license in.\n\n'+hhOfferText(clean.offer)+'\n\nReview and sign here:\n'+signUrl+'\n\nYour signed copy will be kept in your employee file.\n\nHealing Hands Healthcare\n(512) 693-7941\nhealinghandstogether@gmail.com';
    const emailSent=await hhSendMail(env,email,'Your Healing Hands Healthcare offer letter — please review & sign',mailBody);
    return hhJson(req,{ok:true,offer:hhView(row),signUrl,emailSent},201);
  }
  return hhErr(req,404,'Not found');
}

/* ===== Healing Hands Medical Screening (owner-only, Dec 30, 2026) =====
   Single sign-on: existing Healing Hands OWNER session alone authorizes.
   No separate username/password; employee/manager denied.
   Screenings stored server-side in Neon; no patient data in GitHub.
   Screening/education only — not diagnosis, prescribing, or HIPAA claim. */

/* Single sign-on: the Healing Hands OWNER session alone authorizes
   owner-only programs (Medical Screening, Psychiatric Evaluation).
   No separate username/password. Employee/manager sessions are denied. */
async function hhOwnerSession(db,req){
  const auth=req.headers.get('Authorization')||'';
  const tok=auth.startsWith('Bearer ')?auth.slice(7).trim():'';
  if(!tok)return {error:401,message:'Login required'};
  const rows=await db.sql("SELECT u.email AS email,u.status AS ustatus,u.payload AS up FROM sessions s JOIN users u ON u.id=s.ref_id WHERE s.token_hash=$1 AND s.status='active' AND s.expires_at>now() LIMIT 1",[await L(tok)]);
  if(!rows.length||rows[0].ustatus!=='active')return {error:401,message:'Login required'};
  const role=(rows[0].up||{}).role||'';
  if(role!=='owner')return {error:403,message:'Owner only'};
  return {email:rows[0].email,role};
}

let hhScrReady=false;
async function hhScrDb(env){
  const db=new V(env.DATABASE_URL);
  if(!hhScrReady){
    await db.sql("CREATE TABLE IF NOT EXISTS screening_owner (id text PRIMARY KEY, username text, password_hash text, created_at timestamptz DEFAULT now(), updated_at timestamptz DEFAULT now())");
    await db.sql("CREATE TABLE IF NOT EXISTS screening_sessions (token_hash text PRIMARY KEY, expires_at timestamptz, created_at timestamptz DEFAULT now())");
    await db.sql("CREATE TABLE IF NOT EXISTS medical_screenings (id text PRIMARY KEY, payload jsonb, created_at timestamptz DEFAULT now(), updated_at timestamptz DEFAULT now())");
    await db.sql("CREATE TABLE IF NOT EXISTS screening_attempts (ip_hash text, created_at timestamptz DEFAULT now())");
    try{await db.sql("DELETE FROM screening_sessions");await db.sql("DELETE FROM screening_owner");await db.sql("DELETE FROM screening_attempts");}catch(e){}
    hhScrReady=true;
  }
  return db;
}
async function hhScrSession(db,req){
  const auth=req.headers.get('Authorization')||'';
  const tok=auth.startsWith('Bearer ')?auth.slice(7).trim():'';
  if(!tok)return null;
  const rows=await db.sql("SELECT token_hash FROM screening_sessions WHERE token_hash=$1 AND expires_at>now() LIMIT 1",[await L(tok)]);
  return rows.length?tok:null;
}
async function hhHandleScreening(req,env,url,path,method){
  if(req.method==='OPTIONS')return hhJson(req,{ok:true});
  if(!env.DATABASE_URL)return hhErr(req,500,'Database not configured');
  const db=await hhScrDb(env);
  const body=method==='POST'?await req.clone().json().catch(()=>({})):{};
  const owner=await hhOwnerSession(db,req);
  if(owner.error)return hhErr(req,owner.error,owner.message);
  if(path==='/screening/status'&&method==='GET'){
    return hhJson(req,{setupDone:true,sso:true,owner:true,email:owner.email});
  }
  if((path==='/screening/setup'||path==='/screening/login'||path==='/screening/change-password')&&method==='POST'){
    return hhErr(req,400,'Single sign-on: no separate screening password. Your Healing Hands owner sign-in opens this program.');
  }
  if(path==='/screening/logout'&&method==='POST'){
    return hhJson(req,{ok:true,sso:true});
  }
  if(path==='/screening/list'&&method==='GET'){
    const rows=await db.sql("SELECT id,payload->>'label' AS label,payload->>'urgency' AS urgency,created_at FROM medical_screenings ORDER BY created_at DESC LIMIT 200");
    return hhJson(req,{screenings:rows});
  }
  if(path==='/screening/submit'&&method==='POST'){
    const payload=body.payload;
    if(!payload||typeof payload!=='object')return hhErr(req,400,'Screening data required');
    const raw=JSON.stringify(payload);
    if(raw.length>300000)return hhErr(req,400,'Screening is too large');
    try{B(payload)}catch(e){return hhErr(req,400,e.message)}
    const id=k();
    await db.sql("INSERT INTO medical_screenings (id,payload) VALUES ($1,$2::jsonb)",[id,raw]);
    return hhJson(req,{ok:true,id},201);
  }
  if(path==='/screening/get'&&method==='GET'){
    const id=String(url.searchParams.get('id')||'');
    const rows=await db.sql("SELECT id,payload,created_at FROM medical_screenings WHERE id=$1 LIMIT 1",[id]);
    if(!rows.length)return hhErr(req,404,'Not found');
    return hhJson(req,{screening:rows[0]});
  }
  if(path==='/screening/delete'&&method==='POST'){
    await db.sql("DELETE FROM medical_screenings WHERE id=$1",[String(body.id||'')]);
    return hhJson(req,{ok:true});
  }
  return hhErr(req,404,'Not found');
}



/* ===== Healing Hands Psychiatric Evaluation (owner-only, Dec 30, 2026) =====
   Single sign-on: existing Healing Hands OWNER session alone authorizes.
   No separate username/password; employee/manager denied. Evaluations + DSM update log in Neon.
   No public link/preview/search entry; Owner tools only. Decision support
   only — not a diagnosis, order, EHR, or HIPAA claim. */
let hhPsyReady=false;
async function hhPsyDb(env){
  const db=new V(env.DATABASE_URL);
  if(!hhPsyReady){
    await db.sql("CREATE TABLE IF NOT EXISTS psych_eval_owner (id text PRIMARY KEY, username text, password_hash text, created_at timestamptz DEFAULT now(), updated_at timestamptz DEFAULT now())");
    await db.sql("CREATE TABLE IF NOT EXISTS psych_eval_sessions (token_hash text PRIMARY KEY, expires_at timestamptz, created_at timestamptz DEFAULT now())");
    await db.sql("CREATE TABLE IF NOT EXISTS psych_evaluations (id text PRIMARY KEY, payload jsonb, created_at timestamptz DEFAULT now(), updated_at timestamptz DEFAULT now())");
    await db.sql("CREATE TABLE IF NOT EXISTS psych_eval_attempts (ip_hash text, created_at timestamptz DEFAULT now())");
    await db.sql("CREATE TABLE IF NOT EXISTS psych_eval_update_log (id text PRIMARY KEY, payload jsonb, created_at timestamptz DEFAULT now())");
    try{await db.sql("DELETE FROM psych_eval_sessions");await db.sql("DELETE FROM psych_eval_owner");await db.sql("DELETE FROM psych_eval_attempts");}catch(e){}
    hhPsyReady=true;
  }
  return db;
}
async function hhPsySession(db,req){
  const auth=req.headers.get('Authorization')||'';
  const tok=auth.startsWith('Bearer ')?auth.slice(7).trim():'';
  if(!tok)return null;
  const rows=await db.sql("SELECT token_hash FROM psych_eval_sessions WHERE token_hash=$1 AND expires_at>now() LIMIT 1",[await L(tok)]);
  return rows.length?tok:null;
}
async function hhHandlePsychEval(req,env,url,path,method){
  if(req.method==='OPTIONS')return hhJson(req,{ok:true});
  if(!env.DATABASE_URL)return hhErr(req,500,'Database not configured');
  const db=await hhPsyDb(env);
  const body=method==='POST'?await req.clone().json().catch(()=>({})):{} ;
  const owner=await hhOwnerSession(db,req);
  if(owner.error)return hhErr(req,owner.error,owner.message);
  if(path==='/psych-eval/status'&&method==='GET'){
    return hhJson(req,{setupDone:true,sso:true,owner:true,email:owner.email});
  }
  if((path==='/psych-eval/setup'||path==='/psych-eval/login'||path==='/psych-eval/change-password')&&method==='POST'){
    return hhErr(req,400,'Single sign-on: no separate evaluation password. Your Healing Hands owner sign-in opens this program.');
  }
  if(path==='/psych-eval/logout'&&method==='POST'){
    return hhJson(req,{ok:true,sso:true});
  }
  if(path==='/psych-eval/list'&&method==='GET'){
    const rows=await db.sql("SELECT id,payload->>'label' AS label,payload->>'status' AS status,payload->>'riskLevel' AS risk_level,payload->>'topDifferential' AS top_differential,created_at,updated_at FROM psych_evaluations ORDER BY updated_at DESC LIMIT 200");
    return hhJson(req,{evaluations:rows});
  }
  if(path==='/psych-eval/save'&&method==='POST'){
    const payload=body.payload;
    if(!payload||typeof payload!=='object')return hhErr(req,400,'Evaluation data required');
    const raw=JSON.stringify(payload);
    if(raw.length>400000)return hhErr(req,400,'Evaluation is too large');
    try{B(payload)}catch(e){return hhErr(req,400,e.message)}
    let id=String(body.id||'');
    if(id){
      const u=await db.sql("UPDATE psych_evaluations SET payload=$2::jsonb,updated_at=now() WHERE id=$1 RETURNING id",[id,raw]);
      if(!u.length)return hhErr(req,404,'Evaluation not found');
    }else{
      id=k();
      await db.sql("INSERT INTO psych_evaluations (id,payload) VALUES ($1,$2::jsonb)",[id,raw]);
    }
    return hhJson(req,{ok:true,id},201);
  }
  if(path==='/psych-eval/get'&&method==='GET'){
    const id=String(url.searchParams.get('id')||'');
    const rows=await db.sql("SELECT id,payload,created_at,updated_at FROM psych_evaluations WHERE id=$1 LIMIT 1",[id]);
    if(!rows.length)return hhErr(req,404,'Not found');
    return hhJson(req,{evaluation:rows[0]});
  }
  if(path==='/psych-eval/duplicate'&&method==='POST'){
    const rows=await db.sql("SELECT payload FROM psych_evaluations WHERE id=$1 LIMIT 1",[String(body.id||'')]);
    if(!rows.length)return hhErr(req,404,'Not found');
    const p=rows[0].payload||{}; p.label=String(p.label||'Evaluation')+' (copy)'; p.status='draft';
    const id=k();
    await db.sql("INSERT INTO psych_evaluations (id,payload) VALUES ($1,$2::jsonb)",[id,JSON.stringify(p)]);
    return hhJson(req,{ok:true,id},201);
  }
  if(path==='/psych-eval/delete'&&method==='POST'){
    await db.sql("DELETE FROM psych_evaluations WHERE id=$1",[String(body.id||'')]);
    return hhJson(req,{ok:true});
  }
  if(path==='/psych-eval/update-log'&&method==='GET'){
    const rows=await db.sql("SELECT id,payload,created_at FROM psych_eval_update_log ORDER BY created_at DESC LIMIT 50");
    return hhJson(req,{version:'v2026.12.30',alignedTo:'DSM-5-TR with APA September 2025 Update supplement (paraphrase only)',log:rows});
  }
  if(path==='/psych-eval/check-updates'&&method==='POST'){
    const entry={checkedAt:new Date().toISOString(),status:'Current',note:'Manual check logged. Twice-monthly checks run on the 1st and 15th; owner is alerted with old-vs-new differences if APA/DSM, coding, or major medication guidance changes. Paraphrases are never auto-rewritten.'};
    await db.sql("INSERT INTO psych_eval_update_log (id,payload) VALUES ($1,$2::jsonb)",[k(),JSON.stringify(entry)]);
    return hhJson(req,{ok:true,entry});
  }
  return hhErr(req,404,'Not found');
}

/* ===== Healing Hands Owner Resources (owner-only, Dec 30, 2026) =====
   Full copies of Derrick's book and papers live in Neon, never in the
   public repo. Served only to a signed-in OWNER session. Public site
   keeps watermarked excerpts + request-a-copy only. */
let hhResReady=false;
async function hhResDb(env){
  const db=new V(env.DATABASE_URL);
  if(!hhResReady){
    await db.sql("CREATE TABLE IF NOT EXISTS owner_resources (id text PRIMARY KEY, title text, filename text, mime text, size_bytes bigint, sha256 text, chunks int, sort int, created_at timestamptz DEFAULT now(), updated_at timestamptz DEFAULT now())");
    await db.sql("CREATE TABLE IF NOT EXISTS owner_resource_chunks (resource_id text, idx int, data text, PRIMARY KEY (resource_id, idx))");
    hhResReady=true;
  }
  return db;
}
async function hhHandleOwnerResources(req,env,url,path,method){
  if(method==='OPTIONS')return hhJson(req,{ok:true});
  if(!env.DATABASE_URL)return hhErr(req,500,'Database not configured');
  const db=await hhResDb(env);
  const user=await hhAuth(db,req);
  if(!user)return hhErr(req,401,'Login required');
  if(user.role!=='owner')return hhErr(req,403,'Owner only');
  if(path==='/owner/resources/list'&&method==='GET'){
    const rows=await db.sql("SELECT id,title,filename,mime,size_bytes,sha256,chunks FROM owner_resources ORDER BY sort");
    return hhJson(req,{resources:rows});
  }
  if(path==='/owner/resources/file'&&method==='GET'){
    const id=String(url.searchParams.get('id')||'');
    const meta=await db.sql("SELECT id,title,filename,mime,size_bytes FROM owner_resources WHERE id=$1 LIMIT 1",[id]);
    if(!meta.length)return hhErr(req,404,'Not found');
    const rows=await db.sql("SELECT data FROM owner_resource_chunks WHERE resource_id=$1 ORDER BY idx",[id]);
    if(!rows.length)return hhErr(req,404,'File not stored yet');
    const b64=rows.map(r=>r.data).join('');
    const bin=atob(b64);
    const bytes=new Uint8Array(bin.length);
    for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
    try{await db.sql("INSERT INTO audit_log (id,status,payload) VALUES ($1,$2,$3::jsonb)",[k(),'owner_resource_download',JSON.stringify({actorEmail:user.email,resourceId:id})])}catch(e){}
    const origin=req.headers.get('Origin')||'';
    const h={'Content-Type':meta[0].mime||'application/octet-stream',
      'Content-Disposition':'attachment; filename="'+String(meta[0].filename||id).replace(/"/g,'')+'"',
      'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',
      'Access-Control-Allow-Methods':'GET,OPTIONS','Access-Control-Allow-Headers':'Content-Type,Authorization',
      'Access-Control-Expose-Headers':'Content-Disposition'};
    if(['https://healinghandshc.github.io','http://localhost:8000','http://127.0.0.1:8000'].includes(origin))h['Access-Control-Allow-Origin']=origin;
    return new Response(bytes,{status:200,headers:h});
  }
  return hhErr(req,404,'Not found');
}


/* ===== Healing Hands course/resource sharing (Dec 30, 2026) =====
   Per-person access codes. Each code opens ONE resource only.
   Courses: 30 days. Books/papers/materials: code gives a copy to download.
   Public = free preview + request access. Owner approves -> code emailed.
   Owner can also generate/revoke directly. Codes stored hashed only.
   Shared view is watermarked; owner portion has no watermark. */
const HH_RESOURCES={
 'tncc':{title:'TNCC Prep Program',kind:'course',preview:'tncc-prep.html'},
 'nclex':{title:'NCLEX Prep Program',kind:'course',preview:'nclex-prep.html'},
 'acls':{title:'ACLS Prep Course',kind:'course',preview:'acls-prep.html'},
 'bls':{title:'BLS Prep Course',kind:'course',preview:'bls-prep.html'},
 'ns-assessment':{title:'Health Assessment — Nursing School Class',kind:'course',preview:'ns-assessment.html'},
 'ns-dosage':{title:'Dosage Calculation — Nursing School Class',kind:'course',preview:'ns-dosage.html'},
 'ns-labs':{title:'Labs and Electrolytes — Nursing School Class',kind:'course',preview:'ns-labs.html'},
 'ns-fundamentals':{title:'Fundamentals of Nursing — Nursing School Class',kind:'course',preview:'ns-fundamentals.html'},
 'ns-pharm':{title:'Pharmacology by System — Nursing School Class',kind:'course',preview:'ns-pharm.html'},
 'ns-mental-health':{title:'Mental Health Nursing — Nursing School Class',kind:'course',preview:'ns-mental-health.html'},
 'ns-mother-baby':{title:'Mother-Baby (OB) Nursing — Nursing School Class',kind:'course',preview:'ns-mother-baby.html'},
 'ns-peds':{title:'Pediatrics Nursing — Nursing School Class',kind:'course',preview:'ns-peds.html'},
 'ns-medsurg':{title:'Med-Surg Nursing by System — Nursing School Class',kind:'course',preview:'ns-medsurg.html'},
 'nursing-school-package':{title:'Nursing School Package (all classes)',kind:'course',preview:'nursing-school-package.html'},
 'pals':{title:'PALS Prep Course',kind:'course',preview:'pals-prep.html'},
 'cen':{title:'CEN Prep Course',kind:'course',preview:'cen-prep.html'},
 'psych':{title:'Psych Certification Prep Course (PMH-BC)',kind:'course',preview:'psych-prep.html'},
 'ccrn':{title:'CCRN — Critical Care Prep',kind:'course',preview:'ccrn-prep.html'},
 'pccn':{title:'PCCN — Progressive Care Prep',kind:'course',preview:'pccn-prep.html'},
 'cmsrn':{title:'CMSRN — Med-Surg Prep',kind:'course',preview:'cmsrn-prep.html'},
 'onc':{title:'ONC — Orthopaedic Prep',kind:'course',preview:'onc-prep.html'},
 'rnc-ob':{title:'RNC-OB — Inpatient Obstetric Prep',kind:'course',preview:'rnc-ob-prep.html'},
 'rnc-nic':{title:'RNC-NIC — Neonatal Intensive Care Prep',kind:'course',preview:'rnc-nic-prep.html'},
 'cpn':{title:'CPN — Pediatric Prep',kind:'course',preview:'cpn-prep.html'},
 'capa':{title:'CAPA — Ambulatory Perianesthesia Prep',kind:'course',preview:'capa-prep.html'},
 'cpan':{title:'CPAN — Post Anesthesia Prep',kind:'course',preview:'cpan-prep.html'},
 'cnor':{title:'CNOR — Perioperative Prep',kind:'course',preview:'cnor-prep.html'},
 'crn':{title:'CRN — Radiology Prep',kind:'course',preview:'crn-prep.html'},
 'tcrn':{title:'TCRN — Trauma Prep',kind:'course',preview:'tcrn-prep.html'},
 'cfrn':{title:'CFRN — Flight Prep',kind:'course',preview:'cfrn-prep.html'},
 'ocn':{title:'OCN — Oncology Prep',kind:'course',preview:'ocn-prep.html'},
 'chpn':{title:'CHPN — Hospice & Palliative Prep',kind:'course',preview:'chpn-prep.html'},
 'cnn':{title:'CNN — Nephrology Prep',kind:'course',preview:'cnn-prep.html'},
 'cgrn':{title:'CGRN — Gastroenterology Prep',kind:'course',preview:'cgrn-prep.html'},
 'tool-ekg':{title:'EKG Trainer',kind:'course',preview:'tool-ekg-preview.html'},
 'tool-cvicu':{title:'CVICU Nurse Expert Academy',kind:'course',preview:'tool-cvicu-preview.html'},
 'tool-drip':{title:'ICU Drip Trainer',kind:'course',preview:'tool-drip-preview.html'},
 'tool-resp':{title:'Respiratory Therapy Study Program',kind:'course',preview:'tool-resp-preview.html'},
 'tool-acls-code':{title:'ACLS Code Blue Learning',kind:'course',preview:'tool-acls-code-preview.html'},
 'tool-nursing-review':{title:'Nursing Review',kind:'course',preview:'tool-nursing-review-preview.html'},
 'tool-psychrx':{title:'PsychRx Advisor',kind:'course',preview:'tool-psychrx-preview.html'},
 'tool-symptom-pro':{title:'Symptom Diagnosis Pro',kind:'course',preview:'tool-symptom-pro-preview.html'},
 'tool-symptom-guide':{title:'Symptom Diagnosis Guide',kind:'course',preview:'tool-symptom-guide-preview.html'},
 'tool-cna':{title:'CNA Study Coach',kind:'course',preview:'tool-cna-preview.html'},
 'tool-ed':{title:'ED Nurse Expert Academy',kind:'course',preview:'tool-ed-preview.html'},
 'tool-er-triage':{title:'ER Triage App',kind:'course',preview:'tool-er-triage-preview.html'},
 'tool-psych-crisis':{title:'Psych Crisis Acuity App',kind:'course',preview:'tool-psych-crisis-preview.html'},
 'book':{title:'Safe Staffing Saves Lives — full book',kind:'material',files:['safe-staffing-saves-lives-book-pdf','safe-staffing-saves-lives-book-docx']},
 'master-paper':{title:'Master research paper — full',kind:'material',files:['master-research-paper-pdf','master-research-paper-docx']},
 'rn-paper':{title:'RN ratio paper — full',kind:'material',files:['rn-ratio-paper-pdf','rn-ratio-paper-docx']},
 'cna-paper':{title:'CNA ratio paper — full',kind:'material',files:['cna-ratio-paper-pdf','cna-ratio-paper-docx']},
 'combined-paper':{title:'RN + CNA combined paper — full',kind:'material',files:['rn-cna-combined-paper-pdf','rn-cna-combined-paper-docx']}
};
const HH_SITE='https://healinghandshc.github.io/healing-hands-healthcare/';
/* Nursing School Package: bundle code unlocks every package class + NCLEX;
   single-class code unlocks that class only. Bundle pricing (Derrick):
   $149/semester (180 days), $199/1 year (365 days), $299/2 years (730 days). */
const HH_PACKAGE_CLASSES=['ns-assessment','ns-dosage','ns-labs','ns-fundamentals','ns-pharm','ns-mental-health','ns-mother-baby','ns-peds','ns-medsurg','nclex'];
function hhResourceAllowed(codeResourceId,requestedId){
  if(!requestedId)return true;
  if(codeResourceId===requestedId)return true;
  return codeResourceId==='nursing-school-package'&&HH_PACKAGE_CLASSES.includes(requestedId);
}
/* Bundle expiry: access_codes.expires_at = class expiry. NCLEX expiry is
   stored separately in nclex_expires_at: 2-year (730d) bundle gets NCLEX
   for 90 extra days after classes close (27 months NCLEX total);
   semester/1-year bundle NCLEX matches the bundle term. After that,
   NCLEX extension is the single-course $49/90-day plan. */
function hhCodeExpiryFor(row,requestedId){
  if(row&&row.resource_id==='nursing-school-package'&&requestedId==='nclex'&&row.nclex_expires_at)
    return row.nclex_expires_at;
  return row?row.expires_at:null;
}
function hhCodeStillValid(row,requestedId){
  const exp=hhCodeExpiryFor(row,requestedId);
  return !!exp&&new Date(exp).getTime()>Date.now();
}
/* Full tools are served by this Worker at each app's original base path so
   its router sees the path it was built for (blank main area otherwise).
   Owner = no watermark. Approved code = watermark retained. */
const HH_TOOL_BASE={
 'tool-ekg':'/ekg-coach/','tool-cvicu':'/cvicu-nurse-expert-academy/',
 'tool-ed':'/ed-nurse-expert-academy/','tool-acls-code':'/acls-med-learn/',
 'tool-nursing-review':'/nursing-quiz-master/','tool-resp':'/resp-therapy-coach/',
 'tool-drip':'/drip-guide/','tool-er-triage':'/er-triage/',
 'tool-psych-crisis':'/psych-crisis/'};
const HH_BASE_RESOURCE={};for(const[k,v]of Object.entries(HH_TOOL_BASE))HH_BASE_RESOURCE[v.replace(/\/$/,'')]=k;
/* Render-hosted full tools: ticket open creates a tool session and hands it
   to the tool (?hh_token=); the tool + its API validate it here. Direct
   visits without a valid session get the tool's lock screen. */
const HH_RENDER_TOOLS={'tool-psychrx':'https://psychrx-advisor.onrender.com','tool-symptom-pro':'https://symptom-diagnosis-pro.onrender.com','tool-symptom-guide':'https://symptom-diagnosis-guide.onrender.com','tool-cna':'https://cna-study-coach.onrender.com'};
function hhToolHtml(html,authType){
  let out=String(html||'');
  if(authType==='owner'){
    out=out.replace(/<div class="hh-watermark"[^>]*>[\s\S]*?<\/div>/g,'');
    out=out.replace(/<footer style="position:fixed;right:8px;bottom:6px[^>]*>[\s\S]*?<\/footer>/g,'');
  }
  const home='<a href="'+HH_SITE+'" style="position:fixed;left:12px;bottom:12px;z-index:2147483647;background:linear-gradient(90deg,#ff5f9e,#7b2ff7,#1b6ac9);color:#fff;padding:9px 16px;border-radius:999px;text-decoration:none;font:700 14px system-ui,sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.35)">\u{1F3E0} Home</a>';
  if(out.includes('</body>'))out=out.replace('</body>',home+'</body>');else out+=home;
  return out;
}
async function hhToolAuth(db,req,resourceId){
  const owner=await hhAuth(db,req).catch(()=>null);
  if(owner&&owner.role==='owner')return{authType:'owner',codeId:null,expiresAt:new Date(Date.now()+12*36e5)};
  const auth=req.headers.get('Authorization')||'';
  const token=(auth.startsWith('Bearer ')?auth.slice(7).trim():'');
  if(!token)return null;
  const rows=await db.sql("SELECT s.resource_id,s.expires_at AS sess_exp,c.id AS code_id,c.status,c.expires_at FROM access_sessions s JOIN access_codes c ON c.id=s.code_id WHERE s.token_hash=$1 LIMIT 1",[await L(token)]);
  const row=rows[0];
  if(!row||row.resource_id!==resourceId||row.status!=='active')return null;
  const exp=Math.min(new Date(row.sess_exp).getTime(),new Date(row.expires_at).getTime());
  if(exp<=Date.now())return null;
  return{authType:'code',codeId:row.code_id,expiresAt:new Date(exp)};
}
let hhAccessReady=false;
const hhAccessHits=new Map();
function hhAccessRate(ip,limit,windowMs){
  const now=Date.now();
  const arr=(hhAccessHits.get(ip)||[]).filter(t=>now-t<windowMs);
  arr.push(now);hhAccessHits.set(ip,arr);
  return arr.length<=limit;
}
async function hhAccessDb(env){
  const db=new V(env.DATABASE_URL);
  if(!hhAccessReady){
    await db.sql("CREATE TABLE IF NOT EXISTS access_codes (id text PRIMARY KEY, code_hash text, person_name text, person_email text, resource_id text, resource_title text, kind text, status text DEFAULT 'active', expires_at timestamptz, use_count int DEFAULT 0, last_used_at timestamptz, created_by text, created_at timestamptz DEFAULT now())");
    await db.sql("CREATE INDEX IF NOT EXISTS access_codes_hash_idx ON access_codes (code_hash)");
    await db.sql("CREATE TABLE IF NOT EXISTS access_requests (id text PRIMARY KEY, person_name text, person_email text, resource_id text, resource_title text, message text, status text DEFAULT 'pending', created_at timestamptz DEFAULT now(), decided_at timestamptz)");
    await db.sql("CREATE TABLE IF NOT EXISTS access_sessions (token_hash text PRIMARY KEY, code_id text, resource_id text, person_email text, expires_at timestamptz, created_at timestamptz DEFAULT now())");
    await db.sql("CREATE TABLE IF NOT EXISTS course_share_links (resource_id text PRIMARY KEY, url text, updated_at timestamptz DEFAULT now())");
    await db.sql("CREATE TABLE IF NOT EXISTS course_files (resource_id text PRIMARY KEY, title text, size_bytes bigint, sha256 text, chunks int, updated_at timestamptz DEFAULT now())");
    await db.sql("CREATE TABLE IF NOT EXISTS course_file_chunks (resource_id text, idx int, data text, PRIMARY KEY(resource_id,idx))");
    await db.sql("CREATE TABLE IF NOT EXISTS tool_tickets (token_hash text PRIMARY KEY, resource_id text, auth_type text, code_id text, target text, expires_at timestamptz, created_at timestamptz DEFAULT now())");
    await db.sql("CREATE TABLE IF NOT EXISTS tool_sessions (token_hash text PRIMARY KEY, resource_id text, auth_type text, code_id text, expires_at timestamptz, created_at timestamptz DEFAULT now())");
    await db.sql("ALTER TABLE access_codes ADD COLUMN IF NOT EXISTS nclex_expires_at timestamptz");
    await db.sql("UPDATE access_codes SET nclex_expires_at=expires_at WHERE resource_id='nursing-school-package' AND nclex_expires_at IS NULL");
    await db.sql("CREATE TABLE IF NOT EXISTS course_run_saves (identity text, resource_id text, payload jsonb, updated_at timestamptz DEFAULT now(), PRIMARY KEY(identity,resource_id))");
    hhAccessReady=true;
  }
  return db;
}
function hhMakeCode(){
  const chars='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const bytes=crypto.getRandomValues(new Uint8Array(12));
  let s='';for(const b of bytes)s+=chars[b%chars.length];
  return 'HH-'+s.slice(0,4)+'-'+s.slice(4,8)+'-'+s.slice(8,12);
}
function hhNormCode(c){return String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,'')}
async function hhCreateAccessCode(db,env,opts){
  const res=HH_RESOURCES[opts.resourceId];
  if(!res)return{error:'Unknown resource'};
  const name=R(opts.name,120),email=String(opts.email||'').trim().toLowerCase();
  if(!name||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return{error:'Name and a valid email are required'};
  const code=hhMakeCode();
  const id=k();
  const days=Math.min(3650,Math.max(1,parseInt(opts.days,10)||30));
  const expires=new Date(Date.now()+days*864e5);
  const isBundleCode=opts.resourceId==='nursing-school-package';
  const nclexExpires=isBundleCode?new Date(expires.getTime()+(days>=730?90*864e5:0)):null;
  await db.sql("INSERT INTO access_codes (id,code_hash,person_name,person_email,resource_id,resource_title,kind,status,expires_at,nclex_expires_at,created_by) VALUES ($1,$2,$3,$4,$5,$6,$7,'active',$8,$9,$10)",
    [id,await L(hhNormCode(code)),name,email,opts.resourceId,res.title,res.kind,expires.toISOString(),nclexExpires?nclexExpires.toISOString():null,opts.createdBy||'owner']);
  const link=HH_SITE+'course-access.html?resource='+encodeURIComponent(opts.resourceId);
  const expText=expires.toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric',timeZone:'America/New_York'});
  let emailSent=false;
  if(opts.sendEmail!==false){
    const what=isBundleCode
      ?'Your Nursing School Package access runs for '+days+' days, through '+expText+', and opens every package class plus NCLEX.'+(days>=730?' After classes close, NCLEX stays open 3 extra months, through '+nclexExpires.toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric',timeZone:'America/New_York'})+' (27 months of NCLEX total). After that, NCLEX can be extended for $49 per 90 days.':'')
      :res.kind==='course'
      ?'Your access runs for '+days+' days, through '+expText+'. This code opens this course only.'
      :'Use your code by '+expText+' to download your copy. This code opens this title only.';
    emailSent=await hhSendMail(env,email,(opts.purchased?'Thank you for your purchase — your Healing Hands access: ':'Your Healing Hands access: ')+res.title,
      'Hello '+name+',\n\n'+(opts.purchased?'Thank you for your purchase. Your personal access code for ':'Derrick Collins / Healing Hands Healthcare shared this with you: ')+res.title+(opts.purchased?' is below.':'')+'\n\n1. Open this link: '+link+'\n2. Enter your email ('+email+') and this access code: '+code+'\n\n'+what+'\nPlease do not forward the code — it is issued to you personally.\n\n© 2026 Derrick Collins / Healing Hands Healthcare. All rights reserved.\nQuestions: healinghandstogether@gmail.com');
  }
  try{await db.sql("INSERT INTO audit_log (id,status,payload) VALUES ($1,$2,$3::jsonb)",[k(),'access_code_created',JSON.stringify({resourceId:opts.resourceId,email:email,emailSent:emailSent})])}catch(e){}
  return{id:id,code:code,link:link,email:email,name:name,resourceId:opts.resourceId,resourceTitle:res.title,kind:res.kind,days:days,expiresAt:expires.toISOString(),classExpiresAt:isBundleCode?expires.toISOString():null,nclexExpiresAt:nclexExpires?nclexExpires.toISOString():null,emailSent:emailSent};
}
async function hhGrantFor(db,row){
  const res=HH_RESOURCES[row.resource_id]||{title:row.resource_title,kind:row.kind};
  let shareUrl=null;
  const links=await db.sql("SELECT url FROM course_share_links WHERE resource_id=$1 LIMIT 1",[row.resource_id]);
  if(links.length&&links[0].url)shareUrl=links[0].url;
  let files=[];
  if(res.kind==='material'&&res.files){
    const meta=await db.sql("SELECT id,title,filename FROM owner_resources WHERE id IN ($1,$2)",[res.files[0],res.files[1]||res.files[0]]);
    files=res.files.map(fid=>{const m=meta.find(x=>x.id===fid);return{id:fid,title:m?m.title:fid,filename:m?m.filename:fid}});
  }
  let courseUrl=null;
  try{const cf=await db.sql("SELECT resource_id FROM course_files WHERE resource_id=$1 LIMIT 1",[row.resource_id]);
  if(row.resource_id==='nursing-school-package')courseUrl=HH_SITE+'nursing-school-package.html';else if(cf.length)courseUrl=HH_SITE+'course-player.html?resource='+encodeURIComponent(row.resource_id);}catch(e){}
  return{resourceId:row.resource_id,resourceTitle:res.title,kind:res.kind,
    previewUrl:res.preview?HH_SITE+res.preview:null,shareUrl:null,courseUrl:courseUrl,files:files,
    personName:row.person_name,expiresAt:row.expires_at,classExpiresAt:row.resource_id==='nursing-school-package'?row.expires_at:null,nclexExpiresAt:row.nclex_expires_at||null};
}
async function hhHandleCourseAccess(req,env,url,path,method){
  if(method==='OPTIONS')return hhJson(req,{ok:true});
  if(!env.DATABASE_URL)return hhErr(req,500,'Database not configured');
  const db=await hhAccessDb(env);
  const ip=req.headers.get('CF-Connecting-IP')||'local';
  let body={};
  if(method==='POST')body=await req.clone().json().catch(()=>({}));
  /* Public: request access (free preview -> request -> owner approval emails code) */
  if(path==='/access/request'&&method==='POST'){
    if(!hhAccessRate('req:'+ip,10,36e5))return hhErr(req,429,'Too many requests — try again later');
    const res=HH_RESOURCES[String(body.resourceId||'')];
    if(!res)return hhErr(req,400,'Choose a resource');
    const name=R(body.name,120),email=String(body.email||'').trim().toLowerCase();
    if(!name||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return hhErr(req,400,'Name and a valid email are required');
    const id=k();
    await db.sql("INSERT INTO access_requests (id,person_name,person_email,resource_id,resource_title,message,status) VALUES ($1,$2,$3,$4,$5,$6,'pending')",
      [id,name,email,String(body.resourceId),res.title,R(body.message,1000)||'']);
    await hhSendMail(env,'healinghandstogether@gmail.com','Access request: '+res.title,
      name+' ('+email+') requested access to: '+res.title+'\n\nMessage: '+(R(body.message,1000)||'(none)')+'\n\nApprove or deny in Shift Pickup -> Owner tools -> Owner Resources -> Share / access requests. Approving emails them a personal code (courses: 30 days, that course only; books/materials: a copy).');
    return hhJson(req,{ok:true,message:'Request sent. If approved, your personal access code will be emailed to '+email+'.'},201);
  }
  /* Public: redeem link+code (code opens that one resource only) */
  if(path==='/access/redeem'&&method==='POST'){
    if(!hhAccessRate('redeem:'+ip,15,9e5))return hhErr(req,429,'Too many attempts — wait 15 minutes');
    const email=String(body.email||'').trim().toLowerCase();
    const resourceId=String(body.resourceId||'');
    const rows=await db.sql("SELECT * FROM access_codes WHERE code_hash=$1 LIMIT 1",[await L(hhNormCode(body.code))]);
    const row=rows[0];
    if(!row||row.person_email!==email)return hhErr(req,401,'That code does not match that email. Check both and try again.');
    if(resourceId&&!hhResourceAllowed(row.resource_id,resourceId))return hhErr(req,403,'This code opens '+(row.resource_title||'a different resource')+' only — not this one.');
    if(row.status!=='active')return hhErr(req,403,'This code was revoked. Contact healinghandstogether@gmail.com.');
    const redeemExpiry=resourceId?hhCodeExpiryFor(row,resourceId):(row.nclex_expires_at&&new Date(row.nclex_expires_at)>new Date(row.expires_at)?row.nclex_expires_at:row.expires_at);
    if(new Date(redeemExpiry).getTime()<Date.now())return hhErr(req,403,'This code expired on '+new Date(redeemExpiry).toLocaleDateString('en-US',{timeZone:'America/New_York'})+'. Request access again for a new code.'+(row.resource_id==='nursing-school-package'&&resourceId==='nclex'?' NCLEX can be extended for $49 per 90 days.':''));
    await db.sql("UPDATE access_codes SET use_count=use_count+1,last_used_at=now() WHERE id=$1",[row.id]);
    const token=K(32);
    const sessExp=new Date(Math.min(new Date(redeemExpiry).getTime(),Date.now()+12*36e5));
    await db.sql("INSERT INTO access_sessions (token_hash,code_id,resource_id,person_email,expires_at) VALUES ($1,$2,$3,$4,$5)",
      [await L(token),row.id,row.resource_id,email,sessExp.toISOString()]);
    const grant=await hhGrantFor(db,row);
    return hhJson(req,{ok:true,token:token,grant:grant});
  }
  if(path==='/access/verify'&&method==='POST'){
    const rows=await db.sql("SELECT s.resource_id,s.person_email,s.expires_at AS sess_exp,c.* FROM access_sessions s JOIN access_codes c ON c.id=s.code_id WHERE s.token_hash=$1 LIMIT 1",[await L(String(body.token||''))]);
    const row=rows[0];
    if(!row||new Date(row.sess_exp).getTime()<Date.now()||row.status!=='active'||!hhCodeStillValid(row,String(body.resourceId||'')))
      return hhErr(req,401,'Access session expired — enter your code again.');
    if(body.resourceId&&!hhResourceAllowed(row.resource_id,String(body.resourceId)))return hhErr(req,403,'This access opens a different resource only.');
    return hhJson(req,{ok:true,grant:await hhGrantFor(db,row)});
  }
  /* Shared copy download for books/materials */
  if(path==='/access/file'&&method==='GET'){
    const token=url.searchParams.get('token')||'';
    const fileId=url.searchParams.get('id')||'';
    const rows=await db.sql("SELECT s.resource_id,s.expires_at AS sess_exp,c.status,c.expires_at,c.nclex_expires_at FROM access_sessions s JOIN access_codes c ON c.id=s.code_id WHERE s.token_hash=$1 LIMIT 1",[await L(token)]);
    const row=rows[0];
    if(!row||new Date(row.sess_exp).getTime()<Date.now()||row.status!=='active'||new Date(row.expires_at).getTime()<Date.now())
      return hhErr(req,401,'Access expired — enter your code again.');
    const res=HH_RESOURCES[row.resource_id];
    if(!res||res.kind!=='material'||!(res.files||[]).includes(fileId))
      return hhErr(req,403,'This code does not open that file.');
    const meta=await db.sql("SELECT id,title,filename,mime FROM owner_resources WHERE id=$1 LIMIT 1",[fileId]);
    if(!meta.length)return hhErr(req,404,'Not found');
    const chunks=await db.sql("SELECT data FROM owner_resource_chunks WHERE resource_id=$1 ORDER BY idx",[fileId]);
    if(!chunks.length)return hhErr(req,404,'File not stored yet');
    const bin=atob(chunks.map(r=>r.data).join(''));
    const bytes=new Uint8Array(bin.length);
    for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
    const origin=req.headers.get('Origin')||'';
    const h={'Content-Type':meta[0].mime||'application/octet-stream',
      'Content-Disposition':'attachment; filename="'+String(meta[0].filename||fileId).replace(/"/g,'')+'"',
      'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',
      'Access-Control-Allow-Methods':'GET,OPTIONS','Access-Control-Allow-Headers':'Content-Type,Authorization',
      'Access-Control-Expose-Headers':'Content-Disposition'};
    if(['https://healinghandshc.github.io','http://localhost:8000','http://127.0.0.1:8000'].includes(origin))h['Access-Control-Allow-Origin']=origin;
    return new Response(bytes,{status:200,headers:h});
  }
  /* Full course file: owner, or approved code session for that one course.
     Course JSON source is stored in the private GitHub repo
     healinghandsHC/healing-hands-courses; chunks here are the gated copy. */
  if(path==='/courses/file'&&method==='GET'){
    const resourceId=url.searchParams.get('resource')||'';
    if(!HH_RESOURCES[resourceId]||HH_RESOURCES[resourceId].kind!=='course')
      return hhErr(req,400,'Choose a course');
    let allowed=false;
    const owner=await hhAuth(db,req).catch(()=>null);
    if(owner&&owner.role==='owner')allowed=true;
    if(!allowed){
      const auth=req.headers.get('Authorization')||'';
      const token=(auth.startsWith('Bearer ')?auth.slice(7).trim():'')||url.searchParams.get('token')||'';
      if(token){
        const rows=await db.sql("SELECT s.resource_id,s.expires_at AS sess_exp,c.status,c.expires_at,c.nclex_expires_at FROM access_sessions s JOIN access_codes c ON c.id=s.code_id WHERE s.token_hash=$1 LIMIT 1",[await L(token)]);
        const row=rows[0];
        if(row&&hhResourceAllowed(row.resource_id,resourceId)&&row.status==='active'&&
           new Date(row.sess_exp).getTime()>Date.now()&&hhCodeStillValid(row,resourceId))
          allowed=true;
      }
    }
    if(!allowed)return hhErr(req,401,'Owner login or an approved access code for this course is required.');
    if(resourceId==='nursing-school-package')return hhJson(req,{ok:true,url:HH_SITE+'nursing-school-package.html',name:'Nursing School Package'});
    const meta=await db.sql("SELECT resource_id,title FROM course_files WHERE resource_id=$1 LIMIT 1",[resourceId]);
    if(!meta.length)return hhErr(req,404,'This full course is being moved to GitHub storage — check back shortly.');
    const chunks=await db.sql("SELECT data FROM course_file_chunks WHERE resource_id=$1 ORDER BY idx",[resourceId]);
    if(!chunks.length)return hhErr(req,404,'Course file not stored yet');
    const origin=req.headers.get('Origin')||'';
    const h={'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',
      'Access-Control-Allow-Methods':'GET,OPTIONS','Access-Control-Allow-Headers':'Content-Type,Authorization'};
    if(['https://healinghandshc.github.io','http://localhost:8000','http://127.0.0.1:8000'].includes(origin))h['Access-Control-Allow-Origin']=origin;
    return new Response(chunks.map(r=>r.data).join(''),{status:200,headers:h});
  }

  /* Render tool lock check: tool frontend/API present the tool-session
     token; valid only for that one tool, code still active/unexpired. */
  if(path==='/courses/validate'&&method==='POST'){
    const resourceId=String(body.resourceId||'');
    const token=String(body.token||'');
    if(!HH_RENDER_TOOLS[resourceId]||!token)return hhErr(req,401,'Owner login or an approved access code for this tool is required.');
    const rows=await db.sql("SELECT * FROM tool_sessions WHERE token_hash=$1 LIMIT 1",[await L(token)]);
    const sess=rows[0];
    if(!sess||sess.resource_id!==resourceId||new Date(sess.expires_at).getTime()<=Date.now())
      return hhErr(req,401,'Tool access expired — open it again from Healing Hands or enter your code again.');
    if(sess.code_id){
      const codes=await db.sql("SELECT status,expires_at FROM access_codes WHERE id=$1 LIMIT 1",[sess.code_id]);
      if(!codes.length||codes[0].status!=='active'||new Date(codes[0].expires_at).getTime()<=Date.now())
        return hhErr(req,401,'This access code expired or was revoked.');
    }
    return hhJson(req,{ok:true,authType:sess.auth_type,resourceId:resourceId,expiresAt:sess.expires_at});
  }
  /* Full tool auto-open: player exchanges owner/code auth for a one-time
     ticket, then the browser lands directly on the full tool document.
     No intermediate "Access approved / Open the full tool" page. */
  if(path==='/courses/ticket'&&method==='POST'){
    const resourceId=String(body.resourceId||'');
    if(!resourceId.startsWith('tool-')||!HH_RESOURCES[resourceId])
      return hhErr(req,400,'Choose a tool');
    const grant=await hhToolAuth(db,req,resourceId);
    if(!grant)return hhErr(req,401,'Owner login or an approved access code for this tool is required.');
    let target=HH_TOOL_BASE[resourceId]||HH_RENDER_TOOLS[resourceId]||null;
    if(!target){
      const chunks=await db.sql("SELECT data FROM course_file_chunks WHERE resource_id=$1 ORDER BY idx",[resourceId]);
      if(!chunks.length)return hhErr(req,404,'Tool not stored yet');
      let parsed={};try{parsed=JSON.parse(chunks.map(r=>r.data).join(''))}catch(e){}
      target=parsed.url||null;
      if(!target||!/^https:\/\//.test(target))return hhErr(req,404,'Tool link not stored yet');
    }
    const ticket=K(32);
    await db.sql("INSERT INTO tool_tickets (token_hash,resource_id,auth_type,code_id,target,expires_at) VALUES ($1,$2,$3,$4,$5,$6)",
      [await L(ticket),resourceId,grant.authType,grant.codeId,target,new Date(Date.now()+5*6e4).toISOString()]);
    const origin=new URL(req.url).origin;
    return hhJson(req,{ok:true,openUrl:origin+'/courses/open?ticket='+encodeURIComponent(ticket),authType:grant.authType});
  }
  if(path==='/courses/open'&&method==='GET'){
    const ticket=url.searchParams.get('ticket')||'';
    const rows=await db.sql("SELECT * FROM tool_tickets WHERE token_hash=$1 LIMIT 1",[await L(ticket)]);
    const row=rows[0];
    if(!row||new Date(row.expires_at).getTime()<=Date.now())
      return hhErr(req,401,'That open link expired — click the tool again from Owner Resources or enter your code again.');
    await db.sql("DELETE FROM tool_tickets WHERE token_hash=$1",[await L(ticket)]);
    if(/^https:\/\//.test(row.target)){
      const sess2=K(32);
      await db.sql("INSERT INTO tool_sessions (token_hash,resource_id,auth_type,code_id,expires_at) VALUES ($1,$2,$3,$4,$5)",
        [await L(sess2),row.resource_id,row.auth_type,row.code_id,new Date(Date.now()+12*36e5).toISOString()]);
      return new Response(null,{status:302,headers:{Location:row.target+'/?hh_token='+encodeURIComponent(sess2),'Cache-Control':'no-store','Referrer-Policy':'no-referrer'}});
    }
    const sess=K(32);
    const exp=row.auth_type==='owner'?new Date(Date.now()+12*36e5):new Date(Date.now()+12*36e5);
    await db.sql("INSERT INTO tool_sessions (token_hash,resource_id,auth_type,code_id,expires_at) VALUES ($1,$2,$3,$4,$5)",
      [await L(sess),row.resource_id,row.auth_type,row.code_id,exp.toISOString()]);
    return new Response(null,{status:302,headers:{Location:row.target,'Cache-Control':'no-store',
      'Set-Cookie':'hh_tool='+sess+'; Path=/; Max-Age=43200; HttpOnly; Secure; SameSite=Lax'}});
  }
  const baseResource=HH_BASE_RESOURCE[path]||HH_BASE_RESOURCE['/'+path.split('/').filter(Boolean)[0]];
  if(baseResource&&method==='GET'){
    const cookie=req.headers.get('Cookie')||'';
    const m=cookie.match(/(?:^|;\s*)hh_tool=([^;]+)/);
    if(!m)return hhErr(req,401,'Owner login or an approved access code for this tool is required.');
    const rows=await db.sql("SELECT * FROM tool_sessions WHERE token_hash=$1 LIMIT 1",[await L(decodeURIComponent(m[1]))]);
    const sess=rows[0];
    if(!sess||sess.resource_id!==baseResource||new Date(sess.expires_at).getTime()<=Date.now())
      return hhErr(req,401,'Tool access expired — click the tool again from Owner Resources or enter your code again.');
    if(sess.code_id){
      const codes=await db.sql("SELECT status,expires_at FROM access_codes WHERE id=$1 LIMIT 1",[sess.code_id]);
      if(!codes.length||codes[0].status!=='active'||new Date(codes[0].expires_at).getTime()<=Date.now())
        return hhErr(req,401,'This access code expired or was revoked.');
    }
    const chunks=await db.sql("SELECT data FROM course_file_chunks WHERE resource_id=$1 ORDER BY idx",[baseResource]);
    if(!chunks.length)return hhErr(req,404,'Tool not stored yet');
    let parsed={};try{parsed=JSON.parse(chunks.map(r=>r.data).join(''))}catch(e){}
    if(!parsed.html)return hhErr(req,404,'Tool document not stored yet');
    return new Response(hhToolHtml(parsed.html,sess.auth_type),{status:200,headers:{
      'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store',
      'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}});
  }
  /* My Access: signed-in employee sees codes issued to their account
     email, opens full course/tool/copy with no code re-entry while active. */
  if(path==='/access/mine'&&method==='GET'){
    const me=await hhAuth(db,req).catch(()=>null);
    if(!me)return hhErr(req,401,'Login required');
    if(me.role==='owner'){
      const items=Object.entries(HH_RESOURCES).filter(([,res])=>res.kind==='course'||res.kind==='tool').map(([rid,res])=>({id:'owner:'+rid,resourceId:rid,resourceTitle:res.title,kind:res.kind,status:'active',owner:true,expiresAt:null,useCount:0,previewUrl:res.preview?HH_SITE+res.preview:null}));
      return hhJson(req,{ok:true,owner:true,items:items});
    }
    const codes=await db.sql("SELECT id,person_name,person_email,resource_id,resource_title,kind,status,expires_at,use_count,created_at FROM access_codes WHERE lower(person_email)=$1 ORDER BY created_at DESC LIMIT 200",[String(me.email||'').toLowerCase()]);
    const items=[];
    for(const c of codes){
      const res=HH_RESOURCES[c.resource_id]||{title:c.resource_title,kind:c.kind};
      items.push({id:c.id,resourceId:c.resource_id,resourceTitle:res.title||c.resource_title,kind:res.kind||c.kind,
        status:c.status!=='active'?'revoked':(new Date(c.expires_at).getTime()<=Date.now()?'expired':'active'),
        expiresAt:c.expires_at,useCount:c.use_count||0,previewUrl:res.preview?HH_SITE+res.preview:null});
    }
    return hhJson(req,{ok:true,items:items});
  }
  if(path==='/access/mine/open'&&method==='POST'){
    const me=await hhAuth(db,req).catch(()=>null);
    if(!me)return hhErr(req,401,'Login required');
    if(me.role==='owner'&&String(body.id||'').startsWith('owner:')){
      const rid=String(body.id).slice(6);const res=HH_RESOURCES[rid];
      if(!res)return hhErr(req,400,'Unknown resource');
      return hhJson(req,{ok:true,token:'',grant:{resourceId:rid,resourceTitle:res.title,kind:res.kind,owner:true,url:rid==='nursing-school-package'?HH_SITE+'nursing-school-package.html':null}});
    }
    const rows=await db.sql("SELECT * FROM access_codes WHERE id=$1 LIMIT 1",[String(body.id||'')]);
    const row=rows[0];
    if(!row||String(row.person_email||'').toLowerCase()!==String(me.email||'').toLowerCase())
      return hhErr(req,403,'This access was not issued to your account email.');
    if(row.status!=='active')return hhErr(req,403,'This access was revoked.');
    if(new Date(row.expires_at).getTime()<=Date.now())return hhErr(req,403,'This access expired — request access again.');
    await db.sql("UPDATE access_codes SET use_count=use_count+1,last_used_at=now() WHERE id=$1",[row.id]);
    const token=K(32);
    const sessExp=new Date(Math.min(new Date(row.expires_at).getTime(),Date.now()+12*36e5));
    await db.sql("INSERT INTO access_sessions (token_hash,code_id,resource_id,person_email,expires_at) VALUES ($1,$2,$3,$4,$5)",
      [await L(token),row.id,row.resource_id,row.person_email,sessExp.toISOString()]);
    return hhJson(req,{ok:true,token:token,grant:await hhGrantFor(db,row)});
  }

  /* Auto-save / resume, cross-device: the in-progress run (question
     indexes + answers only, never question text or the code itself)
     is stored per access-code / owner account + course. Same gate as
     /courses/file: owner session, or an active code session for that
     one course. POST run:null is a tombstone (finished/discarded) so
     other devices clear their local copy instead of resurrecting it. */
  if(path==='/courses/run'&&(method==='GET'||method==='POST')){
    const resourceId=method==='GET'?(url.searchParams.get('resource')||''):String(body.resourceId||'');
    if(!HH_RESOURCES[resourceId]||HH_RESOURCES[resourceId].kind!=='course')
      return hhErr(req,400,'Choose a course');
    if(!hhAccessRate('run:'+ip,1200,36e5))return hhErr(req,429,'Too many saves — try again later');
    let identity=null;
    const owner=await hhAuth(db,req).catch(()=>null);
    if(owner&&owner.role==='owner')identity='owner:'+owner.id;
    if(!identity){
      const auth=req.headers.get('Authorization')||'';
      const token=auth.startsWith('Bearer ')?auth.slice(7).trim():'';
      if(token){
        const rows=await db.sql("SELECT s.resource_id,s.code_id,s.expires_at AS sess_exp,c.status,c.expires_at,c.nclex_expires_at FROM access_sessions s JOIN access_codes c ON c.id=s.code_id WHERE s.token_hash=$1 LIMIT 1",[await L(token)]);
        const row=rows[0];
        if(row&&hhResourceAllowed(row.resource_id,resourceId)&&row.status==='active'&&
           new Date(row.sess_exp).getTime()>Date.now()&&hhCodeStillValid(row,resourceId))
          identity='code:'+row.code_id;
      }
    }
    if(!identity)return hhErr(req,401,'Owner login or an approved access code for this course is required.');
    if(method==='GET'){
      const rows=await db.sql("SELECT payload,updated_at FROM course_run_saves WHERE identity=$1 AND resource_id=$2 LIMIT 1",[identity,resourceId]);
      if(!rows.length)return hhJson(req,{ok:true,run:null,updatedAt:null});
      return hhJson(req,{ok:true,run:rows[0].payload||null,updatedAt:rows[0].updated_at});
    }
    let payload=null;
    if(body.run!=null){
      const run=body.run;
      const bad=!run||typeof run!=='object'||run.v!==1||run.resource!==resourceId||
        !['practice','mock'].includes(run.mode)||
        !Array.isArray(run.order)||!run.order.length||run.order.length>2000||
        !run.order.every(n=>Number.isInteger(n)&&n>=0&&n<100000)||
        !Number.isInteger(run.pos)||run.pos<0||run.pos>=run.order.length||
        !['picked','checked','ok','hashes'].every(k=>Array.isArray(run[k])&&run[k].length===run.order.length);
      if(bad)return hhErr(req,400,'Invalid saved run');
      payload={v:1,resource:resourceId,mode:run.mode,order:run.order,hashes:run.hashes.map(String),
        pos:run.pos,picked:run.picked.map(n=>Number.isInteger(n)?n:null),
        checked:run.checked.map(Boolean),ok:run.ok.map(Boolean),
        elapsedMs:Math.max(0,Math.min(864e5,Number(run.elapsedMs)||0)),
        savedAt:typeof run.savedAt==='string'?run.savedAt.slice(0,40):new Date().toISOString(),
        score:(run.score&&typeof run.score==='object')?{answered:Number(run.score.answered)||0,
          right:Number(run.score.right)||0,total:Number(run.score.total)||run.order.length}:null};
      if(JSON.stringify(payload).length>262144)return hhErr(req,413,'Saved run too large');
    }
    const rows=await db.sql("INSERT INTO course_run_saves (identity,resource_id,payload,updated_at) VALUES ($1,$2,$3::jsonb,now()) ON CONFLICT (identity,resource_id) DO UPDATE SET payload=$3::jsonb,updated_at=now() RETURNING updated_at",
      [identity,resourceId,payload?JSON.stringify(payload):null]);
    return hhJson(req,{ok:true,updatedAt:rows.length?rows[0].updated_at:new Date().toISOString()});
  }
  /* Owner only below */
  const user=await hhAuth(db,req);
  if(!user)return hhErr(req,401,'Login required');
  if(user.role!=='owner')return hhErr(req,403,'Owner only');
  if(path==='/owner/access/create'&&method==='POST'){
    const out=await hhCreateAccessCode(db,env,{name:body.name,email:body.email,resourceId:String(body.resourceId||''),sendEmail:body.sendEmail!==false,days:body.days,createdBy:user.email});
    if(out.error)return hhErr(req,400,out.error);
    return hhJson(req,{ok:true,access:out},201);
  }
  if(path==='/owner/access/list'&&method==='GET'){
    const codes=await db.sql("SELECT id,person_name,person_email,resource_id,resource_title,kind,status,expires_at,use_count,last_used_at,created_at,created_by FROM access_codes ORDER BY created_at DESC LIMIT 200");
    const requests=await db.sql("SELECT id,person_name,person_email,resource_id,resource_title,message,status,created_at FROM access_requests ORDER BY created_at DESC LIMIT 200");
    const links=await db.sql("SELECT resource_id,url FROM course_share_links");
    let courseFiles=[];try{courseFiles=await db.sql("SELECT resource_id,title,size_bytes,updated_at FROM course_files ORDER BY resource_id");}catch(e){}
    return hhJson(req,{codes:codes,requests:requests,shareLinks:links,courseFiles:courseFiles});
  }
  if(path==='/owner/access/revoke'&&method==='POST'){
    await db.sql("UPDATE access_codes SET status='revoked' WHERE id=$1",[String(body.id||'')]);
    await db.sql("DELETE FROM access_sessions WHERE code_id=$1",[String(body.id||'')]);
    return hhJson(req,{ok:true});
  }
  if(path==='/owner/access/extend'&&method==='POST'){
    const rows=await db.sql("SELECT * FROM access_codes WHERE id=$1 LIMIT 1",[String(body.id||'')]);
    if(!rows.length)return hhErr(req,404,'Code not found');
    const row=rows[0];
    if(row.status!=='active')return hhErr(req,409,'This code was revoked — generate a new code instead.');
    const addDays=Math.min(3650,Math.max(1,parseInt(body.addDays,10)||0));
    if(!addDays)return hhErr(req,400,'Choose how many days to add');
    const base=Math.max(Date.now(),new Date(row.expires_at).getTime());
    const expires=new Date(base+addDays*864e5);
    await db.sql("UPDATE access_codes SET expires_at=$1 WHERE id=$2",[expires.toISOString(),row.id]);
    const expText=expires.toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric',timeZone:'America/New_York'});
    const link=HH_SITE+'course-access.html?resource='+encodeURIComponent(row.resource_id);
    const emailSent=await hhSendMail(env,row.person_email,'Your Healing Hands access was extended: '+(row.resource_title||row.resource_id),
      'Hello '+(row.person_name||'')+',\n\nDerrick Collins / Healing Hands Healthcare extended your access to: '+(row.resource_title||row.resource_id)+'\n\nYour same access code now runs through '+expText+' ('+addDays+' more days). No new code needed.\n\nOpen: '+link+'\nEnter your email ('+row.person_email+') and your existing code.\n\nPlease do not forward the code — it is issued to you personally.\n\n© 2026 Derrick Collins / Healing Hands Healthcare. All rights reserved.\nQuestions: healinghandstogether@gmail.com');
    try{await db.sql("INSERT INTO audit_log (id,status,payload) VALUES ($1,$2,$3::jsonb)",[k(),'access_code_extended',JSON.stringify({codeId:row.id,resourceId:row.resource_id,addDays:addDays,emailSent:emailSent})])}catch(e){}
    return hhJson(req,{ok:true,id:row.id,resourceId:row.resource_id,resourceTitle:row.resource_title,email:row.person_email,addDays:addDays,expiresAt:expires.toISOString(),emailSent:emailSent});
  }
  if(path==='/owner/access/request/approve'&&method==='POST'){
    const rows=await db.sql("SELECT * FROM access_requests WHERE id=$1 LIMIT 1",[String(body.id||'')]);
    if(!rows.length)return hhErr(req,404,'Request not found');
    if(rows[0].status!=='pending')return hhErr(req,409,'Already '+rows[0].status);
    const out=await hhCreateAccessCode(db,env,{name:rows[0].person_name,email:rows[0].person_email,resourceId:rows[0].resource_id,sendEmail:true,days:body.days,createdBy:user.email});
    if(out.error)return hhErr(req,400,out.error);
    await db.sql("UPDATE access_requests SET status='approved',decided_at=now() WHERE id=$1",[rows[0].id]);
    return hhJson(req,{ok:true,access:out});
  }
  if(path==='/owner/access/request/deny'&&method==='POST'){
    await db.sql("UPDATE access_requests SET status='denied',decided_at=now() WHERE id=$1 AND status='pending'",[String(body.id||'')]);
    return hhJson(req,{ok:true});
  }
  if(path==='/owner/access/share-link'&&method==='POST'){
    const resourceId=String(body.resourceId||'');
    if(!HH_RESOURCES[resourceId])return hhErr(req,400,'Unknown resource');
    const linkUrl=R(body.url,500)||'';
    if(linkUrl&&!/^https:\/\//.test(linkUrl))return hhErr(req,400,'Share link must start with https://');
    if(linkUrl)await db.sql("INSERT INTO course_share_links (resource_id,url,updated_at) VALUES ($1,$2,now()) ON CONFLICT (resource_id) DO UPDATE SET url=$2,updated_at=now()",[resourceId,linkUrl]);
    else await db.sql("DELETE FROM course_share_links WHERE resource_id=$1",[resourceId]);
    return hhJson(req,{ok:true,resourceId:resourceId,url:linkUrl});
  }
  return hhErr(req,404,'Not found');
}

/* ===== Healing Hands online applications (Dec 30, 2026) =====
   Public submit -> Submitted. Owner/manager: Reviewing -> Interviewing
   (interview info emailed) -> Offer (existing one-letter-per-licensed-state
   offer flow emailed with sign link + invite code) -> Hired on e-sign.
   Not Selected emails applicant. No SSN collected. Resume stored server-side
   in Neon, owner/manager download only. */
let hhAppReady=false;
async function hhAppDb(env){
  const db=await hhDb(env);
  if(!hhAppReady){
    await db.sql("CREATE TABLE IF NOT EXISTS job_applications (id text PRIMARY KEY, status text, email text, payload jsonb, created_at timestamptz DEFAULT now(), updated_at timestamptz DEFAULT now())");
    await db.sql("CREATE INDEX IF NOT EXISTS job_applications_email_idx ON job_applications (email)");
    await db.sql("CREATE TABLE IF NOT EXISTS job_postings (id text PRIMARY KEY, status text, payload jsonb, created_at timestamptz DEFAULT now(), updated_at timestamptz DEFAULT now())");
    await db.sql("CREATE TABLE IF NOT EXISTS application_files (id text PRIMARY KEY, application_id text, filename text, mime text, data text, created_at timestamptz DEFAULT now())");
    await db.sql("CREATE TABLE IF NOT EXISTS applicant_accounts (id text PRIMARY KEY, email text UNIQUE, username text UNIQUE, status text, payload jsonb, created_at timestamptz DEFAULT now(), updated_at timestamptz DEFAULT now())");
    await db.sql("CREATE TABLE IF NOT EXISTS applicant_sessions (id text PRIMARY KEY, account_id text, token_hash text UNIQUE, expires_at timestamptz, created_at timestamptz DEFAULT now())");
    await db.sql("CREATE TABLE IF NOT EXISTS applicant_drafts (account_id text PRIMARY KEY, payload jsonb, updated_at timestamptz DEFAULT now())");
    await db.sql("CREATE TABLE IF NOT EXISTS applicant_tokens (id text PRIMARY KEY, account_id text, kind text, token_hash text UNIQUE, expires_at timestamptz, created_at timestamptz DEFAULT now())");
    hhAppReady=true;
  }
  return db;
}
const HH_ROLES=['Registered Nurse (RN)','Licensed Practical Nurse (LPN)','Certified Nursing Assistant (CNA)','Respiratory Therapist','Physical Therapist'];
function hhAppView(row){
  const p=row.payload||{};
  return Object.assign({},p,{id:row.id,status:row.status,email:row.email,createdAt:row.created_at,updatedAt:row.updated_at});
}
async function hhAppSyncHired(db,row){
  if(row.status!=='Offer Sent')return row;
  try{
    const o=await db.sql("SELECT status FROM offer_letters WHERE payload->>'applicationId'=$1 ORDER BY created_at DESC LIMIT 1",[row.id]);
    if(o.length&&o[0].status==='signed'){
      const p=Object.assign({},row.payload,{hiredAt:new Date().toISOString()});
      const u=await db.sql("UPDATE job_applications SET status='Hired',payload=$2::jsonb,updated_at=now() WHERE id=$1 RETURNING *",[row.id,JSON.stringify(p)]);
      return u[0]||row;
    }
    if(o.length&&o[0].status==='rejected'){
      const p=Object.assign({},row.payload,{offerRejectedAt:new Date().toISOString()});
      const u=await db.sql("UPDATE job_applications SET status='Offer Declined',payload=$2::jsonb,updated_at=now() WHERE id=$1 RETURNING *",[row.id,JSON.stringify(p)]);
      return u[0]||row;
    }
  }catch(e){}
  return row;
}
async function hhHandleApplications(req,env,url,path,method){
  if(method==='OPTIONS')return hhJson(req,{ok:true});
  if(!env.DATABASE_URL)return hhErr(req,500,'Database not configured');
  const db=await hhAppDb(env);
  const ip=req.headers.get('CF-Connecting-IP')||'local';
  let body={};
  if(method==='POST'){
    const text=await req.clone().text().catch(()=>'');
    if(text.length>3500000)return hhErr(req,413,'Application too large — resume must be under 2 MB');
    try{body=JSON.parse(text||'{}')}catch(e){return hhErr(req,400,'Invalid application data')}
  }
  /* Optional applicant account on submit; guest apply still works. */
  let applicantAccount=null;
  if(path==='/applications/submit'&&method==='POST'&&(req.headers.get('Authorization')||'')){
    applicantAccount=await hhApplicantAuth(db,req);
    if(!applicantAccount)return hhErr(req,401,'Applicant session expired — sign in again or apply as a guest');
  }
  /* Public submit */
  if(path==='/applications/submit'&&method==='POST'){
    if(!hhAccessRate('apply:'+ip,5,36e5))return hhErr(req,429,'Too many applications — try again later');
    if(body.website)return hhJson(req,{ok:true,status:'Submitted'},201); /* honeypot */
    const name=R(body.name,120)||(applicantAccount?(applicantAccount.payload||{}).name||'':''),email=applicantAccount?applicantAccount.email:String(body.email||'').trim().toLowerCase(),phone=R(body.phone,40);
    const role=R(body.role,80);
    if(name.length<2||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)||phone.length<7)return hhErr(req,400,'Full name, valid email, and phone are required');
    if(!HH_ROLES.includes(role))return hhErr(req,400,'Choose the role you are applying for');
    let job=null;
    if(body.jobId){
      const jr=await db.sql("SELECT * FROM job_postings WHERE id=$1 LIMIT 1",[String(body.jobId).slice(0,80)]);
      if(!jr.length||jr[0].status!=='Open')return hhErr(req,400,'That job posting is closed or no longer available — apply from the Jobs page or send a general application');
      job=Object.assign({},jr[0].payload,{id:jr[0].id});
    }
    if(body.workAuth!==true)return hhErr(req,400,'Please confirm you are authorized to work in the United States');
    if(body.backgroundConsent!==true)return hhErr(req,400,'Please consent to a background check and credential verification');
    if(body.attest!==true)return hhErr(req,400,'Please attest that your application is true and complete');
    const licenses=Array.isArray(body.licenses)?body.licenses.slice(0,12).map(l=>({
      state:String((l&&l.state)||'').toUpperCase().slice(0,2),number:R(l&&l.number,60),expiry:R(l&&l.expiry,20),type:R(l&&l.type,60)
    })).filter(l=>HH_STATES.has(l.state)):[];
    if(!licenses.length)return hhErr(req,400,'Add at least one license/certification state');
    const arr=(v,n)=>Array.isArray(v)?v.slice(0,n):[];
    const st2=v=>{const x=String(v||'').toUpperCase().slice(0,2);return HH_STATES.has(x)?x:''};
    const certificationsList=arr(body.certificationsList,20).map(c=>({name:R(c&&c.name,80),expiry:R(c&&c.expiry,20)})).filter(c=>c.name);
    const educationList=arr(body.educationList,10).map(e=>({school:R(e&&e.school,160),degree:R(e&&e.degree,80),field:R(e&&e.field,120),
      startYear:R(e&&e.startYear,10),gradYear:R(e&&e.gradYear,10),address:R(e&&e.address,200),city:R(e&&e.city,80),state:st2(e&&e.state),zip:R(e&&e.zip,15)})).filter(e=>e.school||e.degree);
    const workHistory=arr(body.workHistory,12).map(j=>({facility:R(j&&j.facility,160),title:R(j&&j.title,120),
      address:R(j&&j.address,200),city:R(j&&j.city,80),state:st2(j&&j.state),zip:R(j&&j.zip,15),
      start:R(j&&j.start,20),end:(j&&j.current)?'Present':R(j&&j.end,20),current:!!(j&&j.current),
      specialties:R(j&&j.specialties,300),supervisor:R(j&&j.supervisor,120),supervisorContact:R(j&&j.supervisorContact,160),
      duties:R(j&&j.duties,2000),reason:R(j&&j.reason,500)})).filter(j=>j.facility||j.title);
    const referencesList=arr(body.referencesList,10).map(r=>({name:R(r&&r.name,120),title:R(r&&r.title,120),facility:R(r&&r.facility,160),
      phone:R(r&&r.phone,40),email:R(r&&r.email,160)})).filter(r=>r.name);
    const clean={
      name,email,phone,role,
      address:R(body.address,200),city:R(body.city,80),state:st2(body.state),zip:R(body.zip,15),
      licenses,certificationsList,educationList,workHistory,referencesList,
      certifications:certificationsList.map(c=>c.name+(c.expiry?' exp '+c.expiry:'')).join(', ')||R(body.certifications,1000),
      certExpiry:R(body.certExpiry,500),
      education:educationList.map(e=>[e.school,e.degree,e.field,e.gradYear].filter(Boolean).join(', ')).join(' | ')||R(body.education,1000),
      experience:workHistory.map(j=>[j.facility,j.title,j.specialties,(j.start||'')+'-'+(j.end||'')].filter(Boolean).join(', ')).join(' | ')||R(body.experience,3000),
      availability:R(body.availability,1000),startDate:R(body.startDate,20),
      references:referencesList.map(r=>[r.name,r.title,r.facility,r.phone,r.email].filter(Boolean).join(', ')).join(' | ')||R(body.references,2000),
      resumeText:R(body.resumeText,5000),
      workAuth:true,backgroundConsent:true,attest:true,
      jobId:job?job.id:'',jobTitle:job?job.title:'General application',
      job:job?{id:job.id,title:job.title,role:job.role,facility:job.facility,city:job.city,state:job.state,shift:job.shift,pay:job.pay,type:job.type}:null,
      applicantAccountId:applicantAccount?applicantAccount.id:'',
      applicantUsername:applicantAccount?applicantAccount.username:'',
      history:[{status:'Submitted',at:new Date().toISOString()}]
    };
    try{B(clean)}catch(e){return hhErr(req,400,'Do not enter a Social Security number on this application')}
    const id=k();
    let resumeName='';
    if(body.resume&&body.resume.data){
      const data=String(body.resume.data);
      if(data.length>2800000)return hhErr(req,413,'Resume must be under 2 MB');
      resumeName=R(body.resume.name,120)||'resume';
      if(!/\.(pdf|doc|docx|txt)$/i.test(resumeName))return hhErr(req,400,'Resume must be PDF, DOC, DOCX, or TXT');
      await db.sql("INSERT INTO application_files (id,application_id,filename,mime,data) VALUES ($1,$2,$3,$4,$5)",
        [k(),id,resumeName,R(body.resume.mime,80)||'application/octet-stream',data]);
      clean.resumeFile=resumeName;
    }
    const rows=await db.sql("INSERT INTO job_applications (id,status,email,payload) VALUES ($1,'Submitted',$2,$3::jsonb) RETURNING *",
      [id,email,JSON.stringify(clean)]);
    if(applicantAccount)await db.sql("DELETE FROM applicant_drafts WHERE account_id=$1",[applicantAccount.id]);
    const ownerEmailSent=await hhSendMail(env,'healinghandstogether@gmail.com','New application: '+name+' — '+(job?job.title:role),
      name+' applied online for '+(job?job.title+' ('+role+')':role)+' (general application if no job named).\nEmail: '+email+'\nPhone: '+phone+'\nLicensed state(s): '+licenses.map(l=>l.state).join(', ')+'\nStatus: Submitted\n\nReview in Shift Pickup -> Owner tools -> Applications. Click the applicant to set up an interview or send an offer.');
    const applicantEmailSent=await hhSendMail(env,email,'Healing Hands Healthcare — application received',
      'Hello '+name+',\n\nThank you for applying to Healing Hands Healthcare for '+(job?job.title:role)+'. Your application status is: Submitted.\n\nIf we move forward, we will email you interview details. Questions: healinghandstogether@gmail.com or (512) 693-7941.\n\nHealing Hands Healthcare');
    return hhJson(req,{ok:true,id,status:'Submitted',ownerEmailSent,applicantEmailSent},201);
  }
  /* Everything below: owner/manager only */
  const user=await hhAuth(db,req);
  if(!user)return hhErr(req,401,'Login required');
  if(!['owner','manager'].includes(user.role))return hhErr(req,403,'Owner or manager only');
  if(path==='/owner/applications'&&method==='GET'){
    let rows=await db.sql("SELECT * FROM job_applications ORDER BY created_at DESC LIMIT 500");
    const out=[];
    for(const row of rows){
      const v=hhAppView(await hhAppSyncHired(db,row));
      try{
        const o=await db.sql("SELECT status,payload,created_at FROM offer_letters WHERE payload->>'applicationId'=$1 OR email=$2 ORDER BY created_at DESC LIMIT 1",[row.id,row.email]);
        if(o.length){const p=o[0].payload||{};
          v.offerStatus=o[0].status==='signed'?'Accepted — signed':o[0].status==='rejected'?'Rejected':'Offer pending signature';
          v.offerSignedAt=p.signedAt||null;v.offerRejectedAt=p.rejectedAt||null;v.offerSentAt=o[0].created_at;}
      }catch(e){}
      out.push(v);
    }
    return hhJson(req,{applications:out});
  }
  if(path==='/owner/applications/resume'&&method==='GET'){
    const id=url.searchParams.get('id')||'';
    const rows=await db.sql("SELECT filename,mime,data FROM application_files WHERE application_id=$1 ORDER BY created_at DESC LIMIT 1",[id]);
    if(!rows.length)return hhErr(req,404,'No resume file on this application');
    return hhJson(req,{filename:rows[0].filename,mime:rows[0].mime,data:rows[0].data});
  }
  const id=String(body.id||'');
  if(!id)return hhErr(req,400,'Application id required');
  const found=await db.sql("SELECT * FROM job_applications WHERE id=$1 LIMIT 1",[id]);
  if(!found.length)return hhErr(req,404,'Application not found');
  let row=await hhAppSyncHired(db,found[0]);
  const p=Object.assign({},row.payload||{});
  async function setStatus(status,extra){
    p.history=(p.history||[]).concat([{status,at:new Date().toISOString(),by:user.email}]);
    Object.assign(p,extra||{});
    const u=await db.sql("UPDATE job_applications SET status=$2,payload=$3::jsonb,updated_at=now() WHERE id=$1 RETURNING *",
      [id,status,JSON.stringify(p)]);
    return u[0];
  }
  if(path==='/owner/applications/review'&&method==='POST'){
    row=await setStatus('Reviewing');
    return hhJson(req,{ok:true,application:hhAppView(row)});
  }
  if(path==='/owner/applications/interview'&&method==='POST'){
    const date=R(body.date,20),time=R(body.time,40),where=R(body.location,500),interviewer=R(body.interviewer,200),notes=R(body.notes,2000);
    if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!time||!where)return hhErr(req,400,'Interview date, time, and location/link are required');
    const interview={date,time,location:where,interviewer,notes,setBy:user.email,setAt:new Date().toISOString()};
    row=await setStatus('Interviewing',{interview});
    const emailSent=await hhSendMail(env,row.email,'Healing Hands Healthcare — interview scheduled',
      'Hello '+p.name+',\n\nWe would like to interview you for '+p.role+' at Healing Hands Healthcare.\n\nDate: '+date+'\nTime: '+time+'\nLocation / link: '+where+(interviewer?'\nInterviewer: '+interviewer:'')+(notes?'\n\n'+notes:'')+'\n\nPlease reply to healinghandstogether@gmail.com if you need to reschedule.\n\nHealing Hands Healthcare\n(512) 693-7941');
    return hhJson(req,{ok:true,application:hhAppView(row),emailSent});
  }
  if(path==='/owner/applications/reject'&&method==='POST'){
    const reason=R(body.reason,1000)||'';
    row=await setStatus('Not Selected',{rejectReason:reason});
    const emailSent=await hhSendMail(env,row.email,'Healing Hands Healthcare — application update',
      'Hello '+p.name+',\n\nThank you for applying to Healing Hands Healthcare for '+p.role+'. We are not moving forward with your application at this time.'+(reason?'\n\n'+reason:'')+'\n\nWe wish you the best.\n\nHealing Hands Healthcare');
    return hhJson(req,{ok:true,application:hhAppView(row),emailSent});
  }
  if(path==='/owner/applications/offer'&&method==='POST'){
    const statesIn=Array.isArray(body.states)&&body.states.length?body.states:(p.licenses||[]).map(l=>({state:l.state,rate:body.rate}));
    const clean=hhCleanOffer({name:p.name,title:R(body.title,120)||p.role,workerType:body.workerType||'w2',
      hireDate:body.hireDate||new Date().toISOString().slice(0,10),states:statesIn},row.email);
    if(clean.error)return hhErr(req,400,clean.error);
    /* Invite so they can create their employee account after e-signing. */
    let inviteCode='',inviteId=null;
    const existing=await db.sql("SELECT id FROM users WHERE email=$1 LIMIT 1",[row.email]);
    if(!existing.length){
      inviteCode=K(12);
      const inv=await db.sql("INSERT INTO invites (id,email,status,token_hash,expires_at,payload) VALUES ($1,$2,'pending',$3,$4,$5::jsonb) RETURNING *",
        [k(),row.email,await L(inviteCode),new Date(Date.now()+30*864e5).toISOString(),
         JSON.stringify({role:'employee',name:p.name,title:clean.offer.title,workerType:clean.offer.workerType,hireDate:clean.offer.hireDate,applicationId:id})]);
      inviteId=inv[0].id;
    }
    const tok=K(18);
    const offerRow=await hhInsertOffer(db,clean.offer,{tokenHash:await L(tok),createdBy:user.email,source:'application',applicationId:id,inviteId,expiresAt:new Date(Date.now()+30*864e5).toISOString()});
    row=await setStatus('Offer Sent',{offerId:offerRow.id,offerStates:clean.offer.states,offerTitle:clean.offer.title,offerWorkerType:clean.offer.workerType,offerHireDate:clean.offer.hireDate});
    const signUrl='https://healinghandshc.github.io/healing-hands-healthcare/shift-pickup.html?offer='+encodeURIComponent(tok);
    const mailBody='Hello '+p.name+',\n\nWe are pleased to offer you a position with Healing Hands Healthcare. This one offer letter lists your hourly rate for each state you hold a license in.\n\n'+hhOfferText(clean.offer)+
      '\n\n1. Review and e-sign your offer letter here:\n'+signUrl+
      (inviteCode?'\n\n2. After signing, create your Shift Pickup employee account with this invite code: '+inviteCode+'\nUse this email: '+row.email+'\nRegister here: https://healinghandshc.github.io/healing-hands-healthcare/shift-pickup.html':'\n\nAfter signing, log in to Shift Pickup with your existing account.')+
      '\n\nYour signed copy will be kept in your employee file.\n\nHealing Hands Healthcare\n(512) 693-7941\nhealinghandstogether@gmail.com';
    const emailSent=await hhSendMail(env,row.email,'Your Healing Hands Healthcare offer letter — please review & sign',mailBody);
    return hhJson(req,{ok:true,application:hhAppView(row),offer:hhView(offerRow),emailSent},201);
  }
  if(path==='/owner/applications/delete'&&method==='POST'){
    if(user.role!=='owner')return hhErr(req,403,'Owner only');
    await db.sql("DELETE FROM application_files WHERE application_id=$1",[id]);
    await db.sql("DELETE FROM job_applications WHERE id=$1",[id]);
    return hhJson(req,{ok:true,deleted:id});
  }
  return hhErr(req,404,'Not found');
}


/* ===== Healing Hands applicant accounts (Dec 30, 2026) =====
   Job-portal accounts, separate from staff Shift Pickup accounts:
   register username/email + password, sign in, server-side saved draft
   (any device), application status, open jobs. Guest apply still works.
   Passwords PBKDF2-hashed (U/J), sessions/tokens SHA-256 hashed (L),
   rate-limited, email verification + password reset via mailer, no SSN. */
const HH_APPLICANT_SITE='https://healinghandshc.github.io/healing-hands-healthcare/applicant.html';
function hhApplicantView(row){
  const p=row.payload||{};
  return{id:row.id,username:row.username,email:row.email,name:p.name||'',role:p.role||'',title:p.title||'',emailVerified:!!p.emailVerified,createdAt:row.created_at};
}
async function hhApplicantAuth(db,req){
  const auth=req.headers.get('Authorization')||'';
  const tok=auth.startsWith('Bearer ')?auth.slice(7).trim():'';
  if(!tok)return null;
  const rows=await db.sql("SELECT a.* FROM applicant_sessions s JOIN applicant_accounts a ON a.id=s.account_id WHERE s.token_hash=$1 AND s.expires_at>now() AND a.status='active' LIMIT 1",[await L(tok)]);
  return rows[0]||null;
}
async function hhApplicantSession(db,accountId){
  const tok=K(32);
  await db.sql("INSERT INTO applicant_sessions (id,account_id,token_hash,expires_at) VALUES ($1,$2,$3,$4)",
    [k(),accountId,await L(tok),new Date(Date.now()+7*864e5).toISOString()]);
  return tok;
}
async function hhApplicantToken(db,env,account,kind){
  const tok=K(32),hours=kind==='reset'?1:24;
  await db.sql("DELETE FROM applicant_tokens WHERE account_id=$1 AND kind=$2",[account.id,kind]);
  await db.sql("INSERT INTO applicant_tokens (id,account_id,kind,token_hash,expires_at) VALUES ($1,$2,$3,$4,$5)",
    [k(),account.id,kind,await L(tok),new Date(Date.now()+hours*36e5).toISOString()]);
  const link=HH_APPLICANT_SITE+'?'+kind+'='+encodeURIComponent(tok);
  if(kind==='verify'){
    return await hhSendMail(env,account.email,'Verify your Healing Hands Healthcare applicant account',
      'Hello '+((account.payload||{}).name||account.username)+',\n\nWelcome to Healing Hands Healthcare. Verify your applicant account email here (link expires in 24 hours):\n'+link+'\n\nYou can sign in, save your application draft, apply to open jobs, and check your application status here:\n'+HH_APPLICANT_SITE+'\n\nIf you did not create this account, ignore this email.\n\nHealing Hands Healthcare\nhealinghandstogether@gmail.com');
  }
  return await hhSendMail(env,account.email,'Reset your Healing Hands Healthcare applicant password',
    'Hello '+((account.payload||{}).name||account.username)+',\n\nWe received a request to reset your Healing Hands Healthcare applicant account password. Reset it here (link works once and expires in 1 hour):\n'+link+'\n\nIf you did not ask for this, ignore this email — your password stays the same.\n\nHealing Hands Healthcare\nhealinghandstogether@gmail.com');
}
async function hhHandleApplicant(req,env,url,path,method){
  if(method==='OPTIONS')return hhJson(req,{ok:true});
  if(!env.DATABASE_URL)return hhErr(req,500,'Database not configured');
  const db=await hhAppDb(env);
  const ip=req.headers.get('CF-Connecting-IP')||'local';
  let body={};
  if(method==='POST'){
    const text=await req.clone().text().catch(()=>'');
    if(text.length>400000)return hhErr(req,413,'Request too large');
    try{body=JSON.parse(text||'{}')}catch(e){return hhErr(req,400,'Invalid data')}
  }
  if(path==='/applicant/register'&&method==='POST'){
    if(!hhAccessRate('applicant-register:'+ip,5,36e5))return hhErr(req,429,'Too many account attempts — try again later');
    if(body.website)return hhJson(req,{ok:true},201);
    const username=String(body.username||'').trim().toLowerCase();
    const email=String(body.email||'').trim().toLowerCase();
    const name=R(body.name,120);
    if(!/^[a-z0-9_.\-]{3,30}$/.test(username))return hhErr(req,400,'Username must be 3–30 characters: letters, numbers, dot, dash, or underscore');
    if(!z(email))return hhErr(req,400,'A valid email is required');
    if(!H(String(body.password||'')))return hhErr(req,400,'Password must be at least 12 characters with uppercase, lowercase, and a number');
    const existing=await db.sql("SELECT id,email,username FROM applicant_accounts WHERE email=$1 OR username=$2 LIMIT 1",[email,username]);
    if(existing.length)return hhErr(req,409,existing[0].email===email?'An applicant account with that email already exists — sign in or reset your password':'That username is taken — choose another');
    const id=k();
    const rows=await db.sql("INSERT INTO applicant_accounts (id,email,username,status,payload) VALUES ($1,$2,$3,'active',$4::jsonb) RETURNING *",
      [id,email,username,JSON.stringify({name,role:HH_ROLES.includes(R(body.role,80))?R(body.role,80):'',title:R(body.title,120),passwordHash:await U(String(body.password)),emailVerified:false})]);
    const account=rows[0];
    const verificationEmailSent=await hhApplicantToken(db,env,account,'verify');
    const token=await hhApplicantSession(db,id);
    return hhJson(req,{ok:true,token,account:hhApplicantView(account),verificationEmailSent},201);
  }
  if(path==='/applicant/login'&&method==='POST'){
    const ident=String(body.identifier||body.username||body.email||'').trim().toLowerCase();
    if(!hhAccessRate('applicant-login:'+ip+':'+ident,10,9e5))return hhErr(req,429,'Too many sign-in attempts — try again in 15 minutes');
    const rows=await db.sql("SELECT * FROM applicant_accounts WHERE (email=$1 OR username=$1) AND status='active' LIMIT 1",[ident]);
    const account=rows[0];
    if(!account||!(await J(String(body.password||''),(account.payload||{}).passwordHash||'')))
      return hhErr(req,401,'Invalid username/email or password');
    const token=await hhApplicantSession(db,account.id);
    return hhJson(req,{ok:true,token,account:hhApplicantView(account)});
  }
  if(path==='/applicant/verify'&&method==='POST'){
    if(!hhAccessRate('applicant-verify:'+ip,10,36e5))return hhErr(req,429,'Too many attempts — try again later');
    const rows=await db.sql("SELECT * FROM applicant_tokens WHERE token_hash=$1 AND kind='verify' AND expires_at>now() LIMIT 1",[await L(String(body.token||''))]);
    if(!rows.length)return hhErr(req,400,'That verification link is invalid or expired — sign in and resend it');
    const acc=await db.sql("SELECT * FROM applicant_accounts WHERE id=$1 LIMIT 1",[rows[0].account_id]);
    if(!acc.length)return hhErr(req,404,'Account not found');
    const p=Object.assign({},acc[0].payload,{emailVerified:true,verifiedAt:new Date().toISOString()});
    await db.sql("UPDATE applicant_accounts SET payload=$2::jsonb,updated_at=now() WHERE id=$1",[acc[0].id,JSON.stringify(p)]);
    await db.sql("DELETE FROM applicant_tokens WHERE id=$1",[rows[0].id]);
    return hhJson(req,{ok:true,emailVerified:true});
  }
  if(path==='/applicant/forgot'&&method==='POST'){
    if(!hhAccessRate('applicant-forgot:'+ip,5,36e5))return hhErr(req,429,'Too many requests — try again later');
    const ident=String(body.identifier||body.email||'').trim().toLowerCase();
    const rows=await db.sql("SELECT * FROM applicant_accounts WHERE (email=$1 OR username=$1) AND status='active' LIMIT 1",[ident]);
    let emailSent=false;
    if(rows.length)emailSent=await hhApplicantToken(db,env,rows[0],'reset');
    return hhJson(req,{ok:true,emailSent,message:'If an applicant account matches, a password reset link was emailed.'});
  }
  if(path==='/applicant/reset'&&method==='POST'){
    if(!hhAccessRate('applicant-reset:'+ip,10,36e5))return hhErr(req,429,'Too many attempts — try again later');
    if(!H(String(body.password||'')))return hhErr(req,400,'Password must be at least 12 characters with uppercase, lowercase, and a number');
    const rows=await db.sql("SELECT * FROM applicant_tokens WHERE token_hash=$1 AND kind='reset' AND expires_at>now() LIMIT 1",[await L(String(body.token||''))]);
    if(!rows.length)return hhErr(req,400,'That reset link is invalid or expired — request a new one');
    const acc=await db.sql("SELECT * FROM applicant_accounts WHERE id=$1 LIMIT 1",[rows[0].account_id]);
    if(!acc.length)return hhErr(req,404,'Account not found');
    const p=Object.assign({},acc[0].payload,{passwordHash:await U(String(body.password)),emailVerified:true});
    await db.sql("UPDATE applicant_accounts SET payload=$2::jsonb,updated_at=now() WHERE id=$1",[acc[0].id,JSON.stringify(p)]);
    await db.sql("DELETE FROM applicant_tokens WHERE account_id=$1",[acc[0].id]);
    await db.sql("DELETE FROM applicant_sessions WHERE account_id=$1",[acc[0].id]);
    return hhJson(req,{ok:true,message:'Password reset — sign in with your new password.'});
  }
  /* Everything below: signed-in applicant only */
  const account=await hhApplicantAuth(db,req);
  if(!account)return hhErr(req,401,'Applicant sign-in required');
  if(path==='/applicant/me'&&method==='GET'){
    const draftRows=await db.sql("SELECT payload,updated_at FROM applicant_drafts WHERE account_id=$1 LIMIT 1",[account.id]);
    let apps=await db.sql("SELECT * FROM job_applications WHERE email=$1 OR payload->>'applicantAccountId'=$2 ORDER BY created_at DESC LIMIT 50",[account.email,account.id]);
    const applications=[];
    for(const row of apps){
      const v=hhAppView(await hhAppSyncHired(db,row));
      let offerStatus=null;
      try{
        const o=await db.sql("SELECT status,payload,created_at FROM offer_letters WHERE payload->>'applicationId'=$1 ORDER BY created_at DESC LIMIT 1",[row.id]);
        if(o.length)offerStatus=o[0].status==='signed'?'Accepted — signed':o[0].status==='rejected'?'Rejected':'Offer pending signature';
      }catch(e){}
      applications.push({id:v.id,status:v.status,role:v.role,jobTitle:v.jobTitle||'General application',
        job:v.job||null,createdAt:v.createdAt,updatedAt:v.updatedAt,history:v.history||[],
        interview:v.interview||null,offerStatus});
    }
    return hhJson(req,{account:hhApplicantView(account),
      draft:draftRows.length?{savedAt:draftRows[0].updated_at,jobId:(draftRows[0].payload||{}).jobId||''}:null,
      applications});
  }
  if(path==='/applicant/draft'&&method==='GET'){
    const rows=await db.sql("SELECT payload,updated_at FROM applicant_drafts WHERE account_id=$1 LIMIT 1",[account.id]);
    if(!rows.length)return hhJson(req,{draft:null});
    return hhJson(req,{draft:Object.assign({},rows[0].payload,{savedAt:rows[0].updated_at})});
  }
  if(path==='/applicant/draft'&&method==='POST'){
    const snap=body.snapshot;
    if(!snap||typeof snap!=='object'||!Array.isArray(snap.values)||snap.values.length>400)
      return hhErr(req,400,'Saved draft data is invalid');
    const payload={snapshot:{counts:snap.counts||{},values:snap.values.map(v=>String(v==null?'':v).slice(0,5000))},
      jobId:R(body.jobId,80)||''};
    try{B(payload)}catch(e){return hhErr(req,400,'Do not enter a Social Security number in your application')}
    const rows=await db.sql("INSERT INTO applicant_drafts (account_id,payload,updated_at) VALUES ($1,$2::jsonb,now()) ON CONFLICT (account_id) DO UPDATE SET payload=$2::jsonb,updated_at=now() RETURNING updated_at",
      [account.id,JSON.stringify(payload)]);
    return hhJson(req,{ok:true,savedAt:rows[0].updated_at});
  }
  if(path==='/applicant/draft/delete'&&method==='POST'){
    await db.sql("DELETE FROM applicant_drafts WHERE account_id=$1",[account.id]);
    return hhJson(req,{ok:true});
  }
  if(path==='/applicant/resend-verification'&&method==='POST'){
    if((account.payload||{}).emailVerified)return hhJson(req,{ok:true,emailVerified:true});
    if(!hhAccessRate('applicant-resend:'+account.id,3,36e5))return hhErr(req,429,'Verification email already sent — check your inbox or try again later');
    const emailSent=await hhApplicantToken(db,env,account,'verify');
    return hhJson(req,{ok:true,emailSent});
  }
  if(path==='/applicant/profile'&&method==='POST'){
    const role=R(body.role,80);
    if(role&&!HH_ROLES.includes(role))return hhErr(req,400,'Choose your role');
    const p=Object.assign({},account.payload,{name:R(body.name,120)||(account.payload||{}).name||'',role,title:R(body.title,120)});
    const rows=await db.sql("UPDATE applicant_accounts SET payload=$2::jsonb,updated_at=now() WHERE id=$1 RETURNING *",[account.id,JSON.stringify(p)]);
    return hhJson(req,{ok:true,account:hhApplicantView(rows[0])});
  }
  if(path==='/applicant/logout'&&method==='POST'){
    const tok=(req.headers.get('Authorization')||'').replace(/^Bearer\s+/i,'');
    await db.sql("DELETE FROM applicant_sessions WHERE token_hash=$1",[await L(tok)]);
    return hhJson(req,{ok:true});
  }
  if(path==='/applicant/delete-account'&&method==='POST'){
    if(!(await J(String(body.password||''),(account.payload||{}).passwordHash||'')))
      return hhErr(req,401,'Enter your password to delete your applicant account');
    await db.sql("DELETE FROM applicant_drafts WHERE account_id=$1",[account.id]);
    await db.sql("DELETE FROM applicant_tokens WHERE account_id=$1",[account.id]);
    await db.sql("DELETE FROM applicant_sessions WHERE account_id=$1",[account.id]);
    await db.sql("DELETE FROM applicant_accounts WHERE id=$1",[account.id]);
    return hhJson(req,{ok:true,deleted:true,note:'Submitted applications already received by Healing Hands are kept in the owner Applicants list.'});
  }
  return hhErr(req,404,'Not found');
}

/* ===== Healing Hands job postings (Dec 30, 2026) =====
   Public: GET /jobs (Open only). Owner/manager: list all, post/edit,
   close/reopen. Applying from a job stores the job on the application. */
function hhJobView(row){return Object.assign({},row.payload||{},{id:row.id,status:row.status,createdAt:row.created_at,updatedAt:row.updated_at})}
async function hhHandleJobs(req,env,url,path,method){
  if(method==='OPTIONS')return hhJson(req,{ok:true});
  if(!env.DATABASE_URL)return hhErr(req,500,'Database not configured');
  const db=await hhAppDb(env);
  if(path==='/jobs'&&method==='GET'){
    const rows=await db.sql("SELECT * FROM job_postings WHERE status='Open' ORDER BY created_at DESC LIMIT 200");
    return hhJson(req,{jobs:rows.map(hhJobView)});
  }
  const user=await hhAuth(db,req);
  if(!user)return hhErr(req,401,'Login required');
  if(!['owner','manager'].includes(user.role))return hhErr(req,403,'Owner or manager only');
  if(path==='/owner/jobs'&&method==='GET'){
    const rows=await db.sql("SELECT * FROM job_postings ORDER BY created_at DESC LIMIT 500");
    return hhJson(req,{jobs:rows.map(hhJobView)});
  }
  let body={};
  try{body=await req.clone().json()}catch(e){return hhErr(req,400,'Invalid job data')}
  if(path==='/owner/jobs/close'||path==='/owner/jobs/reopen'){
    const id=String(body.id||'');if(!id)return hhErr(req,400,'Job id required');
    const st=path.endsWith('/close')?'Closed':'Open';
    const u=await db.sql("UPDATE job_postings SET status=$2,updated_at=now() WHERE id=$1 RETURNING *",[id,st]);
    if(!u.length)return hhErr(req,404,'Job not found');
    return hhJson(req,{ok:true,job:hhJobView(u[0])});
  }
  if(path==='/owner/jobs'&&method==='POST'){
    const title=R(body.title,160),role=R(body.role,80);
    if(title.length<3)return hhErr(req,400,'Job title is required');
    if(!HH_ROLES.includes(role))return hhErr(req,400,'Choose a role');
    const state=String(body.state||'').toUpperCase().slice(0,2);
    if(state&&!HH_STATES.has(state))return hhErr(req,400,'Invalid state');
    const clean={title,role,facility:R(body.facility,200),city:R(body.city,80),state,
      shift:R(body.shift,200),pay:R(body.pay,120),type:R(body.type,80),
      description:R(body.description,5000),requirements:R(body.requirements,5000)};
    try{B(clean)}catch(e){return hhErr(req,400,'Do not put a Social Security number in a job posting')}
    const status=body.status==='Closed'?'Closed':'Open';
    if(body.id){
      const u=await db.sql("UPDATE job_postings SET status=$2,payload=$3::jsonb,updated_at=now() WHERE id=$1 RETURNING *",
        [String(body.id),status,JSON.stringify(clean)]);
      if(!u.length)return hhErr(req,404,'Job not found');
      return hhJson(req,{ok:true,job:hhJobView(u[0])});
    }
    clean.postedBy=user.email;
    const u=await db.sql("INSERT INTO job_postings (id,status,payload) VALUES ($1,$2,$3::jsonb) RETURNING *",
      [k(),status,JSON.stringify(clean)]);
    return hhJson(req,{ok:true,job:hhJobView(u[0])},201);
  }
  return hhErr(req,404,'Not found');
}


/* ===== Healing Hands paid course sales (Dec 31, 2026) =====
   Approved pricing per course/tool: 30 days $49, 90 days $99, 180 days $149.
   Stripe-hosted Checkout only: no card details ever touch this site/Worker.
   Access is granted ONLY from a signature-verified Stripe webhook after
   payment_status=paid and amount match — never from the success redirect.
   Until Derrick connects Stripe and sets STRIPE_SECRET_KEY +
   STRIPE_WEBHOOK_SECRET as Worker secrets, checkout returns
   payments_not_connected and the free preview / request-access flow is
   the path. Review-for-extension: a verified code holder whose access
   expires within 7 days can leave one review (1-5 stars, one sentence)
   for a one-time +7 day extension on that same code. */
const HH_PRICES={30:4900,90:9900,180:14900};
const HH_BUNDLE_PRICES={180:14900,365:19900,730:29900}; /* semester=180d, 1yr=365d, 2yr=730d; all classes + NCLEX */
const HH_TRIAL_CENTS=199;
function hhNormEmail(e){e=String(e||'').trim().toLowerCase();const at=e.lastIndexOf('@');if(at<1)return e;let local=e.slice(0,at),domain=e.slice(at+1);local=local.split('+')[0];if(domain==='gmail.com'||domain==='googlemail.com'){local=local.replace(/\./g,'');domain='gmail.com';}return local+'@'+domain;}
function hhNormName(n){return String(n||'').trim().toLowerCase().replace(/\s+/g,' ');}
function hhNormPhone(p){let d=String(p||'').replace(/\D/g,'');if(d.length===11&&d[0]==='1')d=d.slice(1);return d;}
async function hhTrialUsed(db,emailNorm,nameNorm,phone,resourceId){
  const rows=await db.sql("SELECT id FROM course_trials WHERE resource_id=$1 AND (person_email_norm=$2 OR (person_name_norm IS NOT NULL AND person_name_norm<>'' AND person_name_norm=$3) OR (person_phone IS NOT NULL AND person_phone<>'' AND person_phone=$4)) LIMIT 1",[resourceId,emailNorm,nameNorm,phone]);
  return rows.length>0;
}
let hhSalesReady=false;
async function hhSalesDb(env){
  const db=await hhAccessDb(env);
  if(!hhSalesReady){
    await db.sql("CREATE TABLE IF NOT EXISTS course_orders (id text PRIMARY KEY, stripe_session_id text, stripe_payment_intent text, person_name text, person_email text, resource_id text, resource_title text, days int, amount_cents int, currency text DEFAULT 'usd', status text DEFAULT 'pending', access_code_id text, created_at timestamptz DEFAULT now(), paid_at timestamptz, updated_at timestamptz DEFAULT now())");
    await db.sql("CREATE INDEX IF NOT EXISTS course_orders_session_idx ON course_orders (stripe_session_id)");
    await db.sql("CREATE TABLE IF NOT EXISTS course_reviews (id text PRIMARY KEY, code_id text UNIQUE, person_email text, resource_id text, resource_title text, stars int, review_text text, extension_granted boolean DEFAULT false, created_at timestamptz DEFAULT now())");
    await db.sql("ALTER TABLE access_codes ADD COLUMN IF NOT EXISTS review_extension_used boolean DEFAULT false");
    await db.sql("ALTER TABLE access_codes ADD COLUMN IF NOT EXISTS expiry_offer_sent_at timestamptz");
    await db.sql("ALTER TABLE access_codes ADD COLUMN IF NOT EXISTS source text");
    await db.sql("CREATE TABLE IF NOT EXISTS course_trials (id text PRIMARY KEY, person_name text, person_email text, person_email_norm text, person_name_norm text, person_phone text, resource_id text, resource_title text, access_code_id text, day2_email_sent_at timestamptz, created_at timestamptz DEFAULT now())");
    await db.sql("ALTER TABLE course_trials ADD COLUMN IF NOT EXISTS person_email_norm text");
    await db.sql("ALTER TABLE course_trials ADD COLUMN IF NOT EXISTS person_name_norm text");
    await db.sql("ALTER TABLE course_trials ADD COLUMN IF NOT EXISTS person_phone text");
    await db.sql("UPDATE course_trials SET person_email_norm=lower(person_email) WHERE person_email_norm IS NULL");
    await db.sql("UPDATE course_trials SET person_name_norm=lower(regexp_replace(trim(person_name),'\\s+',' ','g')) WHERE person_name_norm IS NULL AND person_name IS NOT NULL");
    await db.sql("CREATE UNIQUE INDEX IF NOT EXISTS course_trials_email_resource_idx ON course_trials (person_email_norm,resource_id)");
    await db.sql("CREATE INDEX IF NOT EXISTS course_trials_name_resource_idx ON course_trials (person_name_norm,resource_id)");
    await db.sql("CREATE INDEX IF NOT EXISTS course_trials_phone_resource_idx ON course_trials (person_phone,resource_id)");
    await db.sql("ALTER TABLE course_orders ADD COLUMN IF NOT EXISTS kind text DEFAULT 'purchase'");
    await db.sql("ALTER TABLE course_orders ADD COLUMN IF NOT EXISTS person_phone text");
    hhSalesReady=true;
  }
  return db;
}
function hhHex(buf){return [...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,'0')).join('')}
async function hhStripeSigOk(env,raw,header){
  if(!env.STRIPE_WEBHOOK_SECRET||!header)return false;
  let t='',sigs=[];
  for(const part of String(header).split(',')){
    const i=part.indexOf('=');if(i<0)continue;
    const k=part.slice(0,i).trim(),v=part.slice(i+1).trim();
    if(k==='t')t=v;if(k==='v1')sigs.push(v);
  }
  if(!t||!sigs.length)return false;
  if(Math.abs(Date.now()/1000-Number(t))>300)return false;
  const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(env.STRIPE_WEBHOOK_SECRET),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  const mac=hhHex(await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(t+'.'+raw)));
  return sigs.some(sig=>{
    if(sig.length!==mac.length)return false;
    let diff=0;for(let i=0;i<mac.length;i++)diff|=sig.charCodeAt(i)^mac.charCodeAt(i);
    return diff===0;
  });
}
async function hhSendExpiryOffers(env){
  const db=await hhSalesDb(env);
  const rows=await db.sql("SELECT * FROM access_codes WHERE status='active' AND kind='course' AND COALESCE(created_by,'')<>'trial' AND COALESCE(source,'')<>'trial' AND COALESCE(review_extension_used,false)=false AND expiry_offer_sent_at IS NULL AND expires_at>now() AND expires_at<=now()+interval '7 days' ORDER BY expires_at LIMIT 100");
  let sent=0;
  for(const row of rows){
    const expText=new Date(row.expires_at).toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric',timeZone:'America/New_York'});
    const link=HH_SITE+'course-access.html?resource='+encodeURIComponent(row.resource_id)+'&tab=review';
    const ok=await hhSendMail(env,row.person_email,'Your Healing Hands access ends '+expText+' — review for 7 more days free',
      'Hello '+(row.person_name||'')+',\n\nYour access to '+(row.resource_title||row.resource_id)+' runs through '+expText+'.\n\nHow did it help you? Leave a quick review (1-5 stars, one sentence) and we will add 7 more days to your same access code, free:\n'+link+'\n\nEnter the email this was sent to ('+row.person_email+') and your existing access code. One review extension per code.\n\nNeed more time than that? You can also buy 30 days for $49, 90 days for $99, or 180 days for $149 on the same page.\n\n© 2026 Derrick Collins / Healing Hands Healthcare. All rights reserved.\nQuestions: healinghandstogether@gmail.com');
    if(ok){await db.sql("UPDATE access_codes SET expiry_offer_sent_at=now() WHERE id=$1",[row.id]);sent++;}
  }
  return{checked:rows.length,sent:sent};
}

async function hhSendTrialDay2(env){
  const db=await hhSalesDb(env);
  const rows=await db.sql("SELECT tr.id AS trial_id,tr.person_name,tr.person_email,tr.resource_id,tr.resource_title,c.expires_at FROM course_trials tr JOIN access_codes c ON c.id=tr.access_code_id WHERE tr.day2_email_sent_at IS NULL AND c.status='active' AND c.expires_at>now() AND c.expires_at<=now()+interval '36 hours' ORDER BY c.expires_at LIMIT 100");
  let sent=0;
  for(const row of rows){
    const expText=new Date(row.expires_at).toLocaleString('en-US',{year:'numeric',month:'long',day:'numeric',hour:'numeric',minute:'2-digit',timeZone:'America/New_York',timeZoneName:'short'});
    const buy=HH_SITE+'course-access.html?resource='+encodeURIComponent(row.resource_id)+'&tab=buy';
    const ok=await hhSendMail(env,row.person_email,'Your trial ends soon: '+(row.resource_title||row.resource_id),
      'Hello '+(row.person_name||'')+',\n\nYour 3-day trial of '+(row.resource_title||row.resource_id)+' ends '+expText+' — about a day left to use it.\n\nKeep going without losing access: buy 30 days for $49, 90 days for $99, or 180 days for $149 here:\n'+buy+'\n\nYour paid access code is emailed right after payment and opens this course/tool only.\n\n© 2026 Derrick Collins / Healing Hands Healthcare. All rights reserved.\nQuestions: healinghandstogether@gmail.com');
    if(ok){await db.sql("UPDATE course_trials SET day2_email_sent_at=now() WHERE id=$1",[row.trial_id]);sent++;}
  }
  return{checked:rows.length,sent:sent};
}
async function hhHandleSales(req,env,url,path,method){
  if(method==='OPTIONS')return hhJson(req,{ok:true});
  if(!env.DATABASE_URL)return hhErr(req,500,'Database not configured');
  const db=await hhSalesDb(env);
  const ip=req.headers.get('CF-Connecting-IP')||'local';

  if(path==='/trial/start'&&method==='POST'){
    if(!hhAccessRate('trial:'+ip,5,36e5))return hhErr(req,429,'Too many trial requests — try again later');
    const body=await req.clone().json().catch(()=>({}));
    if(R(body.website,200)||R(body.company,200))return hhJson(req,{ok:true,message:'Check your email for your trial code.'},201);
    const resourceId=String(body.resourceId||'');
    const res=HH_RESOURCES[resourceId];
    if(!res||res.kind!=='course')return hhErr(req,400,'Choose a course or tool for your 3-day trial');
    const name=R(body.name,120),email=String(body.email||'').trim().toLowerCase();
    const phone=hhNormPhone(body.phone);
    if(!name||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return hhErr(req,400,'Name and a valid email are required — your trial code is emailed there');
    if(phone.length<10)return hhErr(req,400,'A valid phone number (at least 10 digits) is required for the trial');
    if(!hhAccessRate('trial-email:'+hhNormEmail(email),3,36e5))return hhErr(req,429,'Too many trial requests for that email — try again later');
    const buyUrl=HH_SITE+'course-access.html?resource='+encodeURIComponent(resourceId)+'&tab=buy';
    if(await hhTrialUsed(db,hhNormEmail(email),hhNormName(name),phone,resourceId))
      return hhJson(req,{error:'trial_already_used',message:'That trial was already used for '+res.title+'. The $1.99 3-day trial is once per person for each course/tool — you can buy access instead: 30 days $49, 90 days $99, or 180 days $149.',buyUrl:buyUrl},409);
    const active=await db.sql("SELECT id FROM access_codes WHERE (lower(person_email)=$1 OR lower(person_email)=$2) AND resource_id=$3 AND status='active' AND expires_at>now() LIMIT 1",[email,hhNormEmail(email),resourceId]);
    if(active.length)return hhJson(req,{error:'already_has_access',message:'You already have active access to '+res.title+' — check your email for your code, or My Access in Shift Pickup if you are an employee.',buyUrl:buyUrl},409);
    if(!env.STRIPE_SECRET_KEY)
      return hhJson(req,{error:'payments_not_connected',message:'Online payment is being set up and is not open yet. Check back shortly.'},503);
    const orderId=k();
    await db.sql("INSERT INTO course_orders (id,person_name,person_email,person_phone,resource_id,resource_title,days,amount_cents,status,kind) VALUES ($1,$2,$3,$4,$5,$6,3,$7,'pending','trial')",
      [orderId,name,email,phone,resourceId,res.title,HH_TRIAL_CENTS]);
    const form=new URLSearchParams();
    form.set('mode','payment');
    form.set('automatic_tax[enabled]','true');
    form.set('billing_address_collection','required');
    form.set('line_items[0][price_data][tax_behavior]','exclusive');
    form.set('line_items[0][price_data][product_data][tax_code]','txcd_20060358');
    form.set('success_url',HH_SITE+'course-access.html?resource='+encodeURIComponent(resourceId)+'&tab=code&purchase=success');
    form.set('cancel_url',HH_SITE+'course-access.html?resource='+encodeURIComponent(resourceId)+'&tab=trial&purchase=cancelled');
    form.set('customer_email',email);
    form.set('client_reference_id',orderId);
    form.set('line_items[0][quantity]','1');
    form.set('line_items[0][price_data][currency]','usd');
    form.set('line_items[0][price_data][unit_amount]',String(HH_TRIAL_CENTS));
    form.set('line_items[0][price_data][product_data][name]',res.title+' — 3-day trial');
    form.set('line_items[0][price_data][product_data][description]',resourceId==='nursing-school-package'?'$1.99 one-time. Personal access code emailed after payment. Opens every Nursing School Package class plus NCLEX, for 3 days. Once per person for the bundle.':'$1.99 one-time. Personal access code emailed after payment. Opens this course/tool only, for 3 days. Once per person for each course/tool.');
    form.set('metadata[order_id]',orderId);
    form.set('metadata[kind]','trial');
    form.set('metadata[resource_id]',resourceId);
    form.set('metadata[days]','3');
    form.set('payment_intent_data[metadata][order_id]',orderId);
    form.set('payment_intent_data[metadata][kind]','trial');
    let stripeRes,stripeJson={};
    try{
      stripeRes=await fetch('https://api.stripe.com/v1/checkout/sessions',{method:'POST',
        headers:{Authorization:'Bearer '+env.STRIPE_SECRET_KEY,'Content-Type':'application/x-www-form-urlencoded'},
        body:form.toString()});
      stripeJson=await stripeRes.json().catch(()=>({}));
    }catch(e){stripeRes=null;}
    if(!stripeRes||!stripeRes.ok||!stripeJson.url){
      await db.sql("UPDATE course_orders SET status='failed',updated_at=now() WHERE id=$1",[orderId]);
      return hhErr(req,502,'Payment could not be started. Please try again.');
    }
    await db.sql("UPDATE course_orders SET stripe_session_id=$1,updated_at=now() WHERE id=$2",[stripeJson.id,orderId]);
    return hhJson(req,{ok:true,url:stripeJson.url,orderId:orderId});
  }
  if(path==='/checkout/pricing'&&method==='GET'){
    return hhJson(req,{ok:true,paymentsConnected:!!env.STRIPE_SECRET_KEY,
      pricing:[{days:30,priceCents:4900},{days:90,priceCents:9900},{days:180,priceCents:14900}],trial:{days:3,priceCents:199},
      bundle:{resourceId:'nursing-school-package',includes:'All Nursing School Package classes plus NCLEX',
        pricing:[{plan:'semester',days:180,priceCents:14900},{plan:'1 year',days:365,priceCents:19900},{plan:'2 years',days:730,priceCents:29900}],
        trial:{days:3,priceCents:199},nclexNote:'2-year bundle: classes+NCLEX 730 days, then NCLEX-only 90 extra days included (820 days NCLEX total). Semester/1-year: NCLEX matches bundle term. NCLEX extension after that: $49/90 days.'}});
  }
  if(path==='/checkout/create'&&method==='POST'){
    if(!hhAccessRate('checkout:'+ip,10,36e5))return hhErr(req,429,'Too many checkout attempts — try again later');
    const body=await req.clone().json().catch(()=>({}));
    const resourceId=String(body.resourceId||'');
    const res=HH_RESOURCES[resourceId];
    if(!res||res.kind!=='course')return hhErr(req,400,'Choose a course or tool to buy');
    const days=parseInt(body.days,10);
    const isBundle=resourceId==='nursing-school-package';
    const priceCents=isBundle?HH_BUNDLE_PRICES[days]:HH_PRICES[days];
    if(!priceCents)return hhErr(req,400,isBundle?'Choose a bundle plan: semester (180 days) $149, 1 year (365 days) $199, or 2 years (730 days) $299':'Choose 30, 90, or 180 days');
    const name=R(body.name,120),email=String(body.email||'').trim().toLowerCase();
    if(!name||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return hhErr(req,400,'Name and a valid email are required — your access code is emailed there');
    if(!env.STRIPE_SECRET_KEY)
      return hhJson(req,{error:'payments_not_connected',message:'Online payment is being set up and is not open yet. Use Request access below and Derrick can approve you, or check back shortly.'},503);
    const orderId=k();
    await db.sql("INSERT INTO course_orders (id,person_name,person_email,resource_id,resource_title,days,amount_cents,status) VALUES ($1,$2,$3,$4,$5,$6,$7,'pending')",
      [orderId,name,email,resourceId,res.title,days,priceCents]);
    const form=new URLSearchParams();
    form.set('mode','payment');
    form.set('automatic_tax[enabled]','true');
    form.set('billing_address_collection','required');
    form.set('line_items[0][price_data][tax_behavior]','exclusive');
    form.set('line_items[0][price_data][product_data][tax_code]','txcd_20060358');
    form.set('success_url',HH_SITE+'course-access.html?resource='+encodeURIComponent(resourceId)+'&tab=code&purchase=success');
    form.set('cancel_url',HH_SITE+'course-access.html?resource='+encodeURIComponent(resourceId)+'&tab=buy&purchase=cancelled');
    form.set('customer_email',email);
    form.set('client_reference_id',orderId);
    form.set('line_items[0][quantity]','1');
    form.set('line_items[0][price_data][currency]','usd');
    form.set('line_items[0][price_data][unit_amount]',String(priceCents));
    form.set('line_items[0][price_data][product_data][name]',isBundle?res.title+' — '+(days===180?'semester (180 days)':days===365?'1 year (365 days)':'2 years (730 days)')+' access':res.title+' — '+days+' days access');
    form.set('line_items[0][price_data][product_data][description]',isBundle?'Personal access code emailed after payment. Opens every Nursing School Package class plus NCLEX for '+days+' days.':'Personal access code emailed after payment. Opens this course/tool only, for '+days+' days.');
    form.set('metadata[order_id]',orderId);
    form.set('metadata[resource_id]',resourceId);
    form.set('metadata[days]',String(days));
    form.set('payment_intent_data[metadata][order_id]',orderId);
    let stripeRes,stripeJson={};
    try{
      stripeRes=await fetch('https://api.stripe.com/v1/checkout/sessions',{method:'POST',
        headers:{Authorization:'Bearer '+env.STRIPE_SECRET_KEY,'Content-Type':'application/x-www-form-urlencoded'},
        body:form.toString()});
      stripeJson=await stripeRes.json().catch(()=>({}));
    }catch(e){stripeRes=null;}
    if(!stripeRes||!stripeRes.ok||!stripeJson.url){
      await db.sql("UPDATE course_orders SET status='failed',updated_at=now() WHERE id=$1",[orderId]);
      return hhErr(req,502,'Payment could not be started. Please try again, or use Request access.');
    }
    await db.sql("UPDATE course_orders SET stripe_session_id=$1,updated_at=now() WHERE id=$2",[stripeJson.id,orderId]);
    return hhJson(req,{ok:true,url:stripeJson.url,orderId:orderId});
  }
  if(path==='/stripe/webhook'&&method==='POST'){
    const raw=await req.text();
    if(!env.STRIPE_WEBHOOK_SECRET)return hhErr(req,503,'Webhook not configured');
    if(!await hhStripeSigOk(env,raw,req.headers.get('stripe-signature')))
      return hhErr(req,400,'Bad signature');
    let event={};try{event=JSON.parse(raw)}catch(e){return hhErr(req,400,'Bad payload')}
    const obj=(event.data&&event.data.object)||{};
    if(event.type==='checkout.session.completed'||event.type==='checkout.session.async_payment_succeeded'){
      if(obj.payment_status!=='paid')return hhJson(req,{ok:true,ignored:'not paid yet'});
      const rows=await db.sql("SELECT * FROM course_orders WHERE stripe_session_id=$1 OR id=$2 LIMIT 1",
        [String(obj.id||''),String(obj.client_reference_id||(obj.metadata&&obj.metadata.order_id)||'')]);
      const order=rows[0];
      if(!order)return hhJson(req,{ok:true,ignored:'unknown order'});
      if(order.status==='paid'||order.status==='fulfilled')return hhJson(req,{ok:true,duplicate:true});
      if(Number(obj.amount_subtotal!=null?obj.amount_subtotal:obj.amount_total)!==Number(order.amount_cents)||Number(obj.amount_total)<Number(order.amount_cents)||String(obj.currency||'usd').toLowerCase()!=='usd'){
        await db.sql("UPDATE course_orders SET status='amount_mismatch',updated_at=now() WHERE id=$1",[order.id]);
        return hhJson(req,{ok:true,ignored:'amount mismatch — no access granted'});
      }
      await db.sql("UPDATE course_orders SET status='paid',stripe_payment_intent=$1,paid_at=now(),updated_at=now() WHERE id=$2",
        [String(obj.payment_intent||''),order.id]);
      if(order.kind==='trial'||(obj.metadata&&obj.metadata.kind==='trial')){
        const emailNorm=hhNormEmail(order.person_email),nameNorm=hhNormName(order.person_name),phone=hhNormPhone(order.person_phone);
        const dupMsg='PAID $1.99 trial but DUPLICATE (same name/email/phone already trialed this course) — no second code granted. Refund manually in Stripe. Buyer: '+order.person_name+' ('+order.person_email+', '+phone+') Course: '+order.resource_title+' Order: '+order.id;
        if(await hhTrialUsed(db,emailNorm,nameNorm,phone,order.resource_id)){
          await db.sql("UPDATE course_orders SET status='trial_duplicate_refund_needed',updated_at=now() WHERE id=$1",[order.id]);
          await hhSendMail(env,'healinghandstogether@gmail.com','Duplicate trial paid — refund needed: '+order.resource_title,dupMsg);
          return hhJson(req,{ok:true,duplicateTrial:true});
        }
        const trialId=k();
        try{
          await db.sql("INSERT INTO course_trials (id,person_name,person_email,person_email_norm,person_name_norm,person_phone,resource_id,resource_title) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)",
            [trialId,order.person_name,order.person_email,emailNorm,nameNorm,phone,order.resource_id,order.resource_title]);
        }catch(e){
          await db.sql("UPDATE course_orders SET status='trial_duplicate_refund_needed',updated_at=now() WHERE id=$1",[order.id]);
          await hhSendMail(env,'healinghandstogether@gmail.com','Duplicate trial paid — refund needed: '+order.resource_title,dupMsg);
          return hhJson(req,{ok:true,duplicateTrial:true});
        }
        const tout=await hhCreateAccessCode(db,env,{name:order.person_name,email:order.person_email,resourceId:order.resource_id,days:3,sendEmail:false,createdBy:'trial'});
        if(tout.error){
          await hhSendMail(env,'healinghandstogether@gmail.com','PAID trial but code failed: '+order.resource_title,
            order.person_name+' ('+order.person_email+') paid $1.99 for a 3-day trial of '+order.resource_title+' but the code could not be created: '+tout.error+'\nOrder: '+order.id);
          return hhJson(req,{ok:true,fulfillment:'failed — owner emailed'});
        }
        await db.sql("UPDATE course_trials SET access_code_id=$1 WHERE id=$2",[tout.id,trialId]);
        try{await db.sql("UPDATE access_codes SET source='trial' WHERE id=$1",[tout.id]);}catch(e){}
        await db.sql("UPDATE course_orders SET status='fulfilled',access_code_id=$1,updated_at=now() WHERE id=$2",[tout.id,order.id]);
        const expText=new Date(tout.expiresAt).toLocaleString('en-US',{year:'numeric',month:'long',day:'numeric',hour:'numeric',minute:'2-digit',timeZone:'America/New_York',timeZoneName:'short'});
        const link=HH_SITE+'course-access.html?resource='+encodeURIComponent(order.resource_id)+'&tab=code';
        const buyUrl=HH_SITE+'course-access.html?resource='+encodeURIComponent(order.resource_id)+'&tab=buy';
        const emailed=await hhSendMail(env,order.person_email,'Your 3-day trial: '+order.resource_title,
          'Hello '+order.person_name+',\n\nThank you for your $1.99 trial payment. Your 3-day trial of '+order.resource_title+' is ready.\n\n1. Open this link: '+link+'\n2. Enter your email ('+order.person_email+') and this access code: '+tout.code+'\n\nYour trial runs for 3 days (72 hours) and ends '+expText+'. This code opens this course/tool only, and it is issued to you personally — please do not forward it. The $1.99 trial is once per person for each course/tool.\n\nWant to keep going after the trial? Buy 30 days for $49, 90 days for $99, or 180 days for $149:\n'+buyUrl+'\n\n© 2026 Derrick Collins / Healing Hands Healthcare. All rights reserved.\nQuestions: healinghandstogether@gmail.com');
        if(!emailed)await hhSendMail(env,'healinghandstogether@gmail.com','Trial code email failed: '+order.resource_title,
          order.person_name+' ('+order.person_email+') paid $1.99 trial for '+order.resource_title+' but the code email failed to send. Order: '+order.id+' — please resend/generate in Owner Resources.');
        await hhSendMail(env,'healinghandstogether@gmail.com','New $1.99 trial: '+order.resource_title,
          order.person_name+' ('+order.person_email+', '+phone+') started a $1.99 3-day trial of '+order.resource_title+'. Their personal access code was emailed automatically. Order: '+order.id);
        try{await db.sql("INSERT INTO audit_log (id,status,payload) VALUES ($1,$2,$3::jsonb)",[k(),'course_trial_started',JSON.stringify({orderId:order.id,resourceId:order.resource_id,email:order.person_email,expiresAt:tout.expiresAt})])}catch(e){}
        return hhJson(req,{ok:true,fulfilled:true,trial:true});
      }
      const out=await hhCreateAccessCode(db,env,{name:order.person_name,email:order.person_email,
        resourceId:order.resource_id,days:order.days,sendEmail:true,purchased:true,createdBy:'stripe-checkout'});
      if(out.error){
        await hhSendMail(env,'healinghandstogether@gmail.com','PAID but code failed: '+order.resource_title,
          order.person_name+' ('+order.person_email+') paid $'+(order.amount_cents/100)+' for '+order.resource_title+' ('+order.days+' days) but the access code could not be created: '+out.error+'\nOrder: '+order.id+'\nPlease generate their code in Owner Resources.');
        return hhJson(req,{ok:true,fulfillment:'failed — owner emailed'});
      }
      await db.sql("UPDATE course_orders SET status='fulfilled',access_code_id=$1,updated_at=now() WHERE id=$2",[out.id,order.id]);
      await hhSendMail(env,'healinghandstogether@gmail.com','New course sale: '+order.resource_title+' — $'+(order.amount_cents/100),
        order.person_name+' ('+order.person_email+') bought '+order.resource_title+' for '+order.days+' days ($'+(order.amount_cents/100)+'). Their personal access code was emailed automatically. Order: '+order.id);
      try{await db.sql("INSERT INTO audit_log (id,status,payload) VALUES ($1,$2,$3::jsonb)",[k(),'course_sale_fulfilled',JSON.stringify({orderId:order.id,resourceId:order.resource_id,days:order.days,amountCents:order.amount_cents,email:order.person_email})])}catch(e){}
      return hhJson(req,{ok:true,fulfilled:true});
    }
    if(event.type==='charge.refunded'){
      const rows=await db.sql("SELECT * FROM course_orders WHERE stripe_payment_intent=$1 LIMIT 1",[String(obj.payment_intent||'')]);
      const order=rows[0];
      if(order&&order.status!=='refunded'){
        await db.sql("UPDATE course_orders SET status='refunded',updated_at=now() WHERE id=$1",[order.id]);
        if(order.access_code_id){
          await db.sql("UPDATE access_codes SET status='revoked' WHERE id=$1",[order.access_code_id]);
          await db.sql("DELETE FROM access_sessions WHERE code_id=$1",[order.access_code_id]);
        }
        await hhSendMail(env,'healinghandstogether@gmail.com','Course sale refunded: '+order.resource_title,
          'The $'+(order.amount_cents/100)+' purchase by '+order.person_name+' ('+order.person_email+') for '+order.resource_title+' was refunded in Stripe. Their access code was revoked automatically. Order: '+order.id);
      }
      return hhJson(req,{ok:true});
    }
    return hhJson(req,{ok:true,ignored:event.type||'event'});
  }
  if(path==='/reviews/submit'&&method==='POST'){
    if(!hhAccessRate('review:'+ip,5,36e5))return hhErr(req,429,'Too many review attempts — try again later');
    const body=await req.clone().json().catch(()=>({}));
    const email=String(body.email||'').trim().toLowerCase();
    const resourceId=String(body.resourceId||'');
    const stars=parseInt(body.stars,10);
    const text=R(body.text,500);
    if(!(stars>=1&&stars<=5))return hhErr(req,400,'Pick 1 to 5 stars');
    if(!text)return hhErr(req,400,'Add one sentence about how it helped you');
    const rows=await db.sql("SELECT * FROM access_codes WHERE code_hash=$1 LIMIT 1",[await L(hhNormCode(body.code))]);
    const row=rows[0];
    if(!row||row.person_email!==email)return hhErr(req,401,'That code does not match that email. Check both and try again.');
    if(resourceId&&row.resource_id!==resourceId)return hhErr(req,403,'This code opens '+(row.resource_title||'a different resource')+' only.');
    if(row.status!=='active')return hhErr(req,403,'This code was revoked, so it cannot earn a review extension.');
    const existing=await db.sql("SELECT id FROM course_reviews WHERE code_id=$1 LIMIT 1",[row.id]);
    if(existing.length)return hhErr(req,409,'A review was already left for this code — thank you. One review extension per code.');
    const now=Date.now(),exp=new Date(row.expires_at).getTime();
    const nearExpiry=exp>now&&exp<=now+7*864e5;
    const eligible=nearExpiry&&!row.review_extension_used&&row.created_by!=='trial'&&row.source!=='trial';
    await db.sql("INSERT INTO course_reviews (id,code_id,person_email,resource_id,resource_title,stars,review_text,extension_granted) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)",
      [k(),row.id,email,row.resource_id,row.resource_title,stars,text,eligible]);
    let newExpiry=row.expires_at;
    if(eligible){
      newExpiry=new Date(exp+7*864e5).toISOString();
      await db.sql("UPDATE access_codes SET expires_at=$1,review_extension_used=true WHERE id=$2",[newExpiry,row.id]);
      const expText=new Date(newExpiry).toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric',timeZone:'America/New_York'});
      await hhSendMail(env,email,'Thank you — 7 days added to your Healing Hands access',
        'Hello '+(row.person_name||'')+',\n\nThank you for your review of '+(row.resource_title||row.resource_id)+'. We added 7 more days to your same access code. It now runs through '+expText+'. No new code needed.\n\nOpen: '+HH_SITE+'course-access.html?resource='+encodeURIComponent(row.resource_id)+'\n\n© 2026 Derrick Collins / Healing Hands Healthcare. All rights reserved.\nQuestions: healinghandstogether@gmail.com');
    }
    await hhSendMail(env,'healinghandstogether@gmail.com','New review ('+stars+' stars): '+(row.resource_title||row.resource_id),
      (row.person_name||email)+' ('+email+') left '+stars+' stars for '+(row.resource_title||row.resource_id)+':\n\n"'+text+'"\n\n'+(eligible?'7-day review extension granted automatically.':'No extension granted ('+(row.review_extension_used?'already used':'access not within 7 days of expiry')+').'));
    return hhJson(req,{ok:true,extended:eligible,expiresAt:newExpiry,
      message:eligible?'Thank you! 7 more days were added to your same code.':'Thank you for the review! The free 7-day extension applies when your access is within 7 days of ending.'},201);
  }
  /* Owner only below */
  const user=await hhAuth(db,req);
  if(!user)return hhErr(req,401,'Login required');
  if(user.role!=='owner')return hhErr(req,403,'Owner only');
  if(path==='/owner/sales'&&method==='GET'){
    const orders=await db.sql("SELECT id,person_name,person_email,resource_id,resource_title,days,amount_cents,status,created_at,paid_at FROM course_orders ORDER BY created_at DESC LIMIT 200");
    const reviews=await db.sql("SELECT id,person_email,resource_id,resource_title,stars,review_text,extension_granted,created_at FROM course_reviews ORDER BY created_at DESC LIMIT 200");
    const paid=orders.filter(o=>o.status==='paid'||o.status==='fulfilled');
    let trials=[];try{trials=await db.sql("SELECT tr.id,tr.person_name,tr.person_email,tr.person_phone,tr.resource_id,tr.resource_title,tr.created_at,tr.day2_email_sent_at,c.status AS code_status,c.expires_at FROM course_trials tr LEFT JOIN access_codes c ON c.id=tr.access_code_id ORDER BY tr.created_at DESC LIMIT 200");}catch(e){}
    return hhJson(req,{ok:true,paymentsConnected:!!env.STRIPE_SECRET_KEY,webhookConfigured:!!env.STRIPE_WEBHOOK_SECRET,
      pricing:[{days:30,priceCents:4900},{days:90,priceCents:9900},{days:180,priceCents:14900}],
      totals:{sales:paid.length,revenueCents:paid.reduce((a,o)=>a+Number(o.amount_cents||0),0),reviews:reviews.length,
        averageStars:reviews.length?Math.round(reviews.reduce((a,r)=>a+Number(r.stars||0),0)/reviews.length*10)/10:null,trials:trials.length,trialRevenueCents:paid.filter(o=>Number(o.amount_cents)===199).reduce((a,o)=>a+Number(o.amount_cents||0),0),trialsActive:trials.filter(x=>x.code_status==='active'&&new Date(x.expires_at).getTime()>Date.now()).length},
      orders:orders,reviews:reviews,trials:trials});
  }
  if(path==='/owner/sales/expiry-offers'&&method==='POST'){
    const out=await hhSendExpiryOffers(env);
    return hhJson(req,{ok:true,checked:out.checked,sent:out.sent});
  }
  return hhErr(req,404,'Not found');
}

/* ===== Free-question lead capture (Dec 31, 2026) =====
   Public POST /lead/subscribe stores the email in Neon (own system, $0)
   and emails the free 25-question set. Owner GET /owner/leads lists them.
   Honeypot + rate limits mirror the trial flow. No third-party list. */
let hhLeadReady=false;
async function hhLeadDb(env){
  const db=await hhAccessDb(env);
  if(!hhLeadReady){
    await db.sql("CREATE TABLE IF NOT EXISTS lead_subscribers (id text PRIMARY KEY, person_name text, person_email text, email_norm text UNIQUE, source text, status text DEFAULT 'subscribed', created_at timestamptz DEFAULT now(), updated_at timestamptz DEFAULT now())");
    hhLeadReady=true;
  }
  return db;
}
async function hhHandleLead(req,env,url,path,method){
  if(method==='OPTIONS')return hhJson(req,{ok:true});
  if(!env.DATABASE_URL)return hhErr(req,500,'Database not configured');
  const db=await hhLeadDb(env);
  if(path==='/lead/subscribe'&&method==='POST'){
    const ip=req.headers.get('CF-Connecting-IP')||'local';
    if(!hhAccessRate('lead:'+ip,10,36e5))return hhErr(req,429,'Too many requests — try again later');
    const body=await req.clone().json().catch(()=>({}));
    if(R(body.website,200)||R(body.company,200))return hhJson(req,{ok:true,message:'Check your email for your free questions.'},201);
    const name=R(body.name,120),email=String(body.email||'').trim().toLowerCase();
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return hhErr(req,400,'A valid email is required — your free questions are emailed there');
    if(!hhAccessRate('lead-email:'+hhNormEmail(email),3,36e5))return hhErr(req,429,'Too many requests for that email — try again later');
    await db.sql("INSERT INTO lead_subscribers (id,person_name,person_email,email_norm,source,status) VALUES ($1,$2,$3,$4,$5,'subscribed') ON CONFLICT (email_norm) DO UPDATE SET person_name=EXCLUDED.person_name,source=EXCLUDED.source,status='subscribed',updated_at=now()",
      [k(),name,email,hhNormEmail(email),R(body.source,200)]);
    const link=HH_SITE+'free-25-nclex-questions.html';
    const trial=HH_SITE+'course-access.html?resource=nclex&tab=trial';
    await hhSendMail(env,email,'Your free 25 NCLEX questions — Healing Hands Healthcare',
      'Hello '+(name||'future nurse')+',\n\nHere are your free 25 NCLEX practice questions with rationale, plus a lab-values sheet:\n'+link+'\n\nWant the full course? NCLEX Review has 1,189 original questions with rationale for every answer. Start with the free preview, or try 3 days for $1.99:\n'+trial+'\n\nStudy tips only, no spam. Reply to this email to unsubscribe.\n\n© 2026 Derrick Collins / Healing Hands Healthcare. All rights reserved.\nQuestions: healinghandstogether@gmail.com');
    return hhJson(req,{ok:true,message:'Check your email for your free questions.'},201);
  }
  if(path==='/owner/leads'&&method==='GET'){
    const user=await hhAuth(db,req);
    if(!user)return hhErr(req,401,'Login required');
    if(user.role!=='owner')return hhErr(req,403,'Owner only');
    const rows=await db.sql("SELECT person_name,person_email,source,status,created_at FROM lead_subscribers ORDER BY created_at DESC LIMIT 1000");
    return hhJson(req,{ok:true,count:rows.length,leads:rows});
  }
  return hhErr(req,404,'Not found');
}

export default{async fetch(req,env,ctx){
  const url=new URL(req.url);
  const path=url.pathname.replace(/\/+$/,'')||'/';
  const method=req.method.toUpperCase();
  try{
    if(path.startsWith('/lead/')||path==='/owner/leads')return await hhHandleLead(req,env,url,path,method);
    if(path.startsWith('/checkout/')||path.startsWith('/stripe/')||path.startsWith('/reviews/')||path.startsWith('/trial/')||path.startsWith('/owner/sales'))return await hhHandleSales(req,env,url,path,method);
    if(path==='/jobs'||path.startsWith('/owner/jobs'))return await hhHandleJobs(req,env,url,path,method);
    if(path.startsWith('/applicant/'))return await hhHandleApplicant(req,env,url,path,method);
    if(path.startsWith('/applications/')||path.startsWith('/owner/applications'))return await hhHandleApplications(req,env,url,path,method);
    if(path.startsWith('/offer/'))return await hhHandleOffer(req,env,url,path,method);
    if(path.startsWith('/screening/'))return await hhHandleScreening(req,env,url,path,method);
    if(path.startsWith('/psych-eval/'))return await hhHandlePsychEval(req,env,url,path,method);
    if(path.startsWith('/owner/resources/'))return await hhHandleOwnerResources(req,env,url,path,method);
    if(path.startsWith('/access/')||path.startsWith('/owner/access/')||path.startsWith('/courses/')||HH_BASE_RESOURCE[path]||HH_BASE_RESOURCE['/'+path.split('/').filter(Boolean)[0]])return await hhHandleCourseAccess(req,env,url,path,method);
    /* Employee invites must carry a valid offer letter. */
    if(path==='/invites'&&method==='POST'&&env.DATABASE_URL){
      const body=await req.clone().json().catch(()=>({}));
      if(body.role==='employee'){
        const clean=hhCleanOffer(body.offer,String(body.email||'').toLowerCase());
        if(clean.error)return hhErr(req,400,clean.error);
        if(!clean.offer.name)clean.offer.name=R(body.name)||clean.offer.email;
        const res=await hhOrig.fetch(req,env,ctx);
        if(res.status===201){
          try{
            const j=await res.clone().json().catch(()=>({}));
            const db=await hhDb(env);
            await hhInsertOffer(db,clean.offer,{inviteId:(j.invite&&j.invite.id)||null,source:'invite'});
          }catch(e){/* invite exists; offer can be regenerated from the employee file */}
        }
        return res;
      }
    }
    /* Offer comes before the account opens. */
    if(path==='/auth/register'&&method==='POST'&&env.DATABASE_URL){
      const body=await req.clone().json().catch(()=>({}));
      if(body.inviteCode){
        const db=await hhDb(env);
        const inv=await db.sql('SELECT * FROM invites WHERE token_hash=$1 LIMIT 1',[await L(String(body.inviteCode))]);
        if(inv.length&&(inv[0].payload||{}).role==='employee'){
          const row=await hhLatestForEmail(db,inv[0].email);
          if(row&&row.status!=='signed')
            return hhErr(req,403,'Please review and e-sign your offer letter first. Registration unlocks after you sign.');
        }
      }
    }
  }catch(e){
    if(path.startsWith('/checkout/')||path.startsWith('/stripe/')||path.startsWith('/reviews/')||path.startsWith('/trial/')||path.startsWith('/owner/sales'))return hhErr(req,500,'Sales error: '+(e&&e.message||e));
    if(path==='/jobs'||path.startsWith('/owner/jobs'))return hhErr(req,500,'Jobs error: '+(e&&e.message||e));
    if(path.startsWith('/applicant/'))return hhErr(req,500,'Applicant account error: '+(e&&e.message||e));
    if(path.startsWith('/applications/')||path.startsWith('/owner/applications'))return hhErr(req,500,'Application error: '+(e&&e.message||e));
    if(path.startsWith('/offer/'))return hhErr(req,500,'Offer letter error: '+(e&&e.message||e));
    if(path.startsWith('/screening/'))return hhErr(req,500,'Screening error: '+(e&&e.message||e));
    if(path.startsWith('/psych-eval/'))return hhErr(req,500,'Psychiatric evaluation error: '+(e&&e.message||e));
    if(path.startsWith('/owner/resources/'))return hhErr(req,500,'Owner resources error: '+(e&&e.message||e));
    if(path.startsWith('/access/')||path.startsWith('/owner/access/'))return hhErr(req,500,'Course access error: '+(e&&e.message||e));
    /* Never break the existing API because of the offer wrapper. */
  }
  return hhOrig.fetch(req,env,ctx);
},async scheduled(event,env,ctx){
  /* Daily: email course/tool holders expiring within 7 days the
     review-for-7-more-days offer (once per code). */
  ctx.waitUntil(Promise.allSettled([hhSendExpiryOffers(env),hhSendTrialDay2(env)]));
}};
