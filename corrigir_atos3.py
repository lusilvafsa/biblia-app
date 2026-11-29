import re
import difflib
import hashlib
import subprocess
from pathlib import Path

arquivo = Path("www/data/verseCommentaryExtra.js")
candidato = Path("www/data/.verseCommentaryExtra.atos3.candidate.mjs")

traducoes = {
    "43-2-0": "Pedro e João sobem ao templo à hora habitual da oração da tarde.",
    "43-2-1": "Um homem que não podia andar desde o nascimento era levado regularmente para perto da Porta Formosa, onde pedia ajuda aos que entravam no templo.",
    "43-2-2": "Ao se aproximarem do templo, o homem pede esmolas a Pedro e João.",
    "43-2-3": "Antes de responder ao pedido, Pedro pede ao homem que olhe para eles.",
    "43-2-4": "O homem presta atenção em Pedro e João, esperando receber alguma coisa deles.",
    "43-2-5": "Pedro oferece o que tem, invocando a autoridade de Jesus, e ordena ao homem que ande.",
    "43-2-6": "Pedro segura o homem pela mão, e seus pés e tornozelos recebem força.",
    "43-2-7": "O homem se levanta, começa a andar, entra no templo e louva a Deus.",
    "43-2-8": "As pessoas o veem andando e louvando a Deus.",
    "43-2-9": "Aqueles que o reconhecem como o antigo mendigo ficam admirados com sua cura.",
    "43-2-10": "O homem permanece junto de Pedro e João, e uma multidão se reúne no Pórtico de Salomão.",
    "43-2-11": "Pedro orienta a multidão a não atribuir a cura ao poder ou à santidade dos próprios apóstolos.",
    "43-2-12": "Pedro anuncia que o Deus de Israel glorificou Jesus, a quem os presentes e seus líderes entregaram a Pilatos.",
    "43-2-13": "Pedro contrasta a rejeição de Jesus com o pedido da multidão pela libertação de um assassino.",
    "43-2-14": "Pedro apresenta Jesus como o Príncipe da vida, ressuscitado por Deus, e afirma que os apóstolos são testemunhas desse acontecimento.",
    "43-2-15": "Pedro afirma que a confiança no nome de Jesus trouxe força ao homem conhecido por todos os presentes.",
    "43-2-16": "Pedro reconhece que o povo e seus líderes agiram sem compreender plenamente o significado de suas ações.",
    "43-2-17": "Pedro explica que o sofrimento de Jesus fazia parte daquilo que Deus havia anunciado por meio dos profetas.",
    "43-2-18": "Pedro chama os ouvintes a se voltarem para Deus, para que seus pecados sejam perdoados e venham tempos de refrigério.",
    "43-2-19": "Pedro anuncia que Deus enviará o Messias que já havia sido anunciado aos ouvintes.",
    "43-2-20": "Pedro afirma que Jesus permanecerá no céu até o tempo da restauração anunciado pelos profetas.",
    "43-2-21": "Pedro cita a promessa de Moisés de que Deus levantaria, dentre o próprio povo, um profeta cujas palavras deveriam ser ouvidas.",
    "43-2-22": "Pedro adverte que quem não ouvir o profeta prometido será eliminado do meio do povo.",
    "43-2-23": "Pedro afirma que os profetas posteriores, começando por Samuel, também anunciaram os acontecimentos daqueles dias.",
    "43-2-24": "Pedro se dirige aos ouvintes como herdeiros dos profetas e da aliança, recordando a promessa de Deus a Abraão de abençoar todas as nações por meio de sua descendência.",
    "43-2-25": "Pedro afirma que Deus enviou Jesus primeiro ao seu povo, para abençoá-lo e conduzir cada pessoa a abandonar suas práticas más."
}

original = arquivo.read_text(encoding="utf-8")
hash_original = hashlib.sha256(original.encode("utf-8")).hexdigest()

padrao_chave = re.compile(r"(?m)^\s*'(\d+-\d+-\d+)'\s*:\s*\{")
todos_matches = list(padrao_chave.finditer(original))
esperadas = [f"43-2-{i}" for i in range(26)]
matches = [m for m in todos_matches if m.group(1) in esperadas]

