import sys, json, pathlib, hashlib, datetime
root=pathlib.Path(__file__).resolve().parent.parent
slug=sys.argv[1]
assert slug and all(c in 'abcdefghijklmnopqrstuvwxyz0123456789-' for c in slug)
idx=json.loads((root/slug/'indice-producao.v1.json').read_text())
assert idx['errors']==0 and idx['produced']==idx['expected']==idx['validated']
files=dict(idx['files']); files['hashes-markdown.sha256']=idx['hashListSHA256']
src=root/slug/'markdown'; dest=pathlib.Path('/storage/emulated/0/Download/estudos-titulos-biblia')/slug
for name,h in files.items():
 assert pathlib.Path(name).name==name,name
 if (dest/name).exists():
  assert (dest/name).is_file() and hashlib.sha256((dest/name).read_bytes()).hexdigest()==h,('Arquivo preexistente divergente; interrompido sem sobrescrita',name)
 assert hashlib.sha256((src/name).read_bytes()).hexdigest()==h,name
dest.mkdir(parents=True,exist_ok=True)
for name,h in files.items():
 if not (dest/name).exists():
  with (dest/name).open('xb') as f:f.write((src/name).read_bytes())
 assert hashlib.sha256((dest/name).read_bytes()).hexdigest()==h,name
report={'book':idx['book'],'studies':idx['produced'],'chapters':idx['chapters'],'markdownFiles':len(idx['files']),'hashFile':1,'destination':str(dest),'hashesVerified':True,'editorialPending':idx['pendingEditorial'],'errors':idx['errors'],'warnings':idx['warnings']}
with (root/'controle'/('entrega-'+slug+'-0001.json')).open('x') as f:json.dump(report,f,ensure_ascii=False,indent=2)
raw_reports=[json.loads(p.read_text()) for p in sorted((root/'controle').glob('entrega-*-0001.json'))]
reports=[r for r in raw_reports if 'book' in r and 'studies' in r and r.get('hashesVerified') is True]
inv=json.loads((root/'controle/inventario-inicial.json').read_text())
complete={r['book'] for r in reports};nxt=next((b for b in inv['books'] if b['name'] not in complete),None)
progress={'completedBooks':reports,'deliveredStudies':sum(r['studies'] for r in reports),'deliveredChapterMarkdown':sum(r['chapters'] for r in reports),'nextBook':nxt['name'] if nxt else None,'scopeBooks':65,'scopeStudies':2016,'editorialApproval':'pendente para todos os novos estudos','technicalRoot':str(root),'downloadsRoot':str(dest.parent)}
stamp=datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%dT%H%M%S%fZ')
with (root/'controle'/('progresso-entregas-'+stamp+'.json')).open('x') as f:json.dump(progress,f,ensure_ascii=False,indent=2)
print(json.dumps(report,ensure_ascii=False))
