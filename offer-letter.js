/* Healing Hands offer letter — one letter, rate per licensed state. Approved Dec 29, 2026. */
(function(){
'use strict';
var API='https://healing-hands-api.healinghandstogether.workers.dev';
var PHONE='(512) 693-7941', EMAIL='healinghandstogether@gmail.com';
var STATES=[['AL','Alabama'],['AK','Alaska'],['AZ','Arizona'],['AR','Arkansas'],['CA','California'],['CO','Colorado'],['CT','Connecticut'],['DC','District of Columbia'],['DE','Delaware'],['FL','Florida'],['GA','Georgia'],['HI','Hawaii'],['ID','Idaho'],['IL','Illinois'],['IN','Indiana'],['IA','Iowa'],['KS','Kansas'],['KY','Kentucky'],['LA','Louisiana'],['ME','Maine'],['MD','Maryland'],['MA','Massachusetts'],['MI','Michigan'],['MN','Minnesota'],['MS','Mississippi'],['MO','Missouri'],['MT','Montana'],['NE','Nebraska'],['NV','Nevada'],['NH','New Hampshire'],['NJ','New Jersey'],['NM','New Mexico'],['NY','New York'],['NC','North Carolina'],['ND','North Dakota'],['OH','Ohio'],['OK','Oklahoma'],['OR','Oregon'],['PA','Pennsylvania'],['RI','Rhode Island'],['SC','South Carolina'],['SD','South Dakota'],['TN','Tennessee'],['TX','Texas'],['UT','Utah'],['VT','Vermont'],['VA','Virginia'],['WA','Washington'],['WV','West Virginia'],['WI','Wisconsin'],['WY','Wyoming']];
var SNAME={};STATES.forEach(function(s){SNAME[s[0]]=s[1]});
/* Known bill rates (Dec 29, 2026). RN pay = bill - $20 in every state. LPN pay = bill - $15. CNA pay = bill - $10.
   RT bill = RN bill - $10, RT pay = bill - $15. PT and any other state: owner-entered, never invented. */
var RN_BILL={CO:70,MD:85,NY:100,NJ:100,CA:100,OR:100,DC:100,PA:71,IN:75};
var CNA_BILL={CO:40,MD:40,NY:50,NJ:50,CA:50,OR:50,DC:50,PA:34};
function autoRate(title,code){
  var t=(title||'').toLowerCase();
  if(/respiratory/.test(t)) return RN_BILL[code]!=null?RN_BILL[code]-10-15:null;
  if(/certified nursing|cna/.test(t)) return CNA_BILL[code]!=null?CNA_BILL[code]-10:null;
  if(/licensed practical|\blpn\b/.test(t)) return RN_BILL[code]!=null?RN_BILL[code]-15:null;
  if(/registered nurse|\brn\b|nurse/.test(t)) return RN_BILL[code]!=null?RN_BILL[code]-20:null;
  return null; /* Physical Therapist and all other titles: owner-entered */
}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function money(n){var v=Number(n);return isFinite(v)?'$'+v.toFixed(2):''}
function fmtDate(d){if(!d)return'';var x=new Date(String(d).length<=10?d+'T12:00:00':d);return isNaN(x)?String(d):x.toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'})}
function workerLabel(w){return w==='w2'?'W-2 employee':w==='1099'?'1099 independent contractor':w==='both'?'W-2 / 1099 (both, as assigned per engagement)':(w||'')}
function token(){try{return sessionStorage.getItem('hh_api_token')||''}catch(e){return''}}
function api(path,opts){
  opts=opts||{};var h={'Content-Type':'application/json'};var tk=token();if(tk&&!opts.noAuth)h.Authorization='Bearer '+tk;
  return fetch(API+path,{method:opts.method||'GET',headers:h,body:opts.body?JSON.stringify(opts.body):undefined}).then(function(r){
    return r.text().then(function(tx){var j={};try{j=tx?JSON.parse(tx):{}}catch(e){}
      if(!r.ok)throw new Error(j.error||('Request failed ('+r.status+')'));return j});
  });
}
/* ---------- letter ---------- */
function letterHTML(o,signed){
  var rows=(o.states||[]).map(function(s){return '<tr><td>'+esc(SNAME[s.state]||s.state)+'</td><td>'+esc(s.state)+'</td><td style="text-align:right;font-weight:700">'+money(s.rate)+' / hour</td></tr>'}).join('');
  var sig=signed&&signed.signedName
    ? '<div style="font-family:Georgia,serif;font-style:italic;font-size:26px;color:#073b5c">'+esc(signed.signedName)+'</div><div style="border-top:2px solid #00a99d;padding-top:6px;max-width:340px"><b>'+esc(signed.signedName)+'</b> &middot; electronically signed '+esc(fmtDate(signed.signedDate||signed.signedAt))+'</div>'
    : '<div style="height:38px"></div><div style="border-top:2px solid #00a99d;padding-top:6px;max-width:340px">Employee signature &amp; printed name</div><p style="margin-top:22px">Date: ______________________</p>';
  return '<div style="font-family:Georgia,\'Times New Roman\',serif;color:#0b2a3a;max-width:760px;margin:0 auto;background:#fff;padding:34px 38px;line-height:1.55">'
  +'<div style="height:10px;border-radius:99px;background:linear-gradient(90deg,#00a99d,#12b76a 55%,#1479e6)"></div>'
  +'<div style="text-align:center;padding:18px 0 6px"><div style="font-size:30px;font-weight:700">Healing <span style="color:#00a99d">Hands</span> <span style="color:#1479e6">Healthcare</span></div>'
  +'<div style="font-family:Arial,sans-serif;font-size:14px;color:#52707e">'+PHONE+' &middot; '+EMAIL+'</div></div>'
  +'<h2 style="text-align:center;color:#073b5c;margin:16px 0 4px">Offer of Employment</h2>'
  +'<p style="text-align:right;font-family:Arial,sans-serif;font-size:14px">'+esc(fmtDate((signed&&signed.signedDate)||o.issuedDate||new Date().toISOString().slice(0,10)))+'</p>'
  +'<p>Dear '+esc(o.name||'Candidate')+',</p>'
  +'<p>Healing Hands Healthcare is pleased to offer you the position of <b>'+esc(o.title||'')+'</b>, with a hire date of <b>'+esc(fmtDate(o.hireDate))+'</b>. Your worker classification for this offer is <b>'+esc(workerLabel(o.workerType))+'</b>.</p>'
  +'<p>Your hourly rate depends on the state in which you are licensed and assigned. This one offer letter lists the rate you will receive for <b>each state in which you hold a license</b>:</p>'
  +'<table style="width:100%;border-collapse:collapse;font-family:Arial,sans-serif;font-size:15px;margin:14px 0"><thead><tr style="background:linear-gradient(90deg,#00a99d,#1479e6);color:#fff"><th style="text-align:left;padding:10px 12px">State</th><th style="text-align:left;padding:10px 12px">License state</th><th style="text-align:right;padding:10px 12px">Hourly rate</th></tr></thead><tbody>'+rows+'</tbody></table>'
  +'<p style="font-family:Arial,sans-serif;font-size:13px;color:#52707e">You will be paid the rate above for assignments in that license state. Rates for any additional state will be confirmed in writing before you accept an assignment there.</p>'
  +'<h3 style="color:#073b5c">Terms of this offer</h3><ul style="padding-left:20px">'
  +'<li><b>At-will / per diem:</b> Employment is at-will and assignments are offered on a per diem basis. Either you or Healing Hands Healthcare may end the relationship at any time, with or without cause or notice. This letter is not a guarantee of hours or of any particular assignment.</li>'
  +'<li><b>Background check &amp; drug screen:</b> This offer is contingent on satisfactory completion of a background check and drug screening, as required for healthcare staffing.</li>'
  +'<li><b>Credentials:</b> You must hold and maintain an active, unrestricted license or certification for each state listed above, and provide current credentials, immunization/health records, and any facility-required documentation before your first assignment. Tell us at once if a license lapses or is restricted.</li>'
  +'<li><b>Training:</b> You agree to complete required orientation, e-learning, and annual/competency training before and during assignments.</li>'
  +'<li><b>Confidentiality:</b> You must protect patient and facility confidentiality at all times. Never share, photograph, copy, or remove patient information, and never post patient or facility information on social media or personal devices.</li>'
  +'<li><b>Worker classification:</b> You are engaged as shown above ('+esc(workerLabel(o.workerType))+'). Tax withholding and benefits, if any, follow that classification and applicable law.</li></ul>'
  +'<p>To accept this offer, please sign below. Your signed copy will be kept in your employee file. Account access is set up after this letter is signed.</p>'
  +'<p>Welcome to Healing Hands Healthcare — we are glad to have you on the team.</p>'
  +'<p style="margin-top:26px">Sincerely,<br><b>Healing Hands Healthcare</b><br><span style="font-family:Arial,sans-serif;font-size:14px;color:#52707e">'+PHONE+' &middot; '+EMAIL+'</span></p>'
  +'<h3 style="color:#073b5c;margin-top:34px">Acceptance</h3>'
  +'<p>I accept this offer on the terms above, including the hourly rate listed for each of my license states.</p>'+sig
  +'<div style="height:10px;border-radius:99px;background:linear-gradient(90deg,#1479e6,#12b76a 55%,#00a99d);margin-top:34px"></div></div>';
}
function printLetter(o,signed){
  var w=window.open('','_blank');if(!w){alert('Please allow pop-ups to view / print the offer letter.');return}
  w.document.write('<!doctype html><html><head><meta charset="utf-8"><title>Healing Hands Healthcare — Offer Letter — '+esc(o.name||'')+'</title><style>body{margin:0;background:#eef7f5;font-family:Arial,sans-serif}.bar{position:sticky;top:0;background:#073b5c;color:#fff;padding:12px 18px;display:flex;gap:12px;align-items:center}.bar button{background:linear-gradient(90deg,#00a99d,#1479e6);color:#fff;border:0;border-radius:99px;padding:11px 22px;font-weight:800;cursor:pointer}@media print{.bar{display:none}body{background:#fff}}</style></head><body><div class="bar"><b>Offer letter</b><button onclick="window.print()">Print / Save as PDF</button></div>'+letterHTML(o,signed)+'</body></html>');
  w.document.close();
}
function viewLetter(o,signed){
  var m=document.createElement('div');m.className='overlay';m.style.zIndex='10001';
  m.innerHTML='<div class="dlg" style="width:min(860px,96vw)"><div class="row" style="justify-content:space-between;margin:0 0 10px"><h3 style="margin:0">Offer letter</h3><span><button type="button" class="btn small primary" data-p>Print / PDF</button> <button type="button" class="btn small ghost" data-x>Close</button></span></div><div style="border:1px solid #d7ecec;border-radius:16px;overflow:auto;max-height:72vh">'+letterHTML(o,signed)+'</div></div>';
  document.body.appendChild(m);
  m.querySelector('[data-x]').onclick=function(){m.remove()};
  m.querySelector('[data-p]').onclick=function(){printLetter(o,signed)};
}
/* ---------- licensed-states picker ---------- */
function pickerHTML(){
  var boxes=STATES.map(function(s){return '<label style="display:flex;gap:6px;align-items:center;font-weight:600;font-size:13.5px;margin:0;padding:6px 8px;border:1px solid #d7ecec;border-radius:10px;background:#fbfffe;cursor:pointer"><input type="checkbox" data-state="'+s[0]+'" style="width:auto;margin:0"> '+s[0]+' <span style="color:#52707e;font-weight:500">'+s[1]+'</span></label>'}).join('');
  return '<div data-offer-picker style="border:2px solid #00a99d;border-radius:16px;padding:16px;margin:16px 0;background:linear-gradient(180deg,#f2fffb,#ffffff)">'
  +'<h4 style="margin:0 0 4px;font-size:17px">Offer letter — licensed states &amp; hourly rates</h4>'
  +'<p class="hint" style="margin:0 0 10px">Select <b>every state this employee holds a license in</b>. One offer letter will list the hourly rate for each selected state. Known rates fill in automatically and can be edited before sending. For any other state (and for Physical Therapist), enter the rate — it is required.</p>'
  +'<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:7px;max-height:190px;overflow:auto;padding:2px">'+boxes+'</div>'
  +'<div data-rate-rows style="margin-top:12px"></div>'
  +'<p class="msg" data-offer-msg style="display:none"></p></div>';
}
function wirePicker(root,getTitle){
  var rows=root.querySelector('[data-rate-rows]');
  function refresh(){
    var title=getTitle?getTitle():'';
    root.querySelectorAll('input[data-state]').forEach(function(cb){
      var code=cb.getAttribute('data-state');var row=rows.querySelector('[data-row="'+code+'"]');
      if(cb.checked&&!row){
        var auto=autoRate(title,code);
        var d=document.createElement('div');d.setAttribute('data-row',code);
        d.style.cssText='display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:8px 0';
        d.innerHTML='<label style="margin:0;min-width:210px">'+esc(SNAME[code])+' ('+code+') hourly rate <span class="req">*</span></label>'
          +'<span style="display:flex;align-items:center;gap:4px">$<input type="number" min="1" step="0.01" inputmode="decimal" data-rate="'+code+'" value="'+(auto!=null?auto:'')+'" placeholder="Enter rate" style="width:130px;padding:10px">/ hour</span>'
          +'<span class="hint" data-auto-note>'+(auto!=null?'Auto-filled — editable before sending.':'No known rate for this state/title — enter the rate.')+'</span>';
        rows.appendChild(d);
        d.querySelector('input').addEventListener('input',function(e){e.target.dataset.edited='1'});
      }else if(!cb.checked&&row){row.remove()}
      else if(cb.checked&&row){
        var inp=row.querySelector('input');var a2=autoRate(title,code);
        if(!inp.dataset.edited){inp.value=a2!=null?a2:'';var n=row.querySelector('[data-auto-note]');if(n)n.textContent=a2!=null?'Auto-filled — editable before sending.':'No known rate for this state/title — enter the rate.'}
      }
    });
  }
  root.addEventListener('change',function(e){if(e.target.matches&&e.target.matches('input[data-state]'))refresh()});
  refresh();
  return {
    refresh:refresh,
    get:function(){
      var out=[];rows.querySelectorAll('input[data-rate]').forEach(function(inp){
        out.push({state:inp.getAttribute('data-rate'),rate:inp.value===''?null:Number(inp.value)});});
      out.sort(function(a,b){return a.state<b.state?-1:1});return out;
    },
    set:function(states){(states||[]).forEach(function(s){var cb=root.querySelector('input[data-state="'+s.state+'"]');if(cb)cb.checked=true});refresh();
      (states||[]).forEach(function(s){var inp=rows.querySelector('input[data-rate="'+s.state+'"]');if(inp&&s.rate!=null){inp.value=s.rate;inp.dataset.edited='1'}});}
  };
}
function validateOffer(o){
  if(!o)return 'Offer letter details are missing.';
  if(!o.hireDate)return 'Enter the hire date for the offer letter.';
  if(['w2','1099','both'].indexOf(o.workerType)<0)return 'Choose the worker type (W-2, 1099, or Both) for the offer letter.';
  if(!o.states||!o.states.length)return 'Select at least one licensed state for the offer letter.';
  for(var i=0;i<o.states.length;i++){var s=o.states[i];
    if(!(Number(s.rate)>0))return 'Enter the hourly rate for '+(SNAME[s.state]||s.state)+' ('+s.state+'). A rate is required for every licensed state.';}
  return '';
}
/* ---------- invite forms (owner + manager) ---------- */
function fieldByLabel(form,words){
  var els=form.querySelectorAll('input,select,textarea');
  for(var i=0;i<els.length;i++){var el=els[i];var lab='';
    var l=el.closest('label');if(l)lab=l.textContent;
    var prev=el.previousElementSibling;if(prev)lab+=' '+prev.textContent;
    lab+=' '+(el.id||'')+' '+(el.name||'')+' '+(el.placeholder||'');
    lab=lab.toLowerCase();
    for(var j=0;j<words.length;j++)if(lab.indexOf(words[j])>=0)return el;
  }return null;
}
function ensureTitleOptions(sel){
  if(!sel||sel.tagName!=='SELECT')return;
  ['Respiratory Therapist','Physical Therapist'].forEach(function(t){
    var has=false;Array.prototype.forEach.call(sel.options,function(o){if(o.textContent.trim()===t)has=true});
    if(!has){var o=document.createElement('option');o.textContent=t;o.value=t;sel.appendChild(o)}
  });
}
var draft=null;
function enhanceInviteForm(form){
  if(!form||form.dataset.offerEnhanced)return;form.dataset.offerEnhanced='1';
  var titleSel=fieldByLabel(form,['job title','title']);ensureTitleOptions(titleSel);
  var workerSel=fieldByLabel(form,['worker type','workertype','worker']);
  var roleSel=fieldByLabel(form,['role']);
  var dateInp=form.querySelector('input[type="date"]');
  var wrap=document.createElement('div');wrap.innerHTML=pickerHTML();
  var pickerEl=wrap.firstChild;
  var extra=document.createElement('div');
  if(!workerSel){
    extra.innerHTML+='<label>Worker type <span class="req">*</span><select data-offer-worker><option value="w2">W-2</option><option value="1099">1099</option><option value="both">Both (W-2 / 1099)</option></select></label>';
  }
  if(!dateInp){
    extra.innerHTML+='<label>Hire date <span class="req">*</span><input type="date" data-offer-hire></label>';
  }
  var previewBtn=document.createElement('button');
  previewBtn.type='button';previewBtn.className='btn small ghost';previewBtn.textContent='Preview offer letter';
  previewBtn.style.margin='4px 0 12px';
  var submitBtn=form.querySelector('button[type="submit"],input[type="submit"],button.primary,button');
  if(submitBtn&&submitBtn.parentNode===form){form.insertBefore(extra,submitBtn);form.insertBefore(pickerEl,submitBtn);form.insertBefore(previewBtn,submitBtn)}
  else{form.appendChild(extra);form.appendChild(pickerEl);form.appendChild(previewBtn)}
  var picker=wirePicker(pickerEl,function(){return titleSel?titleSel.value:''});
  if(titleSel)titleSel.addEventListener('change',picker.refresh);
  function collect(){
    var nameEl=fieldByLabel(form,['full name','name']);
    var emailEl=form.querySelector('input[type="email"]')||fieldByLabel(form,['email']);
    var hire=(form.querySelector('[data-offer-hire]')||dateInp||{}).value||'';
    var worker=(form.querySelector('[data-offer-worker]')||workerSel||{}).value||'w2';
    return {name:nameEl?nameEl.value.trim():'',email:emailEl?emailEl.value.trim().toLowerCase():'',
      title:titleSel?titleSel.value:'',workerType:String(worker).toLowerCase(),hireDate:hire,states:picker.get()};
  }
  function isEmployee(){return !roleSel||String(roleSel.value).toLowerCase()==='employee'}
  function sync(){pickerEl.style.display=isEmployee()?'':'none';previewBtn.style.display=isEmployee()?'':'none';
    if(isEmployee())draft=collect();}
  form.addEventListener('input',sync);form.addEventListener('change',sync);sync();
  previewBtn.addEventListener('click',function(){
    var o=collect();var err=validateOffer(o);
    if(err){alert(err);return}viewLetter(o,null);
  });
  form.addEventListener('submit',function(e){
    if(!isEmployee())return;
    var o=collect();var err=validateOffer(o);
    if(err){e.preventDefault();e.stopImmediatePropagation();
      var m=pickerEl.querySelector('[data-offer-msg]');m.style.display='';m.className='msg err';m.textContent=err;
      pickerEl.scrollIntoView({behavior:'smooth',block:'center'});alert(err);return}
    draft=o;
  },true);
}
/* Attach the offer to the existing invite + email calls without changing their flow. */
var origFetch=window.fetch.bind(window);
window.fetch=function(input,init){
  try{
    var url=typeof input==='string'?input:(input&&input.url)||'';
    if(init&&init.body&&typeof init.body==='string'&&draft){
      if(/\/invites(\?|$)/.test(url)&&String(init.method||'').toUpperCase()==='POST'){
        var b=JSON.parse(init.body);
        if(b.role==='employee'){b.offer=draft;b.hireDate=draft.hireDate;b.workerType=draft.workerType;init=Object.assign({},init,{body:JSON.stringify(b)})}
      }else if(/\/owner\/send-invite/.test(url)){
        var b2=JSON.parse(init.body);
        if(b2.body&&b2.body.indexOf('offer letter')<0){
          var lines=draft.states.map(function(s){return '  - '+(SNAME[s.state]||s.state)+' ('+s.state+'): '+money(s.rate)+' per hour'}).join('\n');
          b2.body+='\n\nSTEP 1 — SIGN YOUR OFFER LETTER (before your account opens):\nOpen your invite link above, review your Healing Hands Healthcare offer letter, and e-sign it. Your one offer letter lists your hourly rate for each state you hold a license in:\n'+lines+'\nJob title: '+draft.title+' | Hire date: '+fmtDate(draft.hireDate)+' | Worker type: '+workerLabel(draft.workerType)+'\nAfter you sign, registration unlocks and you can create your account. Your signed copy is kept in your employee file.';
          init=Object.assign({},init,{body:JSON.stringify(b2)});
        }
      }
    }
  }catch(e){}
  return origFetch(input,init);
};
/* ---------- candidate e-sign gate ---------- */
var pendingOffer=null,pendingInviteCode='',pendingToken='';
function signModal(offer,onSigned){
  var m=document.createElement('div');m.className='overlay';m.style.zIndex='10002';
  m.innerHTML='<div class="dlg" style="width:min(880px,96vw)">'
  +'<h3 style="margin:0 0 6px">Step 1: Review &amp; sign your offer letter</h3>'
  +'<p class="hint" style="margin:0 0 12px">Please read your offer letter below. It lists your hourly rate for <b>each state you hold a license in</b>. You must e-sign it before your account can be created. Your signed copy goes in your employee file.</p>'
  +'<div style="border:1px solid #d7ecec;border-radius:16px;overflow:auto;max-height:52vh">'+letterHTML(offer,null)+'</div>'
  +'<label style="margin-top:16px">Type your full legal name to sign <span class="req">*</span><input type="text" data-sign-name autocomplete="name" placeholder="Your full legal name"></label>'
  +'<label class="check" style="margin-top:10px"><input type="checkbox" data-sign-agree> I have read this offer letter, I accept the position and the hourly rate listed for each of my license states, and I agree that typing my name is my electronic signature.</label>'
  +'<label>Date <span class="req">*</span><input type="date" data-sign-date value="'+new Date().toISOString().slice(0,10)+'"></label>'
  +'<p class="msg err" data-sign-msg style="display:none"></p>'
  +'<label style="margin-top:10px">Rejecting? Reason (optional)<input type="text" data-reject-reason placeholder="Optional — only if you are rejecting"></label>'
  +'<div class="row"><button type="button" class="btn" data-sign-btn style="background:linear-gradient(90deg,#00897b,#12b76a);color:#fff">Accept &amp; sign</button>'
  +'<button type="button" class="btn" data-reject-btn style="background:linear-gradient(90deg,#d97706,#ef4444);color:#fff">Reject offer</button>'
  +'<button type="button" class="btn ghost" data-sign-print>Print / PDF</button></div></div>';
  document.body.appendChild(m);
  m.querySelector('[data-sign-print]').onclick=function(){printLetter(offer,null)};
  m.querySelector('[data-sign-btn]').onclick=function(){
    var name=m.querySelector('[data-sign-name]').value.trim();
    var agree=m.querySelector('[data-sign-agree]').checked;
    var date=m.querySelector('[data-sign-date]').value;
    var msg=m.querySelector('[data-sign-msg]');
    function fail(t){msg.style.display='';msg.textContent=t}
    if(name.length<2)return fail('Type your full legal name to sign.');
    if(!agree)return fail('Please tick the box to accept the offer.');
    if(!date)return fail('Enter the date.');
    var btn=m.querySelector('[data-sign-btn]');btn.disabled=true;btn.textContent='Accepting & signing…';
    var payload={signedName:name,agreed:true,signedDate:date};
    if(pendingToken)payload.offerToken=pendingToken;else if(pendingInviteCode)payload.inviteCode=pendingInviteCode;
    api('/offer/sign',{method:'POST',noAuth:!(pendingToken||pendingInviteCode)?false:true,body:payload}).then(function(r){
      m.remove();pendingOffer=null;
      alert('Thank you — your signed offer letter is on file. '+(pendingToken?'You can now log in as usual.':'Registration is unlocked: please create your account below.'));
      if(onSigned)onSigned(r);
    }).catch(function(e){btn.disabled=false;btn.textContent='Accept & sign';fail(e.message)});
  };
  m.querySelector('[data-reject-btn]').onclick=function(){
    if(!confirm('Reject this offer letter?'))return;
    var btn=m.querySelector('[data-reject-btn]');btn.disabled=true;btn.textContent='Rejecting…';
    var payload={reason:m.querySelector('[data-reject-reason]').value.trim()};
    if(pendingToken)payload.offerToken=pendingToken;else if(pendingInviteCode)payload.inviteCode=pendingInviteCode;
    api('/offer/reject',{method:'POST',noAuth:!(pendingToken||pendingInviteCode)?false:true,body:payload}).then(function(r){
      m.remove();pendingOffer=null;gateRegistration();
      alert('Your rejection was recorded and Healing Hands Healthcare was notified.'+(r.employeeEmailSent?' A confirmation was emailed to you.':''));
      if(onSigned)onSigned(r);
    }).catch(function(e){btn.disabled=false;btn.textContent='Reject offer';var msg=m.querySelector('[data-sign-msg]');msg.style.display='';msg.textContent=e.message});
  };
  return m;
}
function gateRegistration(){
  document.querySelectorAll('button').forEach(function(b){
    if(/create account/i.test(b.textContent)){b.disabled=!!pendingOffer;
      b.textContent=pendingOffer?'Sign your offer letter first':'Create account';}
  });
}
function checkInviteOffer(code,showModal){
  if(!code)return Promise.resolve(null);
  pendingInviteCode=code;
  return api('/offer/invite?code='+encodeURIComponent(code),{noAuth:true}).then(function(r){
    if(r&&r.offer&&r.offer.status!=='signed'&&r.offer.status!=='rejected'){
      pendingOffer=r.offer;gateRegistration();
      if(showModal)signModal(r.offer,function(){gateRegistration()});
    }else{pendingOffer=null;gateRegistration()}
    return r;
  }).catch(function(){return null});
}
function initCandidate(){
  var q=new URLSearchParams(location.search);
  var offerTok=q.get('offer');var invite=q.get('invite');
  if(offerTok){pendingToken=offerTok;
    api('/offer/token?token='+encodeURIComponent(offerTok),{noAuth:true}).then(function(r){
      if(r&&r.offer&&r.offer.status!=='signed'&&r.offer.status!=='rejected')signModal(r.offer.offer||r.offer,null);
      else if(r&&r.offer)alert('Your offer letter is already signed and on file. Thank you!');
    }).catch(function(e){alert('Offer letter link: '+e.message)});
  }
  if(invite)checkInviteOffer(invite,true);
  /* Manual invite-code entry: check when the code field changes, and block submit until signed. */
  document.addEventListener('change',function(e){
    var el=e.target;
    if(el&&el.tagName==='INPUT'&&/HH-/i.test(el.placeholder||'')&&el.value.trim().length>=6)
      checkInviteOffer(el.value.trim(),true);
  });
  document.addEventListener('submit',function(e){
    if(pendingOffer){e.preventDefault();e.stopImmediatePropagation();
      alert('Please review and e-sign your offer letter first. Registration unlocks after you sign.');
      signModal(pendingOffer,function(){gateRegistration()});}
  },true);
}
/* ---------- owner full file + employee profile ---------- */
function offerSummaryHTML(rec){
  var o=rec.offer||rec;
  var rows=(o.states||[]).map(function(s){return '<div class="kv"><b>'+esc(SNAME[s.state]||s.state)+' ('+esc(s.state)+')</b>'+money(s.rate)+' / hour</div>'}).join('');
  var head=rec.status==='signed'
    ? '<p><span class="pill ok" style="background:linear-gradient(90deg,#00897b,#12b76a);color:#fff">Accepted — signed</span> <b>'+esc(rec.signedName||o.name||'')+'</b> signed on <b>'+esc(fmtDate(rec.signedDate||rec.signedAt))+'</b></p>'
    : rec.status==='rejected'
    ? '<p><span class="pill warn" style="background:linear-gradient(90deg,#ef4444,#b91c1c);color:#fff">Rejected</span> Rejected'+(rec.rejectedAt?' '+esc(fmtDate(rec.rejectedAt)):'')+(rec.rejectReason?' — reason: '+esc(rec.rejectReason):'')+'</p>'
    : '<p><span class="pill warn" style="background:linear-gradient(90deg,#d97706,#f59e0b);color:#fff">Offer pending signature</span> Offer sent'+(rec.createdAt?' '+esc(fmtDate(rec.createdAt)):'')+' — not signed yet.</p>';
  return head+'<div class="kv"><b>Job title</b>'+esc(o.title||'')+'</div>'
    +'<div class="kv"><b>Hire date</b>'+esc(fmtDate(o.hireDate))+'</div>'
    +'<div class="kv"><b>Worker type</b>'+esc(workerLabel(o.workerType))+'</div>'+rows;
}
function generateFormHTML(emp){
  return '<details style="margin-top:14px" '+(emp.open?'open':'')+'><summary style="cursor:pointer;font-weight:800;color:#073b5c">Generate / send offer letter</summary>'
  +'<label>Job title <span class="req">*</span><select data-gen-title>'
  +['Registered Nurse','Licensed Practical Nurse (LPN)','Certified Nursing Assistant (CNA)','Respiratory Therapist','Physical Therapist'].map(function(t){return '<option'+(t===emp.title?' selected':'')+'>'+t+'</option>'}).join('')
  +'</select></label>'
  +'<label>Worker type <span class="req">*</span><select data-gen-worker>'
  +'<option value="w2"'+(emp.workerType==='w2'?' selected':'')+'>W-2</option><option value="1099"'+(emp.workerType==='1099'?' selected':'')+'>1099</option><option value="both"'+(emp.workerType==='both'?' selected':'')+'>Both (W-2 / 1099)</option></select></label>'
  +'<label>Hire date <span class="req">*</span><input type="date" data-gen-hire value="'+esc(emp.hireDate||'')+'"></label>'
  +pickerHTML()
  +'<div class="row"><button type="button" class="btn small ghost" data-gen-preview>Preview offer letter</button>'
  +'<button type="button" class="btn small primary" data-gen-send>Generate &amp; send offer letter</button></div>'
  +'<p class="msg" data-gen-msg style="display:none"></p></details>';
}
function wireGenerate(box,emp,reload){
  var det=box.querySelector('details');if(!det)return;
  var titleSel=det.querySelector('[data-gen-title]');
  var picker=wirePicker(det.querySelector('[data-offer-picker]'),function(){return titleSel.value});
  titleSel.addEventListener('change',picker.refresh);
  function collect(){return {name:emp.name,email:emp.email,title:titleSel.value,
    workerType:det.querySelector('[data-gen-worker]').value,
    hireDate:det.querySelector('[data-gen-hire]').value,states:picker.get()}}
  det.querySelector('[data-gen-preview]').onclick=function(){
    var o=collect();var err=validateOffer(o);if(err){alert(err);return}viewLetter(o,null)};
  det.querySelector('[data-gen-send]').onclick=function(){
    var o=collect();var err=validateOffer(o);
    var msg=det.querySelector('[data-gen-msg]');msg.style.display='';
    if(err){msg.className='msg err';msg.textContent=err;alert(err);return}
    var btn=det.querySelector('[data-gen-send]');btn.disabled=true;btn.textContent='Sending…';
    api('/offer/generate',{method:'POST',body:o}).then(function(r){
      msg.className='msg ok';
      msg.innerHTML='Offer letter generated for '+esc(emp.name)+'. '+(r.emailSent?'Emailed to '+esc(emp.email)+' with a sign link.':'Email could not be sent automatically — share this sign link: ')
        +'<br><a href="'+esc(r.signUrl)+'" target="_blank" rel="noopener">'+esc(r.signUrl)+'</a>'
        +'<br>Once signed, the signed copy will appear here in the employee file.';
      btn.disabled=false;btn.textContent='Generate & send offer letter';
      if(reload)setTimeout(reload,1200);
    }).catch(function(e){msg.className='msg err';msg.textContent=e.message;btn.disabled=false;btn.textContent='Generate & send offer letter'});
  };
}
function enhanceFullFile(root){
  if(root.dataset.offerEnhanced)return;root.dataset.offerEnhanced='1';
  var text=root.textContent||'';
  var emailM=text.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/);
  var email=emailM?emailM[0].toLowerCase():'';
  var h3=root.querySelector('h3');var name=h3?h3.textContent.replace(/full employee file/i,'').replace(/^[\s—-]+/,'').trim():'';
  var isDerrick=/derrick/i.test(name);
  var emp={name:name||'Employee',email:email,
    title:isDerrick?'Registered Nurse':(/respiratory/i.test(text)?'Respiratory Therapist':/physical therapist/i.test(text)?'Physical Therapist':/certified nursing|\bCNA\b/.test(text)?'Certified Nursing Assistant (CNA)':/licensed practical|\bLPN\b/.test(text)?'Licensed Practical Nurse (LPN)':'Registered Nurse'),
    hireDate:isDerrick?'2025-01-20':'',workerType:'w2',open:true};
  var heads=root.querySelectorAll('h4');var anchor=null;
  heads.forEach(function(h){if(/offer letter/i.test(h.textContent))anchor=h});
  var box=document.createElement('div');box.setAttribute('data-offer-box','1');
  box.innerHTML='<p class="hint">Loading offer letter…</p>';
  if(anchor){anchor.parentNode.insertBefore(box,anchor.nextSibling);
    var sib=box.nextSibling;
    while(sib&&!(sib.tagName&&/^H[34]$/.test(sib.tagName))){var nx=sib.nextSibling;
      if(/not on file yet/i.test(sib.textContent||''))sib.remove();sib=nx;}}
  else{var h=document.createElement('h4');h.textContent='Offer letter';root.appendChild(h);root.appendChild(box)}
  function load(){
    if(!email){box.innerHTML='<p>Not on file yet.</p>'+generateFormHTML(emp);wireGenerate(box,emp,load);return}
    api('/offer/employee?email='+encodeURIComponent(email)).then(function(r){
      if(r&&r.offer){
        box.innerHTML=offerSummaryHTML(r.offer)
          +'<div class="row"><button type="button" class="btn small primary" data-view-offer>View offer letter</button>'
          +'<button type="button" class="btn small ghost" data-print-offer>Print / PDF</button></div>'
          +generateFormHTML(Object.assign({},emp,{open:false}));
        box.querySelector('[data-view-offer]').onclick=function(){viewLetter(r.offer.offer,r.offer)};
        box.querySelector('[data-print-offer]').onclick=function(){printLetter(r.offer.offer,r.offer)};
      }else{
        box.innerHTML='<p><b>Not on file yet.</b> Generate this employee\'s offer letter below — select every state they hold a license in, check the hourly rate for each state, then send it for e-signature. The signed copy will show here.</p>'
          +generateFormHTML(emp);
      }
      wireGenerate(box,emp,load);
    }).catch(function(e){
      box.innerHTML='<p>Not on file yet.</p><p class="hint">'+esc(e.message)+'</p>'+generateFormHTML(emp);
      wireGenerate(box,emp,load);
    });
  }
  load();
}
function enhanceProfile(){
  if(document.querySelector('[data-offer-profile]'))return;
  var heads=document.querySelectorAll('h2,h3');var anchor=null;
  heads.forEach(function(h){if(/personal details/i.test(h.textContent))anchor=h});
  if(!anchor||!token())return;
  var card=document.createElement('div');card.className='item';card.setAttribute('data-offer-profile','1');
  card.innerHTML='<h3>Offer Letter on file</h3><p class="hint">Loading your offer letter…</p>';
  var host=anchor.closest('.card')||anchor.parentNode;
  host.parentNode.insertBefore(card,host.nextSibling);
  api('/offer/mine').then(function(r){
    if(r&&r.offer){
      card.innerHTML='<h3>Offer Letter on file</h3>'+offerSummaryHTML(r.offer)
        +'<div class="row"><button type="button" class="btn small primary" data-my-view>View offer letter</button>'
        +'<button type="button" class="btn small ghost" data-my-print>Print / PDF</button>'
        +(r.offer.status!=='signed'&&r.offer.status!=='rejected'?'<button type="button" class="btn small" data-my-decide style="background:linear-gradient(90deg,#00897b,#12b76a);color:#fff">Accept / Reject</button>':'')
        +'</div>';
      var dec=card.querySelector('[data-my-decide]');
      if(dec)dec.onclick=function(){pendingToken='';pendingInviteCode='';signModal(r.offer.offer,function(){card.remove();enhanceProfile()})};
      card.querySelector('[data-my-view]').onclick=function(){viewLetter(r.offer.offer,r.offer)};
      card.querySelector('[data-my-print]').onclick=function(){printLetter(r.offer.offer,r.offer)};
    }else card.innerHTML='<h3>Offer Letter on file</h3><p>Not on file yet. If the owner sends you an offer letter to sign, the signed copy will appear here.</p>';
  }).catch(function(){card.innerHTML='<h3>Offer Letter on file</h3><p>Not on file yet.</p>'});
}
function scan(){
  ['invitePop','inlineInviteEmployee'].forEach(function(id){
    var f=document.getElementById(id);if(f)enhanceInviteForm(f);});
  document.querySelectorAll('.full-employee-file').forEach(enhanceFullFile);
  enhanceProfile();
}
var style=document.createElement('style');
style.textContent='[data-offer-picker] label{margin-top:0}';
document.head.appendChild(style);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){scan();initCandidate()});
else{scan();initCandidate()}
new MutationObserver(function(){scan()}).observe(document.documentElement,{childList:true,subtree:true});
window.HHOffer={letterHTML:letterHTML,autoRate:autoRate,validateOffer:validateOffer};
})();