if len(matches) != 26:
    raise SystemExit(
        f"ABORTADO: esperados 26 registros de Atos 3; encontrados {len(matches)}."
    )

chaves = [m.group(1) for m in matches]

if chaves != esperadas:
    raise SystemExit("ABORTADO: sequência de chaves diferente da esperada.")

def js_string(valor):
    return "'" + valor.replace("\\", "\\\\").replace("'", "\\'").replace("\n", "\\n") + "'"

resultado = original
alteradas = []

# Trabalhar de trás para frente mantém válidas as posições dos blocos.
for i in range(len(matches) - 1, -1, -1):
    match = matches[i]
    chave = match.group(1)
    inicio = match.start()
    proximas = [m.start() for m in todos_matches if m.start() > inicio]
    fim = min(proximas) if proximas else len(original)
    bloco = original[inicio:fim]

    campo = re.compile(
        r"(\bexplicacao\s*:\s*)'((?:\\.|[^'\\])*)'",
        re.DOTALL
    )
    encontrados = list(campo.finditer(bloco))

    if len(encontrados) != 1:
        raise SystemExit(
            f"ABORTADO: {chave} possui {len(encontrados)} campos explicacao."
        )

    novo_bloco = campo.sub(
        lambda m: m.group(1) + js_string(traducoes[chave]),
        bloco,
        count=1
    )

    if novo_bloco != bloco:
        alteradas.append(chave)

    resultado = resultado[:inicio] + novo_bloco + resultado[fim:]

if len(alteradas) != 26:
    raise SystemExit(
        f"ABORTADO: somente {len(alteradas)} explicações seriam alteradas."
    )

# Verificar que os campos fora do escopo permanecem literalmente iguais.
def extrair_campos(texto):
    saida = {}
    encontrados = list(padrao_chave.finditer(texto))
    for i, m in enumerate(encontrados):
        chave = m.group(1)
        if chave not in esperadas:
            continue
        fim = encontrados[i + 1].start() if i + 1 < len(encontrados) else len(texto)
        bloco = texto[m.start():fim]
        for nome in ("contexto", "aplicacao", "conceitos"):
            campo = re.search(
                rf"\b{nome}\s*:\s*(['\"])((?:\\.|(?!\1).)*)\1",
                bloco,
                re.DOTALL
            )
            if not campo:
                raise SystemExit(f"ABORTADO: campo {nome} ausente em {chave}.")
            saida[(chave, nome)] = campo.group(2)
    return saida

if extrair_campos(original) != extrair_campos(resultado):
    raise SystemExit("ABORTADO: algum contexto, aplicação ou conceito foi alterado.")

# Confirmar que o original não mudou durante a preparação.
if hashlib.sha256(arquivo.read_bytes()).hexdigest() != hash_original:
    raise SystemExit("ABORTADO: o arquivo original mudou durante a preparação.")

candidato.write_text(resultado, encoding="utf-8")

verificacao = subprocess.run(
    ["node", "--input-type=module", "--check"],
    input=resultado,
    text=True,
    capture_output=True
)

print("=== PREPARAÇÃO DE ATOS 3 ===")
print(f"Registros verificados: {len(matches)}")
print(f"Explicações preparadas: {len(alteradas)}")
print("Contextos alterados: 0")
print("Aplicações alteradas: 0")
print("Conceitos alterados: 0")
print(f"Sintaxe JavaScript: {'VÁLIDA' if verificacao.returncode == 0 else 'INVÁLIDA'}")
print(f"Candidato: {candidato}")

if verificacao.returncode != 0:
    print(verificacao.stderr)
    candidato.unlink(missing_ok=True)
    raise SystemExit("Candidato descartado devido a erro de sintaxe.")

print("\n=== DIFERENÇAS PROPOSTAS ===")
diff = difflib.unified_diff(
    original.splitlines(),
    resultado.splitlines(),
    fromfile="ORIGINAL (não modificado)",
    tofile="CANDIDATO ATOS 3",
    lineterm=""
)
print("\n".join(diff))

print("\n=== RESULTADO ===")
print("Preparação concluída. O arquivo original NÃO foi modificado.")
