# Regularização final — R011 e diagnóstico Git

**Projeto:** Bíblia de Estudo LS (`~/biblia-app`)<br>
**Data:** 2026-12-16<br>
**Resultado:** SHA divergente de R011 sem proveniência comprovada; referências Git atualizadas por `git fetch origin`; nenhuma integração ou publicação executada.

## 1. Preservação do estado

Antes do fetch, branch `comentarios-biblicos`, HEAD `54c20fff3320f2bc6ea7c718f504301ff385c16d`. `git status --short` tinha 128 linhas e SHA-256 `2cfedb24edadafc1cf86296677d2672f5818c20b8b193972ecb9e49e812e790d`. Após o fetch, os mesmos branch, HEAD, número de linhas e hash foram confirmados. Não havia arquivos staged. O snapshot das 112 entradas preexistentes continua íntegro; as outras 16 entradas são os JSONs da auditoria já modificados na consolidação anterior. O fetch não descartou nem alterou arquivos do working tree.

A lista integral das 112 entradas está em `/sdcard/Download/ALM1911_REVISAO_FINAL_PRE_GITHUB_20261216T132927Z/git-status-preexistente-112.txt`, SHA-256 `9be6bf7e1c7c1ea22140fe0eb877bcd8c7f3f9e9d3c9ad4b4288547162b4ba20`.

## 2. R011 — investigação dos dois SHA-256

### Fontes conferidas

- Registro de correções: `/sdcard/Download/AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_REGISTRO_CORRECOES_APLICADAS.csv`, SHA-256 `957f99b495ee7566477741f4ab77d58baa302ae6da5615844924ab6ff8ffd330`.
- Backup pré-correção `ALM1911_BACKUPS_CONSOLIDACAO_20261216T123246Z/8.json`; seu hash coincide com o manifesto de backup.
- Manifesto histórico Et17: `/data/data/com.termux/files/usr/tmp/alm1911-etapa17/corpus-manifest-final.tsv`; a linha `www/data/bible/alm1911/8.json` registra `1633205ae970238c2580804561c7ed0539d4cdfc50b4a26f315dbff5fa19a1bd`.
- Manifesto pós-correções: `/sdcard/Download/AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_MANIFESTO_67_POS_CORRECOES.tsv`; a mesma linha registra o hash pós-correção `5d00d797ce648ed7bce08258c21f416b71eb8d69d6406a2b43ec829500b29430`.
- Relatórios Et15, Et17, Et19 e Et20; adendo anterior de R011; script `finalize_report.py` da Etapa 17.
- Blob `www/data/bible/alm1911/8.json` no HEAD de referência.

### Resultado

| Valor | Resultado da conferência |
|---|---|
| `f28d1c79064b5b3b25d2e21b884399211b32435ab9f24ff8bdc92e2964e012ad` | Consta somente no campo `sha256_antes` da linha R011 do registro. Não foi encontrado como hash de outro JSON, backup ou arquivo documental/auxiliar examinado, nem em outro relatório/script consultado. Sua origem não pode ser comprovada. |
| `1633205ae970238c2580804561c7ed0539d4cdfc50b4a26f315dbff5fa19a1bd` | Hash do `8.json` pré-correção: confere com o backup, o manifesto histórico e o blob no HEAD de referência. |
| `5d00d797ce648ed7bce08258c21f416b71eb8d69d6406a2b43ec829500b29430` | Hash do `8.json` atual pós-correções: confere com o manifesto pós-correções e com o arquivo atual. |

Na linha R011, o valor de texto anterior e o novo são idênticos, e a decisão é não aplicar a proposta. O trecho de 1 Samuel 15:9 também é idêntico no backup e no arquivo atual. Não alterei o texto, o CSV histórico ou os hashes nele registrados. A divergência não permite concluir se `f28d…` era um estado intermediário, outro arquivo ou erro de anotação; **a proveniência permanece não comprovada**.

Foi criada a [errata complementar de R011](./AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_R011_ERRATA_COMPLEMENTAR.md), SHA-256 `d5bd807406905750ad4a6cf5f068dbc8a5dd50d5b718453e98a5d2595d2b969d`. Ela preserva os valores históricos e documenta a evidência sem imputar uma causa.

**Situação editorial:** `R011 — NAO_APLICADA_PENDENTE_DE_EVIDENCIA`.

## 3. Git após `git fetch origin`

A única operação Git feita nesta etapa foi `git fetch origin`, para atualizar referências remotas.

