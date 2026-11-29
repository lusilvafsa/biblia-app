# Relatório consolidado — Grupos 02 a 10 da auditoria editorial de Atos

Conferência: 17/11/2026, 14:43:44 (America/Sao_Paulo).

## 1. Objetivo e metodologia

Auditoria independente dos controles, candidatos originais, sucessores e registros oficiais dos Grupos 02–10. Foram lidos o inventário canônico v114, o controle v115, os manifestos e registros encontrados, a correção separada da sucessão de Atos 13:42, os módulos citados e www/data/verseCommentaryExtra.js. Os hashes declarados foram recalculados; os módulos foram verificados como ES Modules por sintaxe, importação e presença da chave/ref indicada. O conteúdo oficial efetivo foi comparado campo a campo (ref, explicacao, contexto, aplicacao e conceitos) com a versão editorial escolhida. As contagens são por referência/chave única, não por módulo ou versão histórica.

Os sufixos reais dos manifestos não coincidem sempre com o número lógico do grupo: Grupo 02 usa o manifesto 001; Grupo 03 usa 002 e 003; Grupo 04 usa 004 mais CORRECAO-ATOS-13-42-SUCESSAO-004.json; os Grupos 05–10 usam os sufixos 005–010. Não foi inferida a versão canônica pelo maior sufixo: os encadeamentos e as decisões dos controles foram seguidos.

## 2. Resumo executivo

- O v114 enumera 43 referências Classe C únicas; os controles dos Grupos 02–10 cobrem 43/43, sem decisão ausente ou chave extra.
- Resultado editorial documental: 35 sucessores aprovados e 8 originais aprovados para manutenção. Todas as 43 decisões permanecem separadas da incorporação oficial.
- As 43 chaves têm um registro efetivo no arquivo oficial e uma declaração textual cada. A presença do registro não foi usada como prova de aprovação ou incorporação.
- Os controles dos Grupos 02–10 não registram incorporação de sucessor. Comparação integral: 1 registro(s) oficial(is) têm os cinco campos idênticos ao estado editorial selecionado; 42 não têm correspondência integral. Coincidência de conteúdo e evento documentado de incorporação são categorias diferentes.
- As 36 referências Classe D do v115 continuam pendentes de decisão humana; não foram reavaliadas nem tratadas como erros.
- SHA-256 atual do arquivo oficial: cf75ad647448e6011f452c5e2714ed69bfb7b546a692ab9cf799fabc71905942; coincide com o último hash conhecido cf75ad647448e6011f452c5e2714ed69bfb7b546a692ab9cf799fabc71905942.
- O hash oficial registrado no v115 (cfcec52a2e2a8fce98c9b5b43615e1150eb03fc16873a54dc09872e800033b2b) é histórico e difere do atual; os controles posteriores registram cf75… como estado do arquivo oficial.
- Antes desta execução, git status --short mostrou 98 linhas, incluindo 16 modificações rastreadas. Entre os caminhos já modificados estavam verseCommentaryExtra.js, titleStudies.js e reader.js; isso é estado preexistente e não foi atribuído à auditoria.

## 3. Tabela por grupo

| Grupo lógico | Controles efetivamente reconciliados | Ref. C únicas | Sucessores aprovados | Originais mantidos aprovados | Resultado |
|---:|---|---:|---:|---:|---|
| 2 | manifesto 001 | 4 | 4 | 0 | Conferido |
| 3 | manifestos 002–003 | 5 | 5 | 0 | Conferido |
| 4 | manifesto 004 + correção sucessora 13:42 | 5 | 5 | 0 | Conferido |
| 5 | manifesto 005 | 5 | 5 | 0 | Conferido |
| 6 | manifesto 006 | 5 | 5 | 0 | Conferido |
| 7 | manifesto 007 | 5 | 5 | 0 | Conferido |
| 8 | manifesto 008 | 5 | 3 | 2 | Conferido |
| 9 | manifesto 009 | 5 | 1 | 4 | Conferido |
| 10 | manifesto 010 | 4 | 2 | 2 | Conferido |

Total sem dupla contagem: 43 referências; 35 sucessores; 8 originais mantidos.

## 4. Situação individual das 43 referências

“Registro oficial” indica a chave presente e a contagem literal de declarações. “Payload idêntico” compara os cinco campos do registro oficial efetivo com a versão editorial selecionada; isto não é prova de um evento de incorporação. A última coluna informa que os controles não documentam incorporação oficial do sucessor.

