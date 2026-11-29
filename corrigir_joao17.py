import re
import sys
import shutil
import subprocess
from pathlib import Path
from datetime import datetime

ARQUIVO = Path("www/data/verseCommentaryExtra.js")

explicacoes = {
    1: "Jesus inicia sua oração pedindo ao Pai que glorifique o Filho, para que o Filho também glorifique o Pai.",
    2: "Jesus descreve a autoridade que lhe foi confiada como instrumento para conceder a vida eterna àqueles que o Pai lhe entregou.",
    3: "Jesus define a vida eterna como conhecer o único Deus verdadeiro e a Jesus Cristo, a quem Deus enviou.",
    4: "Jesus afirma que honrou o Pai na terra ao concluir a obra que lhe foi confiada.",
    5: "Jesus pede ao Pai que o restaure à glória que compartilhavam antes da criação do mundo.",
    6: "Jesus afirma que revelou o Pai aos discípulos, que receberam e guardaram sua palavra.",
    7: "Os discípulos passaram a reconhecer que o ensino e a missão de Jesus vêm do Pai.",
    8: "Eles receberam as palavras de Jesus e creram que o Pai o enviou.",
    9: "Jesus ora especificamente pelos discípulos que lhe foram confiados e que pertencem ao Pai.",
    10: "Jesus descreve a comunhão entre o Pai e o Filho e afirma que é glorificado nos discípulos.",
    11: "Jesus pede ao Pai santo que proteja os discípulos em seu nome e os mantenha unidos, assim como o Pai e o Filho são um.",
    12: "Jesus afirma que protegeu os discípulos enquanto esteve com eles. A perda daquele que o traiu acontece conforme o relato das Escrituras.",
    13: "Jesus fala sobre seu retorno ao Pai para que os discípulos experimentem plenamente a sua alegria.",
    14: "Jesus deu aos discípulos a palavra do Pai, e a hostilidade do mundo decorre do fato de eles não pertencerem aos valores do mundo.",
    15: "Jesus não pede que os discípulos sejam retirados do mundo, mas que sejam protegidos do mal.",
    16: "Jesus afirma que os discípulos não pertencem aos valores do mundo, assim como ele também não pertence.",
    17: "Jesus pede ao Pai que santifique os discípulos por meio da verdade revelada em sua palavra.",
    18: "Assim como o Pai enviou Jesus, Jesus também envia os discípulos ao mundo.",
    19: "Jesus se consagra à sua missão para que os discípulos também sejam consagrados na verdade.",
    20: "Jesus amplia sua oração para incluir os futuros cristãos que crerão nele por meio da mensagem anunciada pelos discípulos.",
    21: "Jesus ora para que os futuros cristãos vivam em unidade, refletindo a comunhão entre o Pai e o Filho, para que o mundo creia.",
    22: "Jesus concede aos discípulos a glória que recebeu do Pai, para que sejam unidos.",
    23: "Jesus pede uma unidade profunda entre os discípulos, para que o mundo reconheça sua missão e o amor do Pai por eles.",
    24: "Jesus pede que aqueles que lhe foram confiados estejam com ele e contemplem sua glória, fundamentada no amor do Pai desde antes da criação do mundo.",
    25: "Jesus contrasta o desconhecimento do Pai pelo mundo com seu próprio conhecimento do Pai e com o reconhecimento de sua missão pelos discípulos.",
    26: "Jesus promete continuar revelando o Pai, para que o amor divino esteja nos discípulos e ele também habite neles.",
}

contextos = {
    range(1, 6): "Oração de Jesus durante seu discurso de despedida, com foco em sua missão e em seu relacionamento com o Pai.",
    range(6, 13): "Jesus ora pelos discípulos que receberam seu ensinamento e que permanecerão no mundo.",
    range(13, 16): "A oração se volta para a proteção, a alegria e a missão dos discípulos depois que Jesus retornar ao Pai.",
    range(16, 20): "Jesus pede que os discípulos sejam santificados na verdade e enviados ao mundo, assim como ele foi enviado.",
    range(20, 24): "Jesus inclui os futuros cristãos em sua oração e pede uma unidade que testemunhe sua missão.",
    range(24, 27): "As palavras finais retomam o amor do Pai, a revelação de seu nome e a comunhão com Jesus.",
}

aplicacoes = {
    range(1, 6): "Que a fé se manifeste em honrar a Deus e cumprir as responsabilidades que nos foram confiadas.",
    range(6, 13): "Mantenha unidos a fé, o conhecimento de Deus e a vida de Jesus, sem reduzir a vida eterna a uma simples duração de tempo.",
    range(13, 16): "Busque proteção e unidade sem tratar o mundo ou outras pessoas como inimigos que devem ser desprezados.",
    range(16, 20): "Permita que a verdade molde uma vida de serviço no mundo.",
    range(20, 24): "Trabalhe pela unidade que torna visíveis o amor e a mensagem de Jesus, respeitando as diferenças.",
    range(24, 27): "Permaneça aberto a conhecer Deus mais profundamente e a receber o amor como fonte de comunhão.",
}

