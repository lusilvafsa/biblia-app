import pathlib,json,hashlib,datetime,sys,re
ctrl=pathlib.Path(__file__).resolve().parent;root=ctrl.parent;downloads=pathlib.Path('/storage/emulated/0/Download/estudos-titulos-biblia');sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
oldpath=max(ctrl.glob('RETOMADA-*.json'),key=lambda p:int(p.stem.split('-')[-1]));old=json.loads(oldpath.read_text());number=int(oldpath.stem.split('-')[-1])+1
ps=[p for p in ctrl.glob('progresso-*.json') if re.fullmatch(r'progresso-[0-9]+',p.stem)];pp=max(ps,key=lambda p:int(p.stem.split('-')[-1]));progress=json.loads(pp.read_text());inv=json.loads((ctrl/'inventario-inicial.json').read_text());receipts=[]
for p in ctrl.glob('entrega-*-0001.json'):
 r=json.loads(p.read_text())
 if 'book' in r and 'studies' in r and r.get('hashesVerified'):receipts.append(r)
nextp=progress['next'];book=next((b for b in inv['books'] if nextp and b['name']==nextp['book']),None);row=next((b for b in progress['books'] if book and b['book']==book['name']),{'produced':0});slug=lambda s:__import__('unicodedata').normalize('NFD',s).encode('ascii','ignore').decode().lower().replace(' ','-')
chapters=[]
if book:
 for ch in range(1,book['chapters']+1):
  if (downloads/slug(book['name'])/(slug(book['name'])+'-capitulo-'+str(ch).zfill(2)+'.md')).exists():chapters.append(ch)
chaptermd=sum(len(list((downloads/slug(b['name'])).glob(slug(b['name'])+'-capitulo-*.md'))) for b in inv['books'] if (downloads/slug(b['name'])).exists())
hashes={name:sha(root.parent/name) for name in json.loads((ctrl/'RETOMADA-0003.json').read_text())['officialHashes']};initial=json.loads((ctrl/'RETOMADA-0003.json').read_text())['officialHashes'];delta=[{'file':n,'previous':initial[n],'current':h} for n,h in hashes.items() if h!=initial[n]]
state=dict(old);state.update({'timestampUTC':datetime.datetime.now(datetime.timezone.utc).isoformat(),'stage':sys.argv[1] if len(sys.argv)>1 else 'continuidade','collectionComplete':False,'completedProductionBooks':len(receipts),'deliveredFullBookStudies':sum(r['studies'] for r in receipts),'currentBook':book['name'] if book else None,'currentBookExpected':book['expected'] if book else 0,'currentBookProduced':row['produced'],'currentBookPending':book['expected']-row['produced'] if book else 0,'currentBookChapterMarkdownDelivered':chapters,'producedTotal':progress['produced'],'structurallyValidatedTotal':progress['validated'],'pendingToProduce':progress['pending'],'pendingEditorial':progress['produced'],'chapterMarkdownDelivered':chaptermd,'next':nextp,'progressSource':str(pp),'officialHashes':hashes,'officialChangesSinceResume0003':delta,'integrityThisStage':'Hashes centrais comparados; conferência do manifesto completo desta execução registrada separadamente ao final.','resumePolicy':'Continuar exatamente em next, sem repetir candidatos ou sobrescrever arquivos. Concluir e conferir todos os Markdown do livro antes de marcar entrega integral; seguir até Apocalipse.','editorialApproval':'pendente para todos os novos candidatos'})
state['restrictions']='Somente arquivos novos de produção e controle. Sem edição de originais, incorporação, Git, publicação, build ou APK.'
out=ctrl/('RETOMADA-'+str(number).zfill(4)+'.json')
with out.open('x') as f:json.dump(state,f,ensure_ascii=False,indent=2)
md='# Progresso da produção — etapa '+str(number)+'\n\nRegistro: `'+out.name+'`.\n\n- Livros integralmente entregues: '+str(len(receipts))+'.\n- Estudos produzidos e verificados estruturalmente: '+str(progress['produced'])+'.\n- Estudos ainda não produzidos: '+str(progress['pending'])+'.\n- Markdown de capítulos salvos: '+str(chaptermd)+'.\n- Aprovação editorial: pendente para todos os candidatos.\n\nPróximo título: '+(nextp['identificacao']+' — chave `'+nextp['key']+'`' if nextp else 'nenhum')+'.\n\nA conferência de arquivos e os hashes individuais estão nos índices e comprovantes de entrega. Os capítulos salvos do livro atual são: '+', '.join(map(str,chapters))+'. Registros anteriores e divergências documentadas foram preservados. Os hashes centrais '+('apresentam divergências registradas em '+out.name if delta else 'coincidem com a retomada 0003')+'.\n'
report=ctrl/('PROGRESSO-ETAPA-'+str(number).zfill(4)+'.md')
with report.open('x') as f:f.write(md)
with report.with_suffix('.sha256').open('x') as f:f.write(sha(report)+'  '+report.name+'\n')
print(json.dumps({'resume':str(out),'report':str(report),'produced':progress['produced'],'pending':progress['pending'],'next':nextp,'officialChanges':delta},ensure_ascii=False))