| Grupo | Referência | Chave | Original canônico v114 | SHA-256 original | Versão editorial selecionada | SHA-256 selecionado | Decisão | Registro oficial | Payload idêntico | Sucessor incorporado nos controles |
|---:|---|---|---|---|---|---|---|---|---|---|
| 7 | Atos 2:3 | 43-1-2 | atos2/lote-001.mjs | e5199888dbb8bb48489ec9ee19945609ccbae0f77b3df037be403a9e15ce1eca | atos2/lote-001-v2.mjs | 19b5815e1de1251142932c3936425cf6e9826f78bd20d30f30c06b46edd65414 | Sucessor aprovado | sim (1) | não | não registrado |
| 7 | Atos 4:10 | 43-3-9 | atos4/lote-001.mjs | 96c7e56c8d843f97ea2aca41f4daaf9eabb11251a526cf363490424e4628a7bd | atos4/lote-001-v2.mjs | 14644c2593d9a25bd06fb6249c38595445a455f9d070cff4f51b8a2468877ed3 | Sucessor aprovado | sim (1) | não | não registrado |
| 7 | Atos 5:1 | 43-4-0 | atos5/lote-001.mjs | 510726fa8c72eed43657912d643da0962a9b6bff4979b82890780cb3a2d958d5 | atos5/lote-001-v2.mjs | aaed9c666aa2e39b14e73ed6db598c6610134160030ff367e401ba0783dd37a9 | Sucessor aprovado | sim (1) | não | não registrado |
| 7 | Atos 5:13 | 43-4-12 | atos5/lote-002.mjs | 0a320fd4ecc609d82ab84859306d68113bcd36eb45d37c0e31e8c70517b2b1fd | atos5/lote-002-v2.mjs | ed514f9664a2ea1d9c39571797c75eb0d21516e07200edb65ddcfe9fa4019a90 | Sucessor aprovado | sim (1) | não | não registrado |
| 7 | Atos 5:28 | 43-4-27 | atos5/lote-004.mjs | 451c68a30a70d99ce0be4e5f919d89b39c32368b1a2af7d5c4ecf0cbe3671ad4 | atos5/lote-004-v3.mjs | 54b52f686bdf4b48aa287195cef9acca414a5fc9e099a5b5fe0b4e3dac656d09 | Sucessor aprovado | sim (1) | não | não registrado |
| 2 | Atos 5:33 | 43-4-32 | atos5/lote-004.mjs | 451c68a30a70d99ce0be4e5f919d89b39c32368b1a2af7d5c4ecf0cbe3671ad4 | atos5/lote-004-v2.mjs | 97f9ae249d636bebdff0cf7a452f3d14126d5ba734296a3cc7c8ee1ffc654fd8 | Sucessor aprovado | sim (1) | não | não registrado |
| 2 | Atos 5:34 | 43-4-33 | atos5/lote-004.mjs | 451c68a30a70d99ce0be4e5f919d89b39c32368b1a2af7d5c4ecf0cbe3671ad4 | atos5/lote-004-v2.mjs | 97f9ae249d636bebdff0cf7a452f3d14126d5ba734296a3cc7c8ee1ffc654fd8 | Sucessor aprovado | sim (1) | não | não registrado |
| 2 | Atos 5:40 | 43-4-39 | atos5/lote-005.mjs | b2ea11b0d396b40dc61fb2e6c8d3dc695f1efa193b6583d229a9cba1b08873eb | atos5/lote-005-v2.mjs | f22582fdd218689b0c411bccea508f5b4bf72ae5fb05908e2a33f28a9c231522 | Sucessor aprovado | sim (1) | não | não registrado |
| 2 | Atos 7:53 | 43-6-52 | atos7/lote-006.mjs | c0d13090c03dff8fda45bf9c6c5ed81c03bd1987ca6b12831efb6dac2a113966 | atos7/lote-006-v2.mjs | a8e8512ac35bf5898fc2cb63a34ef81416aedc77e0b509e37f12ee73adb2f6c9 | Sucessor aprovado | sim (1) | não | não registrado |
| 10 | Atos 9:23 | 43-8-22 | atos9/lote-003.mjs | 5b26b92c2bdcf25b8fe79ea1fe42d999578bb35174f46a982972fd10e42a8648 | atos9/lote-003.mjs | 5b26b92c2bdcf25b8fe79ea1fe42d999578bb35174f46a982972fd10e42a8648 | Original mantido aprovado | sim (1) | não | não registrado |
| 3 | Atos 9:24 | 43-8-23 | atos9/lote-003.mjs | 5b26b92c2bdcf25b8fe79ea1fe42d999578bb35174f46a982972fd10e42a8648 | atos9/lote-003-v2.mjs | 6121c8cf35d0824705ffe1f707a8015afb4297a583fc409ab692b8d57a9c3e44 | Sucessor aprovado | sim (1) | não | não registrado |
| 3 | Atos 9:25 | 43-8-24 | atos9/lote-003.mjs | 5b26b92c2bdcf25b8fe79ea1fe42d999578bb35174f46a982972fd10e42a8648 | atos9/lote-003-v2.mjs | 6121c8cf35d0824705ffe1f707a8015afb4297a583fc409ab692b8d57a9c3e44 | Sucessor aprovado | sim (1) | não | não registrado |
| 3 | Atos 9:35 | 43-8-34 | atos9/auditoria-complementar-9-32-43-v1.mjs | cb2a71bf0ec10aaadd0b18aec7a24ca91bdfd9519b52e25a0572b78458a819ea | atos9/auditoria-complementar-9-32-43-v3.mjs | d058f1897c1ed00481be622bba54c03e36e36ce0eeec6e6ae86448e9004379cf | Sucessor aprovado | sim (1) | não | não registrado |
| 3 | Atos 12:10 | 43-11-9 | atos12/lote-002.mjs | 80d265f80a19f89a599bb9f36a03356c07e25e15115467169081aadab8183a8d | atos12/lote-002-v2.mjs | 804e635ad013ccd4b8fd0551887bcc6360cea2975022023098f537da2f1a0b6b | Sucessor aprovado | sim (1) | não | não registrado |
| 10 | Atos 12:11 | 43-11-10 | atos12/lote-002.mjs | 80d265f80a19f89a599bb9f36a03356c07e25e15115467169081aadab8183a8d | atos12/lote-002.mjs | 80d265f80a19f89a599bb9f36a03356c07e25e15115467169081aadab8183a8d | Original mantido aprovado | sim (1) | não | não registrado |
| 3 | Atos 12:20 | 43-11-19 | atos12/lote-003.mjs | e4c016219818729e99af63dd6f20059bb3aaca615b228acddcbbacdafe1d2916 | atos12/lote-003-v2.mjs | 85ecb3ff6bff2e3e232f9c86c17325ac69cdeceb6c8768751486319a4fbb24bf | Sucessor aprovado | sim (1) | não | não registrado |
| 4 | Atos 12:23 | 43-11-22 | atos12/lote-003.mjs | e4c016219818729e99af63dd6f20059bb3aaca615b228acddcbbacdafe1d2916 | atos12/lote-003-v3.mjs | 586141276b2e65af705501ca07771d60935938f6bde2cdfa877f6deb4cd7f850 | Sucessor aprovado | sim (1) | não | não registrado |
| 4 | Atos 13:8 | 43-12-7 | atos13/lote-002.mjs | f2db09087427987d590556793949c919324fed5879300a65c94044b1e5b52abd | atos13/lote-002-v2.mjs | 12be198414deed62b4b8c47e5866123ff308d449c5f37584c1f62284404b3f54 | Sucessor aprovado | sim (1) | não | não registrado |
| 10 | Atos 13:10 | 43-12-9 | atos13/lote-002.mjs | f2db09087427987d590556793949c919324fed5879300a65c94044b1e5b52abd | grupo-010/atos13-10-v1.mjs | d93a54d0a085f10c498aad503571da4da4f6a500105bdc3cb873542c9c650d54 | Sucessor aprovado | sim (1) | sim | não registrado |
| 4 | Atos 13:42 | 43-12-41 | atos13/lote-005.mjs | 66d604d3679775bddc79f941ab6838c781bb0eb7843e5b14f2532151d0fad71b | atos13/lote-005-v3.mjs | 00d0ccccb9c8431b1c5574e9c3956f4a959776203ec167785b4d1b78f3659f1d | Sucessor aprovado | sim (1) | não | não registrado |
| 4 | Atos 15:10 | 43-14-9 | atos15/lote-003.mjs | ca5470c66fc51b062b49a84d60a98589b5d01b3c52c4bbfb83a9a7e19348b7be | atos15/lote-003-v2.mjs | db3fb0bae556de15ec65d9bdae8d07b8a2ee631b2c6fae1bd84fa48deef09fd8 | Sucessor aprovado | sim (1) | não | não registrado |
| 4 | Atos 15:12 | 43-14-11 | atos15/lote-003.mjs | ca5470c66fc51b062b49a84d60a98589b5d01b3c52c4bbfb83a9a7e19348b7be | atos15/lote-003-v2.mjs | db3fb0bae556de15ec65d9bdae8d07b8a2ee631b2c6fae1bd84fa48deef09fd8 | Sucessor aprovado | sim (1) | não | não registrado |
| 5 | Atos 15:24 | 43-14-23 | atos15/lote-005.mjs | 518a49b488d6a803fe41dbfa1c1075616b585c55f1e4530b1700a9b6f70b998f | atos15/lote-005-v2.mjs | de10e19a675bca04029a65ec2b02384f68b077b39cb5ecbd4d2dc531c500de12 | Sucessor aprovado | sim (1) | não | não registrado |
| 5 | Atos 16:25 | 43-15-24 | atos16/lote-003.mjs | efdee5c1a4e8bf91deec336adc7ac3e0b41bb4643915159de2a49696ec2961d2 | atos16/lote-003-v2.mjs | 86717f00ba1351ebb5fe8c0a4cecf73d9dfa75037c63a4fb77a8a0a95cdbcbfe | Sucessor aprovado | sim (1) | não | não registrado |
| 5 | Atos 16:31 | 43-15-30 | atos16/lote-003.mjs | efdee5c1a4e8bf91deec336adc7ac3e0b41bb4643915159de2a49696ec2961d2 | atos16/lote-003-v2.mjs | 86717f00ba1351ebb5fe8c0a4cecf73d9dfa75037c63a4fb77a8a0a95cdbcbfe | Sucessor aprovado | sim (1) | não | não registrado |
| 5 | Atos 16:37 | 43-15-36 | atos16/lote-004.mjs | c8ca973d23738ea052aa0e77adaaeb082955167293fe834daf4ac37616eba7d5 | atos16/lote-004-v2.mjs | bfbfa81bbd7c957c1c9e3b77a669c70d16fc86176b8c00362a6ce459e4caaec2 | Sucessor aprovado | sim (1) | não | não registrado |
| 5 | Atos 16:39 | 43-15-38 | atos16/lote-004.mjs | c8ca973d23738ea052aa0e77adaaeb082955167293fe834daf4ac37616eba7d5 | atos16/lote-004-v2.mjs | bfbfa81bbd7c957c1c9e3b77a669c70d16fc86176b8c00362a6ce459e4caaec2 | Sucessor aprovado | sim (1) | não | não registrado |
| 6 | Atos 18:7 | 43-17-6 | atos18/lote-001-v2.mjs | 50746050b3a6510fd18230d7b64054ce4d4328cd7963b61b495e07191daa47a9 | atos18/lote-001-v3.mjs | b367fa160778d00eff02bee76a23b6f7dca4f267087f79ed77360efa547636ed | Sucessor aprovado | sim (1) | não | não registrado |
| 6 | Atos 18:17 | 43-17-16 | atos18/lote-002.mjs | 94a51366ddd81dad070c1744bfc2e40f36a253ce0035f5dace8cb1aad3df92f3 | atos18/lote-002-v2.mjs | 4c61020648a6e4fd8fd7c996de6013f908a312cad9c4ab9a7173c7019f88f820 | Sucessor aprovado | sim (1) | não | não registrado |
| 6 | Atos 19:30 | 43-18-29 | atos19/lote-003.mjs | bc51674174384048332fe22b9fc013bacd1868b70d0170229f1a01981354acab | atos19/lote-003-v2.mjs | a6de93d2ef966c787ef7dcf0274398980b1479c097f20338bbd0dbbdd3217c7b | Sucessor aprovado | sim (1) | não | não registrado |
| 6 | Atos 19:36 | 43-18-35 | atos19/lote-004.mjs | 3d358d2450205511061da6369a137f7ac0c1e2595e9e6e619eecc871754ecf82 | atos19/lote-004-v2.mjs | b5bb9e385b3a9e4510093010d5058bec9bb33cdf82179002b8173e58a1bcc1bd | Sucessor aprovado | sim (1) | não | não registrado |
| 6 | Atos 19:37 | 43-18-36 | atos19/lote-004.mjs | 3d358d2450205511061da6369a137f7ac0c1e2595e9e6e619eecc871754ecf82 | atos19/lote-004-v2.mjs | b5bb9e385b3a9e4510093010d5058bec9bb33cdf82179002b8173e58a1bcc1bd | Sucessor aprovado | sim (1) | não | não registrado |
| 8 | Atos 19:38 | 43-18-37 | atos19/lote-004.mjs | 3d358d2450205511061da6369a137f7ac0c1e2595e9e6e619eecc871754ecf82 | atos19/lote-004.mjs | 3d358d2450205511061da6369a137f7ac0c1e2595e9e6e619eecc871754ecf82 | Original mantido aprovado | sim (1) | não | não registrado |
| 8 | Atos 19:39 | 43-18-38 | atos19/lote-004.mjs | 3d358d2450205511061da6369a137f7ac0c1e2595e9e6e619eecc871754ecf82 | atos19/lote-004-v3.mjs | 57652cb0bff7bae889dd7ba2bd621c7f6814642e1bb7f354f14b709c45c40d14 | Sucessor aprovado | sim (1) | não | não registrado |
| 8 | Atos 19:40 | 43-18-39 | atos19/lote-004.mjs | 3d358d2450205511061da6369a137f7ac0c1e2595e9e6e619eecc871754ecf82 | atos19/lote-004-v3.mjs | 57652cb0bff7bae889dd7ba2bd621c7f6814642e1bb7f354f14b709c45c40d14 | Sucessor aprovado | sim (1) | não | não registrado |
| 10 | Atos 19:41 | 43-18-40 | atos19/lote-005.mjs | 81177433073bccd365582d8f3103a8a20a641c148ba713a9b8117ff59aa1db8a | grupo-010/atos19-41-v1.mjs | 88e9da6cf8dbb0a15a3bdae56249314fc0f9f159094200dd918957e2e353f8af | Sucessor aprovado | sim (1) | não | não registrado |
| 8 | Atos 20:32 | 43-19-31 | atos20/auditoria-corrigida-20-32-v1.mjs | af86cd0b2c469977ddd5174832d5c7ded8002d1c744eb39dced1b39844b600df | atos20/auditoria-corrigida-20-32-v2.mjs | 313dcf2335d7c6b730f8b5f51148811275e2b3b8fba54431e9be8086df743408 | Sucessor aprovado | sim (1) | não | não registrado |
| 8 | Atos 21:10 | 43-20-9 | atos21/lote-002.mjs | deda827114bdaabed7a07394da7c6b08f1e5a49179be350679bbeab1902008e1 | atos21/lote-002.mjs | deda827114bdaabed7a07394da7c6b08f1e5a49179be350679bbeab1902008e1 | Original mantido aprovado | sim (1) | não | não registrado |
| 9 | Atos 21:29 | 43-20-28 | atos21/lote-004.mjs | 1c35f0909df007474cd4aa5a35fe09dd68ff67f19affab316208c6198616d485 | atos21/lote-004.mjs | 1c35f0909df007474cd4aa5a35fe09dd68ff67f19affab316208c6198616d485 | Original mantido aprovado | sim (1) | não | não registrado |
| 9 | Atos 21:38 | 43-20-37 | atos21/lote-006.mjs | f804891526522614e856785a25641f85a7ca4d9d40123429c80a824249ae0f21 | atos21/lote-006.mjs | f804891526522614e856785a25641f85a7ca4d9d40123429c80a824249ae0f21 | Original mantido aprovado | sim (1) | não | não registrado |
| 9 | Atos 25:18 | 43-24-17 | atos25/lote-002.mjs | c9924ab59b861c9acaad09606d78b6a53cdfd38708c41201938c5fbed156e998 | atos25/lote-002.mjs | c9924ab59b861c9acaad09606d78b6a53cdfd38708c41201938c5fbed156e998 | Original mantido aprovado | sim (1) | não | não registrado |
| 9 | Atos 27:11 | 43-26-10 | atos27/lote-002.mjs | e9783451a0f7deff68090edc2f138653fed0b21d1f46b7b8e9a59b8b193aa536 | atos27/lote-002.mjs | e9783451a0f7deff68090edc2f138653fed0b21d1f46b7b8e9a59b8b193aa536 | Original mantido aprovado | sim (1) | não | não registrado |
| 9 | Atos 27:18 | 43-26-17 | atos27/lote-002.mjs | e9783451a0f7deff68090edc2f138653fed0b21d1f46b7b8e9a59b8b193aa536 | atos27/lote-002-v2.mjs | 01415e20322baea63b46d0911345327e34d886e2b11bdd430d390d82626219a3 | Sucessor aprovado | sim (1) | não | não registrado |

