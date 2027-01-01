const $ = s => document.querySelector(s);
function el(tag, text, cls) { const e=document.createElement(tag); if(text!==undefined)e.textContent=text; if(cls)e.className=cls; return e; }
async function api(path, options={}) { const r=await fetch(path,{...options,headers:{'Content-Type':'application/json',...options.headers}}); const d=await r.json(); if(!r.ok)throw Error(d.error||'Erreur'); return d; }
const menu=$('#menu'); if(menu) menu.onclick=()=>{const open=$('#nav').classList.toggle('open');menu.setAttribute('aria-expanded',String(open));};
const root=$('[data-category]');
if(root) (async()=>{try{const posts=await api('/api/posts'); const items=posts.filter(p=>p.category===root.dataset.category);root.replaceChildren();if(!items.length)root.append(el('p','Aucune publication pour le moment.','empty'));for(const p of items){const c=el('article',undefined,'card');c.append(el('h3',p.title),el('p',p.content));root.append(c);}}catch(e){root.replaceChildren(el('p','Impossible de charger les publications.','empty'));}})();
const apply=$('#apply');if(apply)apply.onsubmit=async e=>{e.preventDefault();try{await api('/api/apply',{method:'POST',body:JSON.stringify(Object.fromEntries(new FormData(apply)))});apply.reset();$('#apply-status').textContent='Demande envoyée.';}catch(err){$('#apply-status').textContent=err.message;}};
