# Lote 0046 — auditoria e recuperação

## Estado reconciliado

- Estudos novos produzidos: **40**; candidatos validados: **40**.
- Total real: **1.450/2.016**; restantes: **566**. O nome `progresso-1490.json` não corresponde a um arquivo existente. A soma verificável é retomada 0045 (1.410) + lote 0046 (40) = 1.450; `progresso-1450.json` confirma o valor e indica o próximo título.
- Chaves: 41-1-7 até 41-8-27, 40 chaves distintas e contíguas na sequência oficial. Último estudo: Lucas 9:28–36 — A Transfiguração (`41-8-27`). Próximo: Lucas 9:37–45 — A Cura de um Menino Endemoninhado (`41-8-36`).
- Lucas: 48/124 estudos concluídos; 76 restantes no livro. Livros completamente concluídos continuam em **40**.

## Validação e entregas

Todos os 40 candidatos têm registro de validação com código 0, sem erros nem avisos. Uma auditoria adicional verificou chaves únicas, identificação e intervalo do inventário, texto ACF completo, sintaxe ES Module, referências e integridade dos quatro estudos originais protegidos. Não há candidatos sem Markdown, lacunas, duplicações ou capítulo exportado ausente do manifesto.

Foram recuperados e copiados **8 Markdown de capítulo**: capítulos 2–8 completos; capítulo 9 parcial, com 5 de 9 títulos. O capítulo 2 completo contém quatro estudos, incluindo `41-1-0`, já produzido antes; o arquivo parcial anterior foi preservado sem alteração. Também foram copiados o relatório de exportação, o manifesto dos Markdown e o índice. Total: 11 arquivos em `/storage/emulated/0/Download/estudos-titulos-biblia/lucas/lote-0046`. Todos os SHA-256 das cópias coincidem com as fontes.

Manifesto de capítulos original: `lucas/markdown-lote-0046/hashes-markdown-lote-0046.sha256`, **SHA-256 `2f049cec3f222913809417aed91e4cd0ab1106dc13f6da9a848cbd34f50dbba8`**, nove entradas; `sha256sum -c` confirmou todas. Manifesto abrangente de recuperação: `controle/HASHES-LOTE-0046-recuperacao-0001.sha256`, SHA-256 `e6680594b29c90aac5712d7d2c68db6be6d4ff6da2cf3ea7b471efa9c98795e0`.

## Diagnóstico das falhas

Os comandos `sha256sum ../../www/...` foram executados na raiz técnica da produção. Esse caminho subia dois níveis e apontava para fora do aplicativo; o caminho correto, a partir dali, seria `../www/...`. Os hashes foram refeitos a partir da raiz real do projeto.

Uma chamada Node tentou `require('../../scripts/title-studies/core.cjs')` a partir da raiz técnica, mas o caminho correto era `../scripts/title-studies/core.cjs`. A mensagem integral e a posição `[stdin]:1:132` estão em `ocorrencia-lote0046-recuperacao-0001.json`. Outra chamada de auditoria, a partir de `controle/`, prefixou indevidamente `controle/` aos nomes e recebeu ENOENT em `[stdin]:3:189`; as chamadas posteriores corrigiram os caminhos.

O `Bad Request` não aparece no stderr nem nos registros de execução preservados. Não há evidência suficiente para atribuir uma causa precisa ou um payload; portanto, o relatório não especula. O estado do disco demonstra que não houve perda dos candidatos nem do manifesto.

## Integridade oficial


Na conferência final, um comando adicional usou `www/...` enquanto ainda estava na raiz técnica e repetiu `No such file or directory`; a ocorrência foi registrada. A correção foi usar `../www/...` a partir desse diretório, resultando nos três hashes correspondentes à retomada.

Os hashes coincidem com `RETOMADA-0045.json`: `www/data/titleStudies.js` `d0b374424a9138f76fd897190fc47bd34574df271ec3a5454fee5b0ee82b44d7`; `www/data/verseCommentaryExtra.js` `81097e2936c3963459d51129fd261ff8db016321348064bfa98ad3c9385e86b2`; `www/js/features/bible/reader.js` `6fdafcf5abe8a37d9f41fdf44d7fdf8c5f217af64f469ef14c1de74839419daa`. A divergência paralela autorizada de Atos 6 foi preservada; nada foi restaurado ou alterado. Nenhum arquivo oficial foi modificado.

Revisão editorial segue pendente. Sem incorporação, Git, publicação, build ou APK.