## 5. Versões históricas e relações de sucessão

| Referência(s) | Histórico reconciliado | Versão editorial atual |
|---|---|---|
| Atos 9:35 | atos9/auditoria-complementar-9-32-43-v1.mjs → v2 → v3; v3 corrige “muitos se voltam” para “todos se converteram”. | v3 aprovada; v1 e v2 preservadas. |
| Atos 12:20 | Grupo 03 aprovou atos12/lote-003-v2.mjs. Grupo 04 registra a preservação desse registro em atos12/lote-003-v3.mjs ao sucessor Atos 12:23. | A decisão de Atos 12:20 permanece a v2; a cópia em v3 é preservação, não uma nova decisão. |
| Atos 13:42 | atos13/lote-005.mjs → v2 → v3, conforme CORRECAO-ATOS-13-42-SUCESSAO-004.json. | v3 aprovada e hash conferido; v1/v2 preservadas. |
| Atos 5:28 | Original atos5/lote-004.mjs; o caminho v2 está ocupado pela sucessora de Atos 5:33 e 5:34 do Grupo 02. | Atos 5:28 usa v3; colisão histórica não sobrescreveu v2. |
| Atos 5:33 e 5:34 | Ambas as chaves estão em atos5/lote-004-v2.mjs. | v2 pertence a 5:33/5:34; não deve ser associada a 5:28. |
| Atos 19:36–37 e 19:39–40 | Grupo 06 usa atos19/lote-004-v2.mjs; Grupo 08 usa atos19/lote-004-v3.mjs para outras chaves. | Sucessores distintos, ambos preservados e conferidos. |
| Atos 13:10 | A proposta aprovada e grupo-010/atos13-10-v1.mjs têm o mesmo hash e conteúdo, conforme manifesto 010. | v1 é a sucessora aprovada; proposta intermediária preservada. |
| Atos 19:39–40 | Um único módulo atos19/lote-004-v3.mjs contém as duas chaves. | Cada referência contada individualmente, sem duplicar o módulo. |

## 6. Originais mantidos e aprovados

| Referência | Chave | Original | SHA-256 | Grupo | Decisão documentada |
|---|---|---|---|---:|---|
| Atos 9:23 | 43-8-22 | atos9/lote-003.mjs | 5b26b92c2bdcf25b8fe79ea1fe42d999578bb35174f46a982972fd10e42a8648 | 10 | Aprovado para manter o original |
| Atos 12:11 | 43-11-10 | atos12/lote-002.mjs | 80d265f80a19f89a599bb9f36a03356c07e25e15115467169081aadab8183a8d | 10 | Aprovado para manter o original |
| Atos 19:38 | 43-18-37 | atos19/lote-004.mjs | 3d358d2450205511061da6369a137f7ac0c1e2595e9e6e619eecc871754ecf82 | 8 | Aprovado para manter o original |
| Atos 21:10 | 43-20-9 | atos21/lote-002.mjs | deda827114bdaabed7a07394da7c6b08f1e5a49179be350679bbeab1902008e1 | 8 | Aprovado para manter o original |
| Atos 21:29 | 43-20-28 | atos21/lote-004.mjs | 1c35f0909df007474cd4aa5a35fe09dd68ff67f19affab316208c6198616d485 | 9 | Aprovado para manter o original |
| Atos 21:38 | 43-20-37 | atos21/lote-006.mjs | f804891526522614e856785a25641f85a7ca4d9d40123429c80a824249ae0f21 | 9 | Aprovado para manter o original |
| Atos 25:18 | 43-24-17 | atos25/lote-002.mjs | c9924ab59b861c9acaad09606d78b6a53cdfd38708c41201938c5fbed156e998 | 9 | Aprovado para manter o original |
| Atos 27:11 | 43-26-10 | atos27/lote-002.mjs | e9783451a0f7deff68090edc2f138653fed0b21d1f46b7b8e9a59b8b193aa536 | 9 | Aprovado para manter o original |

Total: 8. Não há sucessor autorizado para estas referências nos Grupos 02–10.

## 7. Sucessores aprovados