| Ref | OID após fetch | Situação |
|---|---|---|
| `comentarios-biblicos` local | `54c20fff3320f2bc6ea7c718f504301ff385c16d` | HEAD atual |
| `origin/comentarios-biblicos` | `446c1655781cb8318cbecc1cef552c8a8fa20876` | local está 1 commit à frente |
| `main` local | `54c20fff3320f2bc6ea7c718f504301ff385c16d` | igual ao HEAD atual |
| `origin/main` | `6921101d18b740fcdbb710dd391e71bb5da3feea` | 1 commit à frente de `main` local |

- Merge-base entre local e remoto de `comentarios-biblicos`: `446c1655781cb8318cbecc1cef552c8a8fa20876`.
- Merge-base entre `main` local e `origin/main`: `54c20fff3320f2bc6ea7c718f504301ff385c16d`.
- Merge-base entre `comentarios-biblicos` local e `origin/main`: `54c20fff3320f2bc6ea7c718f504301ff385c16d`.
- `comentarios-biblicos` local tem um commit exclusivo: merge `54c20fff` (“Merge pull request #13…”); `origin/comentarios-biblicos` não tem commit exclusivo.
- `origin/main` tem um commit exclusivo: `6921101d` (“docs: atualizar politica de privacidade”); `main` local não tem commit exclusivo.
- A diferença de árvore entre a ponta local de `comentarios-biblicos` e `origin/main` é `www/privacidade.html`. Esse caminho também aparece modificado no working tree preexistente; ele está fora da seleção Almeida e deve permanecer fora. Uma sincronização que tente integrar `main` com o working tree sujo exige cuidado, mas não foi feita.
- Não foi identificado conflito entre os caminhos dos 16 JSONs Almeida e o commit exclusivo de `origin/main`.
- PRs abertos consultados: #2–#8 e #10–#12, todos Dependabot. Não há PR aberto para esta auditoria.

Não houve merge, rebase, cherry-pick, commit, push, abertura de PR ou deploy.

## 4. Lista seletiva proposta para publicação futura

### Dados autorizados da auditoria

1. `www/data/bible/alm1911/0.json`
2. `www/data/bible/alm1911/1.json`
3. `www/data/bible/alm1911/3.json`
4. `www/data/bible/alm1911/4.json`
5. `www/data/bible/alm1911/5.json`
6. `www/data/bible/alm1911/6.json`
7. `www/data/bible/alm1911/8.json`
8. `www/data/bible/alm1911/9.json`
9. `www/data/bible/alm1911/10.json`
10. `www/data/bible/alm1911/12.json`
11. `www/data/bible/alm1911/13.json`
12. `www/data/bible/alm1911/16.json`
13. `www/data/bible/alm1911/17.json`
14. `www/data/bible/alm1911/23.json`
15. `www/data/bible/alm1911/39.json`
16. `www/data/bible/alm1911/63.json`

### Documentos propostos para revisão de versionamento

Os documentos seguintes estão em Downloads, fora do repositório, e ainda não foram adicionados nem staged. A inclusão depende de decisão expressa e cópia deliberada para caminhos versionáveis:

- `AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_REGISTRO_GERAL_ETAPAS_1_20.md`
- `AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_MATRIZ_GERAL_54.csv`
- `AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_CONSOLIDACAO_E_CORRECOES.md`
- `AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_R011_ERRATA_COMPLEMENTAR.md`
- `AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_R011_GIT_FINAL.md`

Nenhum dos 112 itens preexistentes, arquivo da aplicação, Android, áudio, autenticação, teste ou arquivo temporário deve ser incluído. A lista exata das 112 entradas preservadas está no snapshot indicado na seção 1.

## 5. Pendências para eventual PR

1. Decidir se a errata e os demais documentos de Downloads serão versionados.
2. Rever os 16 JSONs e o diff semântico antes de autorizar staging seletivo.
3. Manter R011 sem correção textual enquanto a leitura não tiver evidência suficiente; a origem do hash `f28d…` não foi provada.
4. Planejar a relação da branch com o commit de política de privacidade em `origin/main`, sem incorporar a alteração local preexistente de `www/privacidade.html`.
5. Só após autorização separar os arquivos selecionados, preparar eventual PR e revisar seu diff. Esta etapa não preparou staging.

**Confirmação:** nenhuma alteração preexistente foi descartada; a saída integral de status manteve 128 linhas e hash idêntico antes/depois do fetch. Nenhum texto bíblico foi alterado nesta etapa. Aguardo autorização antes de staging, commit, PR, merge, push ou publicação.
