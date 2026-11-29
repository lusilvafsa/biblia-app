import pathlib,json,hashlib,datetime
root=pathlib.Path(__file__).resolve().parent.parent;downloads=pathlib.Path('/storage/emulated/0/Download/estudos-titulos-biblia');sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest();indices=[];keys=set();files=set()
for p in sorted(root.glob('*/indice-parcial-*.json')):
 i=json.loads(p.read_text());src=pathlib.Path(i['source']);dest=downloads/i['slug']
 assert i['errors']==0 and i['warnings']==0
 for n,h in i['files'].items():
  assert sha(src/n)==h and sha(dest/n)==h
  files.add(str(dest/n))
 assert sha(src/i['manifestName'])==i['manifestSHA256']==sha(dest/i['manifestName'])
 for e in i['entries']:
  candidate=pathlib.Path(e['candidate']);assert sha(candidate)==e['candidateSHA256'];v=json.loads((candidate.parent/'validacao.v1.json').read_text());assert sha(pathlib.Path(v['temporaryDirectory'])/candidate.name)==e['candidateSHA256'];keys.add(e['p']['key'])
 indices.append({'book':i['book'],'first':i['first'],'last':i['last'],'studies':i['exported'],'hashesVerified':True})
notes=[]
for p in sorted(root.glob('*/observacoes*.md')):
 dest=downloads/p.parent.name/p.name;assert sha(p)==sha(dest);notes.append({'source':str(p),'destination':str(dest),'sha256':sha(p)})
result={'partialIndices':indices,'uniqueStudiesInPartialExports':len(keys),'uniqueMarkdownInPartialExports':len(files),'notesVerified':notes,'noteCount':len(notes),'failures':[],'notice':'Índices parciais de Salmos se sobrepõem ao índice final; não somar novamente. Isaías permanece em produção.'}
stamp=datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%dT%H%M%S%fZ');out=root/'controle'/('auditoria-parciais-'+stamp+'.json')
with out.open('x') as f:json.dump(result,f,ensure_ascii=False,indent=2)
print(json.dumps({'report':str(out),'partialIndices':len(indices),'uniqueStudies':len(keys),'notes':len(notes),'failures':[]},ensure_ascii=False))