| Referência | Chave | Original | Sucessor canônico | SHA-256 | Situação |
|---|---|---|---|---|---|
| Atos 2:3 | 43-1-2 | atos2/lote-001.mjs | atos2/lote-001-v2.mjs | 19b5815e1de1251142932c3936425cf6e9826f78bd20d30f30c06b46edd65414 | Aprovado editorialmente; pendente de incorporação |
| Atos 4:10 | 43-3-9 | atos4/lote-001.mjs | atos4/lote-001-v2.mjs | 14644c2593d9a25bd06fb6249c38595445a455f9d070cff4f51b8a2468877ed3 | Aprovado editorialmente; pendente de incorporação |
| Atos 5:1 | 43-4-0 | atos5/lote-001.mjs | atos5/lote-001-v2.mjs | aaed9c666aa2e39b14e73ed6db598c6610134160030ff367e401ba0783dd37a9 | Aprovado editorialmente; pendente de incorporação |
| Atos 5:13 | 43-4-12 | atos5/lote-002.mjs | atos5/lote-002-v2.mjs | ed514f9664a2ea1d9c39571797c75eb0d21516e07200edb65ddcfe9fa4019a90 | Aprovado editorialmente; pendente de incorporação |
| Atos 5:28 | 43-4-27 | atos5/lote-004.mjs | atos5/lote-004-v3.mjs | 54b52f686bdf4b48aa287195cef9acca414a5fc9e099a5b5fe0b4e3dac656d09 | Aprovado editorialmente; pendente de incorporação |
| Atos 5:33 | 43-4-32 | atos5/lote-004.mjs | atos5/lote-004-v2.mjs | 97f9ae249d636bebdff0cf7a452f3d14126d5ba734296a3cc7c8ee1ffc654fd8 | Aprovado editorialmente; pendente de incorporação |
| Atos 5:34 | 43-4-33 | atos5/lote-004.mjs | atos5/lote-004-v2.mjs | 97f9ae249d636bebdff0cf7a452f3d14126d5ba734296a3cc7c8ee1ffc654fd8 | Aprovado editorialmente; pendente de incorporação |
| Atos 5:40 | 43-4-39 | atos5/lote-005.mjs | atos5/lote-005-v2.mjs | f22582fdd218689b0c411bccea508f5b4bf72ae5fb05908e2a33f28a9c231522 | Aprovado editorialmente; pendente de incorporação |
| Atos 7:53 | 43-6-52 | atos7/lote-006.mjs | atos7/lote-006-v2.mjs | a8e8512ac35bf5898fc2cb63a34ef81416aedc77e0b509e37f12ee73adb2f6c9 | Aprovado editorialmente; pendente de incorporação |
| Atos 9:24 | 43-8-23 | atos9/lote-003.mjs | atos9/lote-003-v2.mjs | 6121c8cf35d0824705ffe1f707a8015afb4297a583fc409ab692b8d57a9c3e44 | Aprovado editorialmente; pendente de incorporação |
| Atos 9:25 | 43-8-24 | atos9/lote-003.mjs | atos9/lote-003-v2.mjs | 6121c8cf35d0824705ffe1f707a8015afb4297a583fc409ab692b8d57a9c3e44 | Aprovado editorialmente; pendente de incorporação |
| Atos 9:35 | 43-8-34 | atos9/auditoria-complementar-9-32-43-v1.mjs | atos9/auditoria-complementar-9-32-43-v3.mjs | d058f1897c1ed00481be622bba54c03e36e36ce0eeec6e6ae86448e9004379cf | Aprovado editorialmente; pendente de incorporação |
| Atos 12:10 | 43-11-9 | atos12/lote-002.mjs | atos12/lote-002-v2.mjs | 804e635ad013ccd4b8fd0551887bcc6360cea2975022023098f537da2f1a0b6b | Aprovado editorialmente; pendente de incorporação |
| Atos 12:20 | 43-11-19 | atos12/lote-003.mjs | atos12/lote-003-v2.mjs | 85ecb3ff6bff2e3e232f9c86c17325ac69cdeceb6c8768751486319a4fbb24bf | Aprovado editorialmente; pendente de incorporação |
| Atos 12:23 | 43-11-22 | atos12/lote-003.mjs | atos12/lote-003-v3.mjs | 586141276b2e65af705501ca07771d60935938f6bde2cdfa877f6deb4cd7f850 | Aprovado editorialmente; pendente de incorporação |
| Atos 13:8 | 43-12-7 | atos13/lote-002.mjs | atos13/lote-002-v2.mjs | 12be198414deed62b4b8c47e5866123ff308d449c5f37584c1f62284404b3f54 | Aprovado editorialmente; pendente de incorporação |
| Atos 13:10 | 43-12-9 | atos13/lote-002.mjs | grupo-010/atos13-10-v1.mjs | d93a54d0a085f10c498aad503571da4da4f6a500105bdc3cb873542c9c650d54 | Aprovado editorialmente; pendente de incorporação |
| Atos 13:42 | 43-12-41 | atos13/lote-005.mjs | atos13/lote-005-v3.mjs | 00d0ccccb9c8431b1c5574e9c3956f4a959776203ec167785b4d1b78f3659f1d | Aprovado editorialmente; pendente de incorporação |
| Atos 15:10 | 43-14-9 | atos15/lote-003.mjs | atos15/lote-003-v2.mjs | db3fb0bae556de15ec65d9bdae8d07b8a2ee631b2c6fae1bd84fa48deef09fd8 | Aprovado editorialmente; pendente de incorporação |
| Atos 15:12 | 43-14-11 | atos15/lote-003.mjs | atos15/lote-003-v2.mjs | db3fb0bae556de15ec65d9bdae8d07b8a2ee631b2c6fae1bd84fa48deef09fd8 | Aprovado editorialmente; pendente de incorporação |
| Atos 15:24 | 43-14-23 | atos15/lote-005.mjs | atos15/lote-005-v2.mjs | de10e19a675bca04029a65ec2b02384f68b077b39cb5ecbd4d2dc531c500de12 | Aprovado editorialmente; pendente de incorporação |
| Atos 16:25 | 43-15-24 | atos16/lote-003.mjs | atos16/lote-003-v2.mjs | 86717f00ba1351ebb5fe8c0a4cecf73d9dfa75037c63a4fb77a8a0a95cdbcbfe | Aprovado editorialmente; pendente de incorporação |
| Atos 16:31 | 43-15-30 | atos16/lote-003.mjs | atos16/lote-003-v2.mjs | 86717f00ba1351ebb5fe8c0a4cecf73d9dfa75037c63a4fb77a8a0a95cdbcbfe | Aprovado editorialmente; pendente de incorporação |
| Atos 16:37 | 43-15-36 | atos16/lote-004.mjs | atos16/lote-004-v2.mjs | bfbfa81bbd7c957c1c9e3b77a669c70d16fc86176b8c00362a6ce459e4caaec2 | Aprovado editorialmente; pendente de incorporação |
| Atos 16:39 | 43-15-38 | atos16/lote-004.mjs | atos16/lote-004-v2.mjs | bfbfa81bbd7c957c1c9e3b77a669c70d16fc86176b8c00362a6ce459e4caaec2 | Aprovado editorialmente; pendente de incorporação |
| Atos 18:7 | 43-17-6 | atos18/lote-001-v2.mjs | atos18/lote-001-v3.mjs | b367fa160778d00eff02bee76a23b6f7dca4f267087f79ed77360efa547636ed | Aprovado editorialmente; pendente de incorporação |
| Atos 18:17 | 43-17-16 | atos18/lote-002.mjs | atos18/lote-002-v2.mjs | 4c61020648a6e4fd8fd7c996de6013f908a312cad9c4ab9a7173c7019f88f820 | Aprovado editorialmente; pendente de incorporação |
| Atos 19:30 | 43-18-29 | atos19/lote-003.mjs | atos19/lote-003-v2.mjs | a6de93d2ef966c787ef7dcf0274398980b1479c097f20338bbd0dbbdd3217c7b | Aprovado editorialmente; pendente de incorporação |
| Atos 19:36 | 43-18-35 | atos19/lote-004.mjs | atos19/lote-004-v2.mjs | b5bb9e385b3a9e4510093010d5058bec9bb33cdf82179002b8173e58a1bcc1bd | Aprovado editorialmente; pendente de incorporação |
| Atos 19:37 | 43-18-36 | atos19/lote-004.mjs | atos19/lote-004-v2.mjs | b5bb9e385b3a9e4510093010d5058bec9bb33cdf82179002b8173e58a1bcc1bd | Aprovado editorialmente; pendente de incorporação |
| Atos 19:39 | 43-18-38 | atos19/lote-004.mjs | atos19/lote-004-v3.mjs | 57652cb0bff7bae889dd7ba2bd621c7f6814642e1bb7f354f14b709c45c40d14 | Aprovado editorialmente; pendente de incorporação |
| Atos 19:40 | 43-18-39 | atos19/lote-004.mjs | atos19/lote-004-v3.mjs | 57652cb0bff7bae889dd7ba2bd621c7f6814642e1bb7f354f14b709c45c40d14 | Aprovado editorialmente; pendente de incorporação |
| Atos 19:41 | 43-18-40 | atos19/lote-005.mjs | grupo-010/atos19-41-v1.mjs | 88e9da6cf8dbb0a15a3bdae56249314fc0f9f159094200dd918957e2e353f8af | Aprovado editorialmente; pendente de incorporação |
| Atos 20:32 | 43-19-31 | atos20/auditoria-corrigida-20-32-v1.mjs | atos20/auditoria-corrigida-20-32-v2.mjs | 313dcf2335d7c6b730f8b5f51148811275e2b3b8fba54431e9be8086df743408 | Aprovado editorialmente; pendente de incorporação |
| Atos 27:18 | 43-26-17 | atos27/lote-002.mjs | atos27/lote-002-v2.mjs | 01415e20322baea63b46d0911345327e34d886e2b11bdd430d390d82626219a3 | Aprovado editorialmente; pendente de incorporação |

