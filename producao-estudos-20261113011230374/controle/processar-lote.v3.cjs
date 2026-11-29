'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{spawnSync}=require('node:child_process'),{createHash}=require('node:crypto');
const c=require('../../scripts/title-studies/core.cjs');
const root=path.resolve(__dirname,'..'),inventory=JSON.parse(fs.readFileSync(path.join(__dirname,'inventario-inicial.json'),'utf8')),data=c.bible('acf');
const slug=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const write=(file,body)=>fs.writeFileSync(file,body,{flag:'wx'});
const rows=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
for(const row of rows)for(const [ref] of row[5])c.reference(data,ref);
for(const [key,explicacao,contexto,aplicacao,conceitos,refs]of rows){
 const b=+key.split('-')[0],book=inventory.books.find(x=>x.bookIndex===b),p=book.passages.find(x=>x.key===key);assert.ok(p,key);
 const bookRoot=path.join(root,slug(book.name));fs.mkdirSync(path.join(bookRoot,'estudos'),{recursive:true});
 const dir=path.join(bookRoot,'estudos',key+'__'+slug(p.title));fs.mkdirSync(dir);
 const tmp=path.join(inventory.temporaryDirectory,key);fs.mkdirSync(tmp);
 const s={identificacao:p.identificacao,explicacao,contexto,aplicacao,conceitos,referencias:refs.map(([ref,explicacao])=>({ref,explicacao}))};
 const input=path.join(tmp,'estudo.v1.json'),output=path.join(tmp,'titleStudies.v1.candidate.mjs');c.writeTemporary(input,JSON.stringify(s,null,2)+'\n');
 const gen=spawnSync(process.execPath,[path.join(c.ROOT,'scripts/gerar-estudo-titulo.cjs'),'--livro',book.name,'--capitulo',String(p.chapter),'--versiculo',String(p.start),'--versao','acf','--conteudo',input,'--saida',output],{encoding:'utf8'});
 c.writeTemporary(path.join(tmp,'geracao.v1.log'),gen.stdout+gen.stderr);assert.equal(gen.status,0,gen.stderr);
 const candidate=c.readModule(output);assert.deepStrictEqual(candidate[key],s);assert.equal(Object.keys(candidate).length,Object.keys(inventory.official).length+1);for(const[k,v]of Object.entries(inventory.official))assert.deepStrictEqual(candidate[k],v);
 const val=spawnSync(process.execPath,[path.join(c.ROOT,'scripts/validar-estudos-titulo.cjs'),'--arquivo',output,'--versao','acf'],{encoding:'utf8'});c.writeTemporary(path.join(tmp,'validacao.v1.log'),val.stdout+val.stderr);assert.equal(val.status,0,val.stderr);
 const result=c.validate(candidate,data);assert.deepStrictEqual(result.errors,[]);
 c.writeTemporary(path.join(tmp,'passagem.acf.json'),JSON.stringify(p,null,2)+'\n');
 const refTexts=s.referencias.map(r=>{const m=/^(.+?) (\d+)(?::(\d+)(?:[–—-](\d+))?)?$/.exec(r.ref);const verses=data.book(c.bookIndex(data,m[1])).chapters[+m[2]-1];return{ref:r.ref,version:'acf',verses:verses.slice(m[3]?+m[3]-1:0,m[4]?+m[4]:m[3]?+m[3]:verses.length)};});
 c.writeTemporary(path.join(tmp,'referencias.acf.json'),JSON.stringify(refTexts,null,2)+'\n');
 c.writeTemporary(path.join(tmp,'validacao.v1.json'),JSON.stringify({key,identificacao:s.identificacao,version:'acf',exitCode:val.status,errors:result.errors,warnings:result.warnings,candidateHash:createHash('sha256').update(fs.readFileSync(output)).digest('hex'),protectedRecordsIdentical:true,editorialStatus:'pendente',temporaryDirectory:tmp},null,2)+'\n');
 for(const name of fs.readdirSync(tmp))write(path.join(dir,name),fs.readFileSync(path.join(tmp,name)));
 console.log(key+' VALIDADO avisos='+result.warnings.length);
}
const completed=[];let total=0;for(const b of inventory.books){const dir=path.join(root,slug(b.name),'estudos');const count=fs.existsSync(dir)?fs.readdirSync(dir).filter(n=>fs.existsSync(path.join(dir,n,'validacao.v1.json'))).length:0;if(count){total+=count;completed.push({book:b.name,produced:count,expected:b.expected});}}
const hasStudy=(b,p)=>{const dir=path.join(root,slug(b.name),'estudos');return fs.existsSync(dir)&&fs.readdirSync(dir).some(d=>d.startsWith(p.key+'__')&&fs.existsSync(path.join(dir,d,'validacao.v1.json')));};
const next=inventory.books.flatMap(b=>b.passages.map(p=>({b,p}))).find(({b,p})=>!hasStudy(b,p));
write(path.join(__dirname,'progresso-'+String(total).padStart(4,'0')+'.json'),JSON.stringify({books:completed,produced:total,validated:total,pending:2016-total,next:next?{book:next.b.name,key:next.p.key,identificacao:next.p.identificacao}:null,downloadsRoot:'/storage/emulated/0/Download/estudos-titulos-biblia',note:'Livro só concluído após entrega e conferência dos Markdown em Downloads'},null,2)+'\n');