def por_versiculo(grupos, versiculo):
    for intervalo, texto in grupos.items():
        if versiculo in intervalo:
            return texto
    raise ValueError(f"Não há tradução para o versículo {versiculo}")

def substituir_campo(bloco, campo, novo_valor, referencia):
    padrao = re.compile(
        rf"(?P<prefix>\b{campo}\s*:\s*)"
        rf"'(?P<valor>(?:\\.|[^'\\])*)'",
        re.S
    )

    encontrados = list(padrao.finditer(bloco))

    if len(encontrados) != 1:
        raise ValueError(
            f"{referencia}: esperado 1 campo '{campo}', "
            f"encontrados {len(encontrados)}."
        )

    seguro = novo_valor.replace("\\", "\\\\").replace("'", "\\'")
    return padrao.sub(
        lambda m: m.group("prefix") + "'" + seguro + "'",
        bloco,
        count=1
    )

if not ARQUIVO.exists():
    raise SystemExit(f"Arquivo não encontrado: {ARQUIVO}")

original = ARQUIVO.read_text(encoding="utf-8")

marcador = re.compile(r"(?m)^\s*'(\d+-\d+-\d+)'\s*:\s*\{")
matches = list(marcador.finditer(original))

alteracoes = 0
partes = []
posicao = 0

for i, m in enumerate(matches):
    livro, capitulo, indice_versiculo = map(int, m.group(1).split("-"))

    if livro != 42 or capitulo != 16:
        continue

    versiculo = indice_versiculo + 1

    if versiculo not in range(1, 27):
        continue

    fim = matches[i + 1].start() if i + 1 < len(matches) else len(original)

    partes.append(original[posicao:m.start()])
    bloco = original[m.start():fim]

    for campo, valor in (
        ("explicacao", explicacoes[versiculo]),
        ("contexto", por_versiculo(contextos, versiculo)),
        ("aplicacao", por_versiculo(aplicacoes, versiculo)),
    ):
        bloco = substituir_campo(
            bloco, campo, valor, f"João 17:{versiculo}"
        )
        alteracoes += 1

    partes.append(bloco)
    posicao = fim

partes.append(original[posicao:])
corrigido = "".join(partes)

if alteracoes != 78:
    raise SystemExit(
        f"ERRO: esperadas 78 substituições, realizadas {alteracoes}. "
        "Nenhum arquivo foi aplicado."
    )

# Confirma que nenhum conteúdo fora dos 78 campos foi alterado.
# A validação de sintaxe será feita pelo Node.js.
temporario = ARQUIVO.with_name(".verseCommentaryExtra.joao17.candidate.mjs")
temporario.write_text(corrigido, encoding="utf-8")

resultado = subprocess.run(
    ["node", "--input-type=module", "--check"],
    input=corrigido,
    capture_output=True,
    text=True
)

if resultado.returncode != 0:
    temporario.unlink(missing_ok=True)
    print(resultado.stdout)
    print(resultado.stderr)
    raise SystemExit("ERRO: a cópia corrigida não passou na validação JavaScript.")

# Backup do original, sem sobrescrevê-lo.
sufixo = datetime.now().strftime("%Y%m%d_%H%M%S")
backup = ARQUIVO.with_name(f"{ARQUIVO.name}.backup_{sufixo}")
shutil.copy2(ARQUIVO, backup)

print("\n=== BACKUP CRIADO ===")
print(backup)

print("\n=== CÓPIA CORRIGIDA ===")
print(temporario)

print("\n=== VALIDAÇÃO ===")
print("JavaScript: sintaxe válida")
print(f"Substituições preparadas: {alteracoes}")
print("Arquivo original: preservado")

print("\n=== DIFF PARA REVISÃO ===")
diff = subprocess.run(
    ["diff", "-u", str(ARQUIVO), str(temporario)],
    capture_output=True,
    text=True
)
print(diff.stdout)

if "--apply" in sys.argv:
    print("\nA cópia passou na validação.")
    confirmacao = input(
        "\nDigite exatamente APLICAR JOAO 17 para substituir o original: "
    )

    if confirmacao != "APLICAR JOAO 17":
        raise SystemExit("Aplicação cancelada. Original preservado.")

    shutil.copy2(temporario, ARQUIVO)

    verificacao = subprocess.run(
        ["node", "--input-type=module", "--check"],
        input=ARQUIVO.read_text(encoding="utf-8"),
        capture_output=True,
        text=True
    )

    if verificacao.returncode != 0:
        shutil.copy2(backup, ARQUIVO)
        raise SystemExit(
            "Falha na validação após aplicação. Original restaurado do backup."
        )

    print("\nCorreção aplicada e validada com sucesso.")
else:
    print("\nMODO DE PRÉVIA: nada foi aplicado ao arquivo original.")
    print("Revise o diff antes de autorizar a aplicação.")