Total: 35. Aprovação editorial não equivale a incorporação; os controles mantêm os sucessores separados do arquivo oficial.

## 8. Referências sem decisão humana formal

Nenhuma das 43 referências Classe C ficou sem decisão nos controles dos Grupos 02–10. Nos grupos iniciais, a evidência está registrada por status de aprovação editorial e flags de aprovação nos manifestos/registros; nos grupos posteriores, os controles individualizam a manutenção do original ou o sucessor e, em vários casos, registram a aprovação humana textual. A conclusão se limita a essas 43 referências e aos documentos disponíveis.

## 9. Pendências Classe D

O v115 contabiliza 36 referências Classe D. Continuam pendentes de revisão/decisão humana segundo o controle. Esta auditoria não elaborou pareceres para elas, não as classificou automaticamente como incorretas e não as adicionou às contagens de C.

## 10. Manifestos, registros e hashes de controle

| Grupo lógico | Manifesto real | SHA-256 calculado | Validação / itens | Registro Markdown | Existência / SHA-256 | Âncora explícita do hash oficial |
|---:|---|---|---|---|---|---|
| 2 | www/data/.candidates/atos-auditoria-editorial-2026-11-16/MANIFESTO-SUCESSORES-EDITORIAIS-001.json | 5e98e54753472eeb1f0f4399e504c5b439bbea65c7c0dada49990f4ba11a2db5 | JSON válido; 4 item(ns) no array primário | www/data/.candidates/atos-auditoria-editorial-2026-11-16/REGISTRO-SUCESSAO-EDITORIAL-001.md | existe, SHA-256 4a69f9c19823392622b2c2eed888809039f35201c540863ac224e558e34be91e | sem âncora explícita do hash oficial |
| 3 | www/data/.candidates/atos-auditoria-editorial-2026-11-16/MANIFESTO-SUCESSORES-EDITORIAIS-002.json | bcefe14b29445c53db8c512393d05973e6734198eec69562044cde7e0828041c | JSON válido; 5 item(ns) no array primário | www/data/.candidates/atos-auditoria-editorial-2026-11-16/REGISTRO-SUCESSAO-EDITORIAL-002.md | existe, SHA-256 41c9d498926e4f83d47a7135f1ff770a47b3cba4f02a6770438765e161de558c | sem âncora explícita do hash oficial |
| 4 | www/data/.candidates/atos-auditoria-editorial-2026-11-16/MANIFESTO-SUCESSORES-EDITORIAIS-003.json | fe1afb9ad3234a012d6f4f1c05a615d129cc93c52de50fc20848097d633d7328 | JSON válido; 1 item(ns) no array primário | www/data/.candidates/atos-auditoria-editorial-2026-11-16/REGISTRO-SUCESSAO-EDITORIAL-003.md | existe, SHA-256 8d859bcb3a4e3e3a44424043629b866cfa5e379d3d830b8d9ac50b61c9d76dda | sem âncora explícita do hash oficial |
| 5 | www/data/.candidates/atos-auditoria-editorial-2026-11-16/MANIFESTO-SUCESSORES-EDITORIAIS-004.json | c930b277f37289d7cd776692aa26149c150c9991f97e0fb5c3df73c1e139077f | JSON válido; 5 item(ns) no array primário | www/data/.candidates/atos-auditoria-editorial-2026-11-16/REGISTRO-SUCESSAO-EDITORIAL-004.md | existe, SHA-256 933a0c81935c9682d7b0ff363975e58453e8ef3048e228e99627a81524da0ef2 | sem âncora explícita do hash oficial |
| 6 | www/data/.candidates/atos-auditoria-editorial-2026-11-16/MANIFESTO-SUCESSORES-EDITORIAIS-005.json | 2fda2b3020cd8c39878b2f707db7d7782879e80bcc32dfed6977fd68d43a0922 | JSON válido; 3 item(ns) no array primário | www/data/.candidates/atos-auditoria-editorial-2026-11-16/REGISTRO-SUCESSAO-EDITORIAL-005.md | existe, SHA-256 bf75d620bbf969f266f57a86390587928390cf7e316fba26009ebe7c31bcb14e | âncora presente |
| 7 | www/data/.candidates/atos-auditoria-editorial-2026-11-16/MANIFESTO-SUCESSORES-EDITORIAIS-006.json | b1393e9404e9b0f65511dd864f709cf005d33a8130921b0fa8cc2ecebfe39a9d | JSON válido; 5 item(ns) no array primário | www/data/.candidates/atos-auditoria-editorial-2026-11-16/REGISTRO-SUCESSAO-EDITORIAL-006.md | existe, SHA-256 1e4051e2389c2fe096df7e0270f5a57f4f776ced131bcf48788e37af0ceb7243 | âncora presente |
| 8 | www/data/.candidates/atos-auditoria-editorial-2026-11-16/MANIFESTO-SUCESSORES-EDITORIAIS-007.json | 1034d85bd579b0ae239a4ceb5f88e3b13a227310a747f4b9359a600092465251 | JSON válido; 5 item(ns) no array primário | www/data/.candidates/atos-auditoria-editorial-2026-11-16/REGISTRO-SUCESSAO-EDITORIAL-007.md | existe, SHA-256 34eeb38312858fc8dbe90502c60c44da7278bb886c074026fb098dff79ad15cc | âncora presente |
| 9 | www/data/.candidates/atos-auditoria-editorial-2026-11-16/MANIFESTO-SUCESSORES-EDITORIAIS-008.json | 5573a71e1b36c7512a0ff4227682dfa631e3f7b75401f38d08d896544938789a | JSON válido; 2 item(ns) no array primário | www/data/.candidates/atos-auditoria-editorial-2026-11-16/REGISTRO-SUCESSAO-EDITORIAL-008.md | existe, SHA-256 f86b5139c9a87a46cb5cf8eab61c435482982df08171fba32a42d4cf2eb3414c | âncora presente |
| 10 | www/data/.candidates/atos-auditoria-editorial-2026-11-16/MANIFESTO-SUCESSORES-EDITORIAIS-009.json | e5d9240ec31d1feae88cf9f62775ab1bcd906693681461e4d20fef60c189eac2 | JSON válido; 5 item(ns) no array primário | www/data/.candidates/atos-auditoria-editorial-2026-11-16/REGISTRO-SUCESSAO-EDITORIAL-009.md | existe, SHA-256 e9603806a105b4a2d7382e88b05caa519be9c3197f6865338e6d21e4c64be3e1 | âncora presente |
| 11 | www/data/.candidates/atos-auditoria-editorial-2026-11-16/MANIFESTO-SUCESSORES-EDITORIAIS-010.json | 33973a097d2c22d897ed8861a0a55873ce281795cfc6051e49b10b0c4164d4a2 | JSON válido; 4 item(ns) no array primário | www/data/.candidates/atos-auditoria-editorial-2026-11-16/REGISTRO-SUCESSAO-EDITORIAL-010.md | existe, SHA-256 5aad254757a47f9183bdae57f88188d171b940fe6bbd21c7ef32787cbf69354d | âncora presente |

| Documento adicional | Caminho | SHA-256 calculado | Resultado |
|---|---|---|---|
| v114 | www/data/.candidates/atos-auditoria-editorial-2026-11-16/reconciliacao-candidatos-v114/MANIFESTO-CANDIDATOS-ATIVOS-v114.json | 9db16d4b297900fc035f5cb4727827c036419616ce56943ab31c64e047250574 | JSON válido/lido |
| v115 | www/data/.candidates/atos-auditoria-editorial-2026-11-16/reconciliacao-candidatos-v114/CONTROLE-AUDITORIA-ATOS-v115.json | edebaef49100af7c138923a3647e42a41b2b99509fa74fb0946ae021c6e77627 | JSON válido/lido |
| correction 13:42 | www/data/.candidates/atos-auditoria-editorial-2026-11-16/CORRECAO-ATOS-13-42-SUCESSAO-004.json | e0a8b3a1e2b814b418a2c1f2dc924a4e492f498550a28282460fcddfc413b637 | JSON válido/lido |

