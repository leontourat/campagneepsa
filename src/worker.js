const categories = ['Actualités','Programme','Équipe','Événements','Mouvement'];
const json = (data,status=200) => Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const clean = (v,n) => typeof v==='string' ? v.trim().slice(0,n) : '';
async function authorized(request,env) {
  const token=request.headers.get('Authorization')?.replace(/^Bearer /,'') || '';
  if(!env.ADMIN_PASSWORD || !token) return false;
  const enc=new TextEncoder();
  const a=new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(token)));
  const b=new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(env.ADMIN_PASSWORD)));
  let diff=0; for(let i=0;i<a.length;i++) diff|=a[i]^b[i]; return diff===0;
}
export default { async fetch(request,env) {
  const url=new URL(request.url), p=url.pathname, method=request.method;
  if(!p.startsWith('/api/')) return env.ASSETS ? env.ASSETS.fetch(request) : new Response('Liaison ASSETS manquante : déployer avec Wrangler.',{status:503});
  try {
    if(p==='/api/posts' && method==='GET') {
      const r=await env.DB.prepare('SELECT * FROM posts ORDER BY id DESC LIMIT 200').all(); return json(r.results);
    }
    if(p==='/api/apply' && method==='POST') {
      const b=await request.json(); const name=clean(b.name,80),contact=clean(b.contact,120),message=clean(b.message,1500);
      if(!name||!contact||!message) return json({error:'Tous les champs sont obligatoires.'},400);
      await env.DB.prepare('INSERT INTO applications(name,contact,message) VALUES(?,?,?)').bind(name,contact,message).run(); return json({ok:true});
    }
    if(p.startsWith('/api/admin/')) {
      if(!await authorized(request,env)) return json({error:'Accès refusé.'},401);
      if(p==='/api/admin/login' && method==='POST') return json({ok:true});
      if(p==='/api/admin/posts' && method==='POST') {
        const b=await request.json(),category=clean(b.category,30),title=clean(b.title,120),content=clean(b.content,800000);
        if(!categories.includes(category)||!title||!content) return json({error:'Champs invalides.'},400);
        await env.DB.prepare('INSERT INTO posts(category,title,content) VALUES(?,?,?)').bind(category,title,content).run(); return json({ok:true});
      }
      if(p==='/api/admin/applications' && method==='GET') return json((await env.DB.prepare('SELECT * FROM applications ORDER BY id DESC LIMIT 200').all()).results);
      const m=p.match(/^\/api\/admin\/(posts|applications)\/(\d+)$/);
      if(m && m[1]==='posts' && method==='PATCH') {
        const b=await request.json(),category=clean(b.category,30),title=clean(b.title,120),content=clean(b.content,800000);
        if(!categories.includes(category)||!title||!content) return json({error:'Champs invalides.'},400);
        const result=await env.DB.prepare('UPDATE posts SET category=?, title=?, content=? WHERE id=?').bind(category,title,content,Number(m[2])).run();
        if(!result.meta.changes) return json({error:'Publication introuvable.'},404);
        return json({ok:true});
      }
      if(m && method==='DELETE') { await env.DB.prepare(`DELETE FROM ${m[1]} WHERE id=?`).bind(Number(m[2])).run(); return json({ok:true}); }
      if(m && m[1]==='applications' && method==='PATCH') {
        const b=await request.json(); if(!['Nouveau','Accepté','Refusé'].includes(b.status)) return json({error:'Statut invalide.'},400);
        await env.DB.prepare('UPDATE applications SET status=? WHERE id=?').bind(b.status,Number(m[2])).run(); return json({ok:true});
      }
    }
    return json({error:'Introuvable.'},404);
  } catch(e) { return json({error:'Erreur serveur. Vérifie la configuration D1.'},500); }
}};
