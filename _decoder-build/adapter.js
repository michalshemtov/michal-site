/* Standalone adapter: replaces the claude.ai runtime with calls to this site's own server (see HANDOFF.md, "API contract"). */
(()=>{
const API=(document.querySelector('meta[name=app-api]')?.content||'api').replace(/\/$/,'');
const req=async(url,opt={})=>{const r=await fetch(url,Object.assign({credentials:'same-origin'},opt));
  if(r.status===401){location.reload();throw {code:'not_granted'};}
  if(r.status===429)throw {code:'rate_limited'};
  return r;};
/* shrink phone photos before upload (max 1600px, JPEG) */
const toB64=blob=>new Promise((ok,no)=>{const img=new Image(),u=URL.createObjectURL(blob);
  img.onload=()=>{const k=Math.min(1,1600/Math.max(img.width,img.height)),c=document.createElement('canvas');
    c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);
    URL.revokeObjectURL(u);ok({media_type:'image/jpeg',data:c.toDataURL('image/jpeg',0.85).split(',')[1]});};
  img.onerror=()=>{URL.revokeObjectURL(u);no(new Error('image'));};img.src=u;});
const sample=async()=>{throw {code:'unsupported'};};
sample.limits=async()=>({images:true});
sample.json=async(prompt,o={})=>{
  const body={prompt};if(o.images&&o.images[0])body.image=await toB64(o.images[0]);
  const r=await req(API+'/decode',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:o.signal});
  if(!r.ok)throw {code:'error'};return r.json();};
const doc=(c,k)=>{const url=`${API}/store/${encodeURIComponent(c)}/${encodeURIComponent(k)}`;return {
  get:async()=>{const r=await req(url);if(r.status===404)return {exists:false,data:()=>undefined};if(!r.ok)throw new Error('store');const d=await r.json();return {exists:true,data:()=>d};},
  set:async v=>{const r=await req(url,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(v)});if(!r.ok)throw new Error('store');}};};
const db={collection:c=>({doc:k=>doc(c,k)})};
window.claude={use:async n=>n==='sample'?sample:n==='db'?db:null};
})();