| Registro de sucessão | Caminho | SHA-256 calculado |
|---|---|---|
| Grupo 2 | www/data/.candidates/atos-auditoria-editorial-2026-11-16/REGISTRO-SUCESSAO-EDITORIAL-001.md | 4a69f9c19823392622b2c2eed888809039f35201c540863ac224e558e34be91e | Calculado; confira integridade estrutural acima |
| Grupo 3 | www/data/.candidates/atos-auditoria-editorial-2026-11-16/REGISTRO-SUCESSAO-EDITORIAL-002.md | 41c9d498926e4f83d47a7135f1ff770a47b3cba4f02a6770438765e161de558c | Calculado; confira integridade estrutural acima |
| Grupo 4 | www/data/.candidates/atos-auditoria-editorial-2026-11-16/REGISTRO-SUCESSAO-EDITORIAL-003.md | 8d859bcb3a4e3e3a44424043629b866cfa5e379d3d830b8d9ac50b61c9d76dda | Calculado; confira integridade estrutural acima |
| Grupo 5 | www/data/.candidates/atos-auditoria-editorial-2026-11-16/REGISTRO-SUCESSAO-EDITORIAL-004.md | 933a0c81935c9682d7b0ff363975e58453e8ef3048e228e99627a81524da0ef2 | Calculado; confira integridade estrutural acima |
| Grupo 6 | www/data/.candidates/atos-auditoria-editorial-2026-11-16/REGISTRO-SUCESSAO-EDITORIAL-005.md | bf75d620bbf969f266f57a86390587928390cf7e316fba26009ebe7c31bcb14e | Calculado; confira integridade estrutural acima |
| Grupo 7 | www/data/.candidates/atos-auditoria-editorial-2026-11-16/REGISTRO-SUCESSAO-EDITORIAL-006.md | 1e4051e2389c2fe096df7e0270f5a57f4f776ced131bcf48788e37af0ceb7243 | Calculado; confira integridade estrutural acima |
| Grupo 8 | www/data/.candidates/atos-auditoria-editorial-2026-11-16/REGISTRO-SUCESSAO-EDITORIAL-007.md | 34eeb38312858fc8dbe90502c60c44da7278bb886c074026fb098dff79ad15cc | Calculado; confira integridade estrutural acima |
| Grupo 9 | www/data/.candidates/atos-auditoria-editorial-2026-11-16/REGISTRO-SUCESSAO-EDITORIAL-008.md | f86b5139c9a87a46cb5cf8eab61c435482982df08171fba32a42d4cf2eb3414c | Calculado; confira integridade estrutural acima |
| Grupo 10 | www/data/.candidates/atos-auditoria-editorial-2026-11-16/REGISTRO-SUCESSAO-EDITORIAL-009.md | e9603806a105b4a2d7382e88b05caa519be9c3197f6865338e6d21e4c64be3e1 | Calculado; confira integridade estrutural acima |
| Grupo 11 | www/data/.candidates/atos-auditoria-editorial-2026-11-16/REGISTRO-SUCESSAO-EDITORIAL-010.md | 5aad254757a47f9183bdae57f88188d171b940fe6bbd21c7ef32787cbf69354d | Calculado; confira integridade estrutural acima |

| Correção separada | Caminho | SHA-256 calculado | Resultado |
|---|---|---|---|
| Sucessão Atos 13:42 | www/data/.candidates/atos-auditoria-editorial-2026-11-16/CORRECAO-ATOS-13-42-SUCESSAO-004.json | e0a8b3a1e2b814b418a2c1f2dc924a4e492f498550a28282460fcddfc413b637 | JSON válido; v2→v3; aprovação editorial registrada; sem incorporação oficial |

Foram verificados 59 caminhos únicos de módulos citados pelos controles/inventário. Todos os hashes declarados conferem; sintaxe, importação e chaves/referências verificadas passaram.

### Módulos e versões conferidos

