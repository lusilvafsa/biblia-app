import sys,json,pathlib,hashlib
root=pathlib.Path(__file__).resolve().parent.parent
slug,span=sys.argv[1:3]
assert all(c in 'abcdefghijklmnopqrstuvwxyz0123456789-' for c in slug)
assert len(span)==7 and span[3]=='-' and span.replace('-','').isdigit()
idx=json.loads((root/slug/('indice-parcial-'+span+'.json')).read_text());assert idx['errors']==0
src=pathlib.Path(idx['source']);dest=pathlib.Path('/storage/emulated/0/Download/estudos-titulos-biblia')/slug
files=dict(idx['files']);files[idx['manifestName']]=idx['manifestSHA256']
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
for n,h in files.items():
 assert pathlib.Path(n).name==n and sha(src/n)==h
 assert not (dest/n).exists(),n
dest.mkdir(parents=True,exist_ok=True)
for n,h in files.items():
 with (dest/n).open('xb') as f:f.write((src/n).read_bytes())
 assert sha(dest/n)==h
r={'book':idx['book'],'range':span,'studies':idx['exported'],'markdownFiles':len(idx['files']),'files':files,'destination':str(dest),'hashesVerified':True,'bookComplete':False}
with (root/'controle'/('comprovante-parcial-'+slug+'-'+span+'.json')).open('x') as f:json.dump(r,f,ensure_ascii=False,indent=2)
print(json.dumps(r,ensure_ascii=False))
