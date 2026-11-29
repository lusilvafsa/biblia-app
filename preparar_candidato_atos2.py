import json
import re
import hashlib
import shutil
import subprocess
from pathlib import Path
from datetime import datetime

ORIGINAL = Path("www/data/verseCommentaryExtra.js")
DADOS = Path("atos2_20_33_aprovado.json")
CANDIDATO = Path("www/data/.verseCommentaryExtra.atos2.20-33.candidate.mjs")

SHA_ESPERADO = "7d601cfc7581b9dfbc5ee9ba8bce7c682279673e46b214c7c7babd9c78861033"

def sha256(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

if not ORIGINAL.exists() or not DADOS.exists():
    raise SystemExit("ERRO: original ou arquivo de dados não encontrado.")

if sha256(ORIGINAL) != SHA_ESPERADO:
    raise SystemExit("PARADA: o original mudou desde a inspeção.")

if CANDIDATO.exists():
    raise SystemExit("PARADA: o novo caminho do candidato já existe.")

dados = json.loads(DADOS.read_text(encoding="utf-8"))

chaves = [f"43-1-{n}" for n in range(19, 33)]
campos = ["explicacao", "contexto", "aplicacao", "conceitos"]

if set(dados) != set(chaves):
    raise SystemExit("ERRO: conjunto de chaves incompleto ou inesperado.")

for chave in chaves:
    if set(dados[chave]) != set(campos):
        raise SystemExit(f"ERRO: campos incorretos em {chave}.")
    if any(not isinstance(dados[chave][c], str) or not dados[chave][c].strip()
           for c in campos):
        raise SystemExit(f"ERRO: campo vazio em {chave}.")

texto = ORIGINAL.read_text(encoding="utf-8")

padrao_chave = re.compile(
    r"(?m)^[ \t]*['\"](43-1-\d+)['\"][ \t]*:[ \t]*\{"
)
ocorrencias = {}
for m in padrao_chave.finditer(texto):
    ocorrencias.setdefault(m.group(1), []).append(m)

for chave in chaves:
    if len(ocorrencias.get(chave, [])) != 1:
        raise SystemExit(f"ERRO: {chave} não aparece exatamente uma vez.")

substituicoes = []

for chave in chaves:
    inicio = ocorrencias[chave][0].start()
    proximas = [
        m.start() for lista in ocorrencias.values()
        for m in lista if m.start() > inicio
    ]
    fim = min(proximas) if proximas else len(texto)
    trecho = texto[inicio:fim]

    for campo in campos:
        padrao = re.compile(
            r"(?m)^([ \t]*" + re.escape(campo) +
            r"[ \t]*:[ \t]*)(?:'(?:\\.|[^'\\])*'|\"(?:\\.|[^\"\\])*\")"
        )
        encontrados = list(padrao.finditer(trecho))
        if len(encontrados) != 1:
            raise SystemExit(
                f"ERRO: {chave}.{campo}: encontrado(s) {len(encontrados)}."
            )

        m = encontrados[0]
        novo_valor = json.dumps(dados[chave][campo], ensure_ascii=False)
        substituicoes.append(
            (inicio + m.start(), inicio + m.end(), m.group(1) + novo_valor)
        )

for inicio, fim, novo in sorted(substituicoes, reverse=True):
    texto = texto[:inicio] + novo + texto[fim:]

tmp = CANDIDATO.with_name(CANDIDATO.name + ".tmp.mjs")
if tmp.exists():
    raise SystemExit("PARADA: arquivo temporário já existe.")

tmp.write_text(texto, encoding="utf-8")

try:
    subprocess.run(["node", "--check", str(tmp)], check=True)
except Exception:
    tmp.unlink(missing_ok=True)
    raise SystemExit("ERRO: sintaxe inválida; candidato final não criado.")

for chave in chaves:
    if texto.count("'" + chave + "'") + texto.count('"' + chave + '"') != 1:
        tmp.unlink(missing_ok=True)
        raise SystemExit(f"ERRO na verificação final da chave {chave}.")

for chave in chaves:
    for campo in campos:
        valor = json.dumps(dados[chave][campo], ensure_ascii=False)
        if valor not in texto:
            tmp.unlink(missing_ok=True)
            raise SystemExit(f"ERRO no conteúdo: {chave}.{campo}.")

if sha256(ORIGINAL) != SHA_ESPERADO:
    tmp.unlink(missing_ok=True)
    raise SystemExit("PARADA: o original mudou durante o processo.")

sufixo = datetime.now().strftime("%Y%m%d_%H%M%S")
backup = Path(str(ORIGINAL) + ".backup_atos2_20_33_" + sufixo)

if backup.exists():
    tmp.unlink(missing_ok=True)
    raise SystemExit("PARADA: nome de backup já existe.")

shutil.copy2(ORIGINAL, backup)

if sha256(backup) != SHA_ESPERADO:
    tmp.unlink(missing_ok=True)
    backup.unlink(missing_ok=True)
    raise SystemExit("ERRO: backup não corresponde ao original.")

tmp.replace(CANDIDATO)

if sha256(ORIGINAL) != SHA_ESPERADO:
    raise SystemExit("ALERTA: hash do original mudou inesperadamente.")

print("\n=== PREPARAÇÃO CONCLUÍDA ===")
print("Backup:", backup)
print("Candidato:", CANDIDATO)
print("Registros:", len(chaves))
print("Campos corrigidos:", len(substituicoes))
print("SHA256 original:", sha256(ORIGINAL))
print("SHA256 backup:  ", sha256(backup))
print("SHA256 candidato:", sha256(CANDIDATO))
print("Node --check: aprovado")
print("Original preservado: SIM")
print("Arquivo original substituído: NÃO")