| Caminho | Papel nos controles | Hash(es) declarado(s) | Hash calculado | Resultado |
|---|---|---|---|---|
| atos12/lote-002-v2.mjs | successor | 804e635ad013ccd4b8fd0551887bcc6360cea2975022023098f537da2f1a0b6b | 804e635ad013ccd4b8fd0551887bcc6360cea2975022023098f537da2f1a0b6b | confere | OK / OK / OK |
| atos12/lote-002.mjs | v114 original, original | 80d265f80a19f89a599bb9f36a03356c07e25e15115467169081aadab8183a8d | 80d265f80a19f89a599bb9f36a03356c07e25e15115467169081aadab8183a8d | confere | OK / OK / OK |
| atos12/lote-003-v2.mjs | successor, preserved prior | 85ecb3ff6bff2e3e232f9c86c17325ac69cdeceb6c8768751486319a4fbb24bf | 85ecb3ff6bff2e3e232f9c86c17325ac69cdeceb6c8768751486319a4fbb24bf | confere | OK / OK / OK |
| atos12/lote-003-v3.mjs | successor | 586141276b2e65af705501ca07771d60935938f6bde2cdfa877f6deb4cd7f850 | 586141276b2e65af705501ca07771d60935938f6bde2cdfa877f6deb4cd7f850 | confere | OK / OK / OK |
| atos12/lote-003.mjs | v114 original, original | e4c016219818729e99af63dd6f20059bb3aaca615b228acddcbbacdafe1d2916 | e4c016219818729e99af63dd6f20059bb3aaca615b228acddcbbacdafe1d2916 | confere | OK / OK / OK |
| atos13/lote-002-v2.mjs | successor | 12be198414deed62b4b8c47e5866123ff308d449c5f37584c1f62284404b3f54 | 12be198414deed62b4b8c47e5866123ff308d449c5f37584c1f62284404b3f54 | confere | OK / OK / OK |
| atos13/lote-002.mjs | v114 original, original | f2db09087427987d590556793949c919324fed5879300a65c94044b1e5b52abd | f2db09087427987d590556793949c919324fed5879300a65c94044b1e5b52abd | confere | OK / OK / OK |
| atos13/lote-005-v2.mjs | successor, superseded successor | 829d951df44f4f371b548eb93a3ddbfc13a6668f46b67d22fe534785b283f788 | 829d951df44f4f371b548eb93a3ddbfc13a6668f46b67d22fe534785b283f788 | confere | OK / OK / OK |
| atos13/lote-005-v3.mjs | approved successor | 00d0ccccb9c8431b1c5574e9c3956f4a959776203ec167785b4d1b78f3659f1d | 00d0ccccb9c8431b1c5574e9c3956f4a959776203ec167785b4d1b78f3659f1d | confere | OK / OK / OK |
| atos13/lote-005.mjs | v114 original, original | 66d604d3679775bddc79f941ab6838c781bb0eb7843e5b14f2532151d0fad71b | 66d604d3679775bddc79f941ab6838c781bb0eb7843e5b14f2532151d0fad71b | confere | OK / OK / OK |
| atos15/lote-003-v2.mjs | successor | db3fb0bae556de15ec65d9bdae8d07b8a2ee631b2c6fae1bd84fa48deef09fd8 | db3fb0bae556de15ec65d9bdae8d07b8a2ee631b2c6fae1bd84fa48deef09fd8 | confere | OK / OK / OK |
| atos15/lote-003.mjs | v114 original, original | ca5470c66fc51b062b49a84d60a98589b5d01b3c52c4bbfb83a9a7e19348b7be | ca5470c66fc51b062b49a84d60a98589b5d01b3c52c4bbfb83a9a7e19348b7be | confere | OK / OK / OK |
| atos15/lote-005-v2.mjs | module, successor record | de10e19a675bca04029a65ec2b02384f68b077b39cb5ecbd4d2dc531c500de12 | de10e19a675bca04029a65ec2b02384f68b077b39cb5ecbd4d2dc531c500de12 | confere | OK / OK / OK |
| atos15/lote-005.mjs | v114 original, source | 518a49b488d6a803fe41dbfa1c1075616b585c55f1e4530b1700a9b6f70b998f | 518a49b488d6a803fe41dbfa1c1075616b585c55f1e4530b1700a9b6f70b998f | confere | OK / OK / OK |
| atos16/lote-003-v2.mjs | module, successor record | 86717f00ba1351ebb5fe8c0a4cecf73d9dfa75037c63a4fb77a8a0a95cdbcbfe | 86717f00ba1351ebb5fe8c0a4cecf73d9dfa75037c63a4fb77a8a0a95cdbcbfe | confere | OK / OK / OK |
| atos16/lote-003.mjs | v114 original, source | efdee5c1a4e8bf91deec336adc7ac3e0b41bb4643915159de2a49696ec2961d2 | efdee5c1a4e8bf91deec336adc7ac3e0b41bb4643915159de2a49696ec2961d2 | confere | OK / OK / OK |
| atos16/lote-004-v2.mjs | module, successor record | bfbfa81bbd7c957c1c9e3b77a669c70d16fc86176b8c00362a6ce459e4caaec2 | bfbfa81bbd7c957c1c9e3b77a669c70d16fc86176b8c00362a6ce459e4caaec2 | confere | OK / OK / OK |
| atos16/lote-004.mjs | v114 original, source | c8ca973d23738ea052aa0e77adaaeb082955167293fe834daf4ac37616eba7d5 | c8ca973d23738ea052aa0e77adaaeb082955167293fe834daf4ac37616eba7d5 | confere | OK / OK / OK |
| atos18/lote-001-v2.mjs | v114 original, original | 50746050b3a6510fd18230d7b64054ce4d4328cd7963b61b495e07191daa47a9 | 50746050b3a6510fd18230d7b64054ce4d4328cd7963b61b495e07191daa47a9 | confere | OK / OK / OK |
| atos18/lote-001-v3.mjs | successor module, successor record | b367fa160778d00eff02bee76a23b6f7dca4f267087f79ed77360efa547636ed | b367fa160778d00eff02bee76a23b6f7dca4f267087f79ed77360efa547636ed | confere | OK / OK / OK |
| atos18/lote-002-v2.mjs | successor module, successor record | 4c61020648a6e4fd8fd7c996de6013f908a312cad9c4ab9a7173c7019f88f820 | 4c61020648a6e4fd8fd7c996de6013f908a312cad9c4ab9a7173c7019f88f820 | confere | OK / OK / OK |
| atos18/lote-002.mjs | v114 original, original | 94a51366ddd81dad070c1744bfc2e40f36a253ce0035f5dace8cb1aad3df92f3 | 94a51366ddd81dad070c1744bfc2e40f36a253ce0035f5dace8cb1aad3df92f3 | confere | OK / OK / OK |
| atos19/lote-003-v2.mjs | successor module, successor record | a6de93d2ef966c787ef7dcf0274398980b1479c097f20338bbd0dbbdd3217c7b | a6de93d2ef966c787ef7dcf0274398980b1479c097f20338bbd0dbbdd3217c7b | confere | OK / OK / OK |
| atos19/lote-003.mjs | v114 original, original | bc51674174384048332fe22b9fc013bacd1868b70d0170229f1a01981354acab | bc51674174384048332fe22b9fc013bacd1868b70d0170229f1a01981354acab | confere | OK / OK / OK |
| atos19/lote-004-v2.mjs | successor module, successor record | b5bb9e385b3a9e4510093010d5058bec9bb33cdf82179002b8173e58a1bcc1bd | b5bb9e385b3a9e4510093010d5058bec9bb33cdf82179002b8173e58a1bcc1bd | confere | OK / OK / OK |
| atos19/lote-004-v3.mjs | successor module, successor record, successor | 57652cb0bff7bae889dd7ba2bd621c7f6814642e1bb7f354f14b709c45c40d14 | 57652cb0bff7bae889dd7ba2bd621c7f6814642e1bb7f354f14b709c45c40d14 | confere | OK / OK / OK |
| atos19/lote-004.mjs | v114 original, original | 3d358d2450205511061da6369a137f7ac0c1e2595e9e6e619eecc871754ecf82 | 3d358d2450205511061da6369a137f7ac0c1e2595e9e6e619eecc871754ecf82 | confere | OK / OK / OK |
| atos19/lote-005.mjs | v114 original, original | 81177433073bccd365582d8f3103a8a20a641c148ba713a9b8117ff59aa1db8a | 81177433073bccd365582d8f3103a8a20a641c148ba713a9b8117ff59aa1db8a | confere | OK / OK / OK |
| atos2/lote-001-v2.mjs | successor | 19b5815e1de1251142932c3936425cf6e9826f78bd20d30f30c06b46edd65414 | 19b5815e1de1251142932c3936425cf6e9826f78bd20d30f30c06b46edd65414 | confere | OK / OK / OK |
| atos2/lote-001.mjs | v114 original, source | e5199888dbb8bb48489ec9ee19945609ccbae0f77b3df037be403a9e15ce1eca | e5199888dbb8bb48489ec9ee19945609ccbae0f77b3df037be403a9e15ce1eca | confere | OK / OK / OK |
| atos20/auditoria-corrigida-20-32-v1.mjs | v114 original, original | af86cd0b2c469977ddd5174832d5c7ded8002d1c744eb39dced1b39844b600df | af86cd0b2c469977ddd5174832d5c7ded8002d1c744eb39dced1b39844b600df | confere | OK / OK / OK |
| atos20/auditoria-corrigida-20-32-v2.mjs | successor module, successor record, successor | 313dcf2335d7c6b730f8b5f51148811275e2b3b8fba54431e9be8086df743408 | 313dcf2335d7c6b730f8b5f51148811275e2b3b8fba54431e9be8086df743408 | confere | OK / OK / OK |
| atos21/lote-002.mjs | v114 original, original | deda827114bdaabed7a07394da7c6b08f1e5a49179be350679bbeab1902008e1 | deda827114bdaabed7a07394da7c6b08f1e5a49179be350679bbeab1902008e1 | confere | OK / OK / OK |
| atos21/lote-004.mjs | v114 original, original | 1c35f0909df007474cd4aa5a35fe09dd68ff67f19affab316208c6198616d485 | 1c35f0909df007474cd4aa5a35fe09dd68ff67f19affab316208c6198616d485 | confere | OK / OK / OK |
| atos21/lote-006.mjs | v114 original, original | f804891526522614e856785a25641f85a7ca4d9d40123429c80a824249ae0f21 | f804891526522614e856785a25641f85a7ca4d9d40123429c80a824249ae0f21 | confere | OK / OK / OK |
| atos25/lote-002.mjs | v114 original, original | c9924ab59b861c9acaad09606d78b6a53cdfd38708c41201938c5fbed156e998 | c9924ab59b861c9acaad09606d78b6a53cdfd38708c41201938c5fbed156e998 | confere | OK / OK / OK |
| atos27/lote-002-v2.mjs | successor | 01415e20322baea63b46d0911345327e34d886e2b11bdd430d390d82626219a3 | 01415e20322baea63b46d0911345327e34d886e2b11bdd430d390d82626219a3 | confere | OK / OK / OK |
| atos27/lote-002.mjs | v114 original, original | e9783451a0f7deff68090edc2f138653fed0b21d1f46b7b8e9a59b8b193aa536 | e9783451a0f7deff68090edc2f138653fed0b21d1f46b7b8e9a59b8b193aa536 | confere | OK / OK / OK |
| atos4/lote-001-v2.mjs | successor | 14644c2593d9a25bd06fb6249c38595445a455f9d070cff4f51b8a2468877ed3 | 14644c2593d9a25bd06fb6249c38595445a455f9d070cff4f51b8a2468877ed3 | confere | OK / OK / OK |
| atos4/lote-001.mjs | v114 original, source | 96c7e56c8d843f97ea2aca41f4daaf9eabb11251a526cf363490424e4628a7bd | 96c7e56c8d843f97ea2aca41f4daaf9eabb11251a526cf363490424e4628a7bd | confere | OK / OK / OK |
| atos5/lote-001-v2.mjs | successor | aaed9c666aa2e39b14e73ed6db598c6610134160030ff367e401ba0783dd37a9 | aaed9c666aa2e39b14e73ed6db598c6610134160030ff367e401ba0783dd37a9 | confere | OK / OK / OK |
| atos5/lote-001.mjs | v114 original, source | 510726fa8c72eed43657912d643da0962a9b6bff4979b82890780cb3a2d958d5 | 510726fa8c72eed43657912d643da0962a9b6bff4979b82890780cb3a2d958d5 | confere | OK / OK / OK |
| atos5/lote-002-v2.mjs | successor | ed514f9664a2ea1d9c39571797c75eb0d21516e07200edb65ddcfe9fa4019a90 | ed514f9664a2ea1d9c39571797c75eb0d21516e07200edb65ddcfe9fa4019a90 | confere | OK / OK / OK |
| atos5/lote-002.mjs | v114 original, source | 0a320fd4ecc609d82ab84859306d68113bcd36eb45d37c0e31e8c70517b2b1fd | 0a320fd4ecc609d82ab84859306d68113bcd36eb45d37c0e31e8c70517b2b1fd | confere | OK / OK / OK |
| atos5/lote-004-v2.mjs | successor | 97f9ae249d636bebdff0cf7a452f3d14126d5ba734296a3cc7c8ee1ffc654fd8 | 97f9ae249d636bebdff0cf7a452f3d14126d5ba734296a3cc7c8ee1ffc654fd8 | confere | OK / OK / OK |
| atos5/lote-004-v3.mjs | successor | 54b52f686bdf4b48aa287195cef9acca414a5fc9e099a5b5fe0b4e3dac656d09 | 54b52f686bdf4b48aa287195cef9acca414a5fc9e099a5b5fe0b4e3dac656d09 | confere | OK / OK / OK |
| atos5/lote-004.mjs | v114 original, original, source | 451c68a30a70d99ce0be4e5f919d89b39c32368b1a2af7d5c4ecf0cbe3671ad4 | 451c68a30a70d99ce0be4e5f919d89b39c32368b1a2af7d5c4ecf0cbe3671ad4 | confere | OK / OK / OK |
| atos5/lote-005-v2.mjs | successor | f22582fdd218689b0c411bccea508f5b4bf72ae5fb05908e2a33f28a9c231522 | f22582fdd218689b0c411bccea508f5b4bf72ae5fb05908e2a33f28a9c231522 | confere | OK / OK / OK |
| atos5/lote-005.mjs | v114 original, original | b2ea11b0d396b40dc61fb2e6c8d3dc695f1efa193b6583d229a9cba1b08873eb | b2ea11b0d396b40dc61fb2e6c8d3dc695f1efa193b6583d229a9cba1b08873eb | confere | OK / OK / OK |
| atos7/lote-006-v2.mjs | successor | a8e8512ac35bf5898fc2cb63a34ef81416aedc77e0b509e37f12ee73adb2f6c9 | a8e8512ac35bf5898fc2cb63a34ef81416aedc77e0b509e37f12ee73adb2f6c9 | confere | OK / OK / OK |
| atos7/lote-006.mjs | v114 original, original | c0d13090c03dff8fda45bf9c6c5ed81c03bd1987ca6b12831efb6dac2a113966 | c0d13090c03dff8fda45bf9c6c5ed81c03bd1987ca6b12831efb6dac2a113966 | confere | OK / OK / OK |
| atos9/auditoria-complementar-9-32-43-v1.mjs | v114 original, original | cb2a71bf0ec10aaadd0b18aec7a24ca91bdfd9519b52e25a0572b78458a819ea | cb2a71bf0ec10aaadd0b18aec7a24ca91bdfd9519b52e25a0572b78458a819ea | confere | OK / OK / OK |
| atos9/auditoria-complementar-9-32-43-v2.mjs | successor, historical successor | fbf040a554a07f0b54aad89a9dcdb62a4701e4c344d9dd806f9fbeda41e489d5 | fbf040a554a07f0b54aad89a9dcdb62a4701e4c344d9dd806f9fbeda41e489d5 | confere | OK / OK / OK |
| atos9/auditoria-complementar-9-32-43-v3.mjs | successor | d058f1897c1ed00481be622bba54c03e36e36ce0eeec6e6ae86448e9004379cf | d058f1897c1ed00481be622bba54c03e36e36ce0eeec6e6ae86448e9004379cf | confere | OK / OK / OK |
| atos9/lote-003-v2.mjs | successor | 6121c8cf35d0824705ffe1f707a8015afb4297a583fc409ab692b8d57a9c3e44 | 6121c8cf35d0824705ffe1f707a8015afb4297a583fc409ab692b8d57a9c3e44 | confere | OK / OK / OK |
| atos9/lote-003.mjs | v114 original, original | 5b26b92c2bdcf25b8fe79ea1fe42d999578bb35174f46a982972fd10e42a8648 | 5b26b92c2bdcf25b8fe79ea1fe42d999578bb35174f46a982972fd10e42a8648 | confere | OK / OK / OK |
| grupo-010/atos13-10-v1.mjs | successor | d93a54d0a085f10c498aad503571da4da4f6a500105bdc3cb873542c9c650d54 | d93a54d0a085f10c498aad503571da4da4f6a500105bdc3cb873542c9c650d54 | confere | OK / OK / OK |
| grupo-010/atos19-41-v1.mjs | successor | 88e9da6cf8dbb0a15a3bdae56249314fc0f9f159094200dd918957e2e353f8af | 88e9da6cf8dbb0a15a3bdae56249314fc0f9f159094200dd918957e2e353f8af | confere | OK / OK / OK |
| revisao-editorial-correcoes-2026-11-16/candidatos/atos13-10-revisao-sucessora-v1.mjs | approved proposal | d93a54d0a085f10c498aad503571da4da4f6a500105bdc3cb873542c9c650d54 | d93a54d0a085f10c498aad503571da4da4f6a500105bdc3cb873542c9c650d54 | confere | OK / OK / OK |

