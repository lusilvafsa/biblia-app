import pathlib,json,hashlib,datetime,zipfile
root=pathlib.Path(__file__).resolve().parent.parent;project=root.parent;ctrl=root/'controle';downloads=pathlib.Path('/storage/emulated/0/Download/estudos-titulos-biblia');sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest();stamp=datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%dT%H%M%S%fZ');failures=[]
base=json.loads((ctrl/'integridade-inicial.json').read_text());authorized='4f00aaee3ca036a62afcd29a62c9b68a4637496190b735e4bb53fd556dfa1271';changes=[]
for name,h in base.items():
 p=project/name
 if not p.is_file():failures.append({'missing':name});continue
 observed=sha(p)
 if observed!=h:
  item={'path':name,'initial':h,'observed':observed,'authorized':name=='www/data/verseCommentaryExtra.js' and observed==authorized};changes.append(item)
  item['trackedConcurrent']=name=='www/data/verseCommentaryExtra.js'
  if item['trackedConcurrent'] and not item['authorized']:item['classification']='Divergência concorrente registrada; preservada sem restauração. Aprovação explicitamente confirmada até Atos 5:34; eventos posteriores não classificados como autorizados por esta auditoria.'
  if not item['authorized'] and not item['trackedConcurrent']:failures.append(item)
books=[];candidate_count=0;markdown_count=0
for idxpath in sorted(root.glob('*/indice-producao.v1.json')):
 idx=json.loads(idxpath.read_text());slug=idxpath.parent.name;count=0
 assert idx['expected']==idx['produced']==idx['validated'] and idx['errors']==0
 for e in idx['entries']:
  p=pathlib.Path(e['candidate']);h=e['candidateSHA256'];assert sha(p)==h;tmp=json.loads((p.parent/'validacao.v1.json').read_text())['temporaryDirectory'];assert sha(pathlib.Path(tmp)/p.name)==h;count+=1
 for name,h in idx['files'].items():
  assert sha(idxpath.parent/'markdown'/name)==h;assert sha(downloads/slug/name)==h;markdown_count+=1
 manifest=downloads/slug/'hashes-markdown.sha256'
 if slug=='levitico':
  assert manifest.read_bytes()==b'';assert sha(downloads/slug/'hashes-markdown.verificado-20261113-1223.sha256')==idx['hashListSHA256']
 else:assert sha(manifest)==idx['hashListSHA256']
 candidate_count+=count;books.append({'book':idx['book'],'bookIndex':idx['bookIndex'],'studies':count,'chapters':idx['chapters'],'markdownFiles':len(idx['files']),'errors':idx['errors'],'warnings':idx['warnings'],'hashesVerified':True})
gidx=json.loads(pathlib.Path('/data/data/com.termux/files/usr/tmp/title-studies-EMYaOa/indice-producao.json').read_text())
for e in gidx['entries']:assert sha(pathlib.Path(e['candidate']))==e['candidateSHA256']
zpath=downloads.parent/'estudos-genesis.zip';genesis_md=0
with zipfile.ZipFile(zpath) as z:
 assert z.testzip() is None
 for n in z.namelist():
  if n.endswith('.md'):
   p=downloads/'genesis'/pathlib.Path(n).name;assert hashlib.sha256(z.read(n)).hexdigest()==sha(p);genesis_md+=1
notes=json.loads((ctrl/'entrega-observacoes-1-cronicas-0001.json').read_text());assert sha(pathlib.Path(notes['path']))==notes['sha256']
inv=json.loads((ctrl/'inventario-inicial.json').read_text());done={b['bookIndex'] for b in books};nxt=next((b for b in inv['books'] if b['bookIndex'] not in done),None)
r={'books':sorted(books,key=lambda b:b['bookIndex']),'producedFinalized':candidate_count,'validatedFinalized':candidate_count,'chapterMarkdown':sum(b['chapters'] for b in books),'bookReports':len(books),'markdownVerified':markdown_count,'additionalSourceNotes':notes,'pendingToProduce':2016-candidate_count,'pendingEditorial':candidate_count,'nextBook':None if nxt is None else {'book':nxt['name'],'key':nxt['passages'][0]['key'],'expected':nxt['expected']},'preexistingFilesChecked':len(base),'concurrentChanges':changes,'failures':failures,'genesisReference':{'candidatesVerified':len(gidx['entries']),'markdownVerified':genesis_md,'archiveSHA256':sha(zpath)},'officialTitleStudiesSHA256':sha(project/'www/data/titleStudies.js'),'officialVerseCommentarySHA256':sha(project/'www/data/verseCommentaryExtra.js'),'leviticus':'Manifesto original vazio preservado e adicional verificado; divergência documentada e autorizada.','sourcePending':['1 Crônicas 3:12: sequência local Amazias–Jotão sem Azarias; observação adicional entregue.','Salmos 119:127: texto local truncado; conferência externa ACF registrada, dado oficial preservado.','Eclesiastes 12:5: grafia local pranteadore preservada.'],'policy':'Somente arquivos novos de produção; sem incorporações, Git, publicação, build ou APK.'}
p=ctrl/('auditoria-retomada-'+stamp+'.json')
with p.open('x') as f:json.dump(r,f,ensure_ascii=False,indent=2)
print(json.dumps({'path':str(p),'books':len(books),'studies':candidate_count,'markdown':markdown_count,'failures':failures,'next':r['nextBook']},ensure_ascii=False));assert not failures