### Divergências e limites documentais

1. A numeração de sufixos dos manifestos é diferente da numeração lógica de alguns grupos; o mapeamento consta acima e foi aplicado às decisões.
2. A presença/ausência de âncora de hash oficial varia entre manifestos. Onde não há âncora, o hash do documento foi calculado agora e a declaração de preservação foi confrontada com o arquivo real; a ausência reduz a rastreabilidade histórica, mas não demonstra por si só alteração.
3. O SHA-256 em officialSha256 no v115 é histórico (cfcec52a2e2a8fce98c9b5b43615e1150eb03fc16873a54dc09872e800033b2b) e não coincide com o atual/último hash conhecido. O atual coincide com cf75… e com os snapshots posteriores consultados. Nenhum controle histórico foi reescrito.
4. O estado Git anterior à criação do relatório tinha 98 entradas; 16 eram modificações rastreadas. Incluía caminhos oficiais e muitos candidatos/arquivos não rastreados. São alterações preexistentes observadas em modo leitura.
5. A existência das chaves oficiais foi separada da comparação exata de payload. Resultado da comparação dos cinco campos: 1 correspondências exatas, 42 divergências em relação à versão editorial selecionada. Nenhuma dessas comparações transforma retroativamente o controle em registro de incorporação.

## 11. Arquivo oficial

- Arquivo: www/data/verseCommentaryExtra.js
- SHA-256 atual: cf75ad647448e6011f452c5e2714ed69bfb7b546a692ab9cf799fabc71905942
- Último hash conhecido: cf75ad647448e6011f452c5e2714ed69bfb7b546a692ab9cf799fabc71905942
- Resultado: correspondente.
- Hash histórico indicado em v115: cfcec52a2e2a8fce98c9b5b43615e1150eb03fc16873a54dc09872e800033b2b; não é o hash atual.
- As 43 chaves avaliadas existem uma vez cada no texto e no objeto efetivo.
- Incorporação formal de sucessores dos Grupos 02–10 registrada: 0.
- Correspondência campo a campo entre payload oficial e estado editorial selecionado: 1/43; resultado discriminado por referência na tabela acima.

## 12. Totalizadores reconciliados

| Categoria | Total | Base de contagem |
|---|---:|---|
| Referências Classe C únicas analisadas | 43 | Uma chave por entrada ativa v114. |
| Originais mantidos e aprovados | 8 | Decisões documentadas, sem sucessor. |
| Sucessores aprovados editorialmente | 35 | Última versão aprovada conforme cadeia de controles. |
| Classe C sem decisão formal nos Grupos 02–10 | 0 | As 43 referências têm encaminhamento documentado. |
| Chaves Classe C encontradas no arquivo oficial | 43 | Presença conferida, uma declaração por chave. |
| Sucessores formalmente incorporados | 0 | Controles declaram não incorporação. |
| Payloads oficiais iguais ao estado editorial selecionado | 1 | Comparação dos cinco campos; não equivale a incorporação formal. |
| Referências Classe D pendentes | 36 | Contagem v115, fora do escopo editorial desta auditoria. |
| Falhas nos hashes/módulos/referências conferidos | 0 | Nenhuma. |

## 13. Conclusão e recomendações

A reconciliação da Classe C dos Grupos 02–10 está completa documentalmente: 43 referências únicas, 35 sucessores aprovados e 8 originais aprovados para manutenção. Os encadeamentos relevantes foram resolvidos pela decisão registrada, incluindo v3 para Atos 9:35 e Atos 13:42 e v3 para Atos 5:28 diante da ocupação histórica de v2. Não há decisão C pendente nos grupos examinados. Os 36 casos D permanecem para avaliação humana. Os sucessores continuam candidatos editoriais; não foram incorporados nesta auditoria.

Recomenda-se preservar os controles e, se houver futura incorporação, fazê-la em etapa autorizada própria, usando a versão canônica indicada, backup e comparação integral de diff/hash. Não tratar a aprovação editorial ou a simples presença de registro oficial como comprovação de incorporação.

## Limites e alterações desta execução

Nenhum candidato, sucessor, manifesto histórico ou arquivo oficial foi alterado. O único arquivo criado é este relatório. Não houve incorporação, commit, push, build, publicação ou geração de APK.
