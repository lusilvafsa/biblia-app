#!/data/data/com.termux/files/usr/bin/bash

set -Eeuo pipefail
cd "$HOME/biblia-app"

REPO="lusilvafsa/biblia-app"
APK="android/app/build/outputs/apk/debug/app-debug.apk"
DEST="/sdcard/Download/BibliaDeEstudoLS.apk"
TEMP="$(mktemp -d)"
cp android/app/build.gradle "$TEMP/build.gradle"
cp www/js/version.js "$TEMP/version.js"

restaurar() {
  cp "$TEMP/build.gradle" android/app/build.gradle
  cp "$TEMP/version.js" www/js/version.js
  echo "Configurações locais anteriores restauradas."
  rm -rf "$TEMP"
}
trap restaurar EXIT

echo "=== VERIFICANDO AMBIENTE ==="

command -v gh >/dev/null || { echo "GitHub CLI não encontrado."; exit 1; }
gh auth status
gh auth status >/dev/null 2>&1 || { echo "Autenticação GitHub necessária."; exit 1; }

git diff --quiet || { echo "Há alterações rastreadas sem commit. Faça o commit antes."; exit 1; }
git diff --cached --quiet || { echo "Há arquivos preparados no Git. Resolva antes."; exit 1; }

git fetch origin
HEAD_LOCAL="$(git rev-parse HEAD)"
HEAD_MAIN="$(git rev-parse origin/main)"

[ "$HEAD_LOCAL" = "$HEAD_MAIN" ] || {
  echo "O código local não corresponde à main remota."
  echo "Envie seus commits para main antes de publicar."
  exit 1
}

APP_VERSION="$(node -p "require('./package.json').version")"

echo
echo "=== CALCULANDO PRÓXIMO BUILD ==="

RELEASES="$(gh release list --repo "$REPO" --limit 1000 --json tagName)"

NEXT_BUILD="$(printf '%s' "$RELEASES" | APP_VERSION="$APP_VERSION" node -e '
let input = "";
process.stdin.on("data", d => input += d);
process.stdin.on("end", () => {
  const version = process.env.APP_VERSION;
  const prefix = `v${version}-build.`;
  const numbers = JSON.parse(input)
    .map(r => r.tagName)
    .filter(t => t.startsWith(prefix))
    .map(t => Number(t.slice(prefix.length)))
    .filter(Number.isSafeInteger);
  console.log(Math.max(0, ...numbers) + 1);
});
')"

RELEASE_COUNT="$(printf '%s' "$RELEASES" | node -e '
let input = "";
process.stdin.on("data", d => input += d);
process.stdin.on("end", () => console.log(JSON.parse(input).length));
')"

NEXT_VERSION_CODE=$((RELEASE_COUNT + 2))

TAG="v${APP_VERSION}-build.${NEXT_BUILD}"

if gh release view "$TAG" --repo "$REPO" >/dev/null 2>&1; then
  echo "A Release $TAG já existe. Publicação cancelada."
  exit 1
fi

echo "Versão: $APP_VERSION"
echo "Build: $NEXT_BUILD"
echo "Tag: $TAG"

echo
echo "=== ATUALIZANDO VERSION CODE ANDROID ==="

python3 - "$NEXT_VERSION_CODE" android/app/build.gradle <<'PY'
import re
import sys
from pathlib import Path

novo = int(sys.argv[1])
arquivo = Path(sys.argv[2])
texto = arquivo.read_text(encoding="utf-8")

match = re.search(r'(?m)^(\s*versionCode\s+)(\d+)', texto)
if not match:
    raise SystemExit("Não foi possível localizar versionCode.")

atual = int(match.group(2))

texto = texto[:match.start()] + match.group(1) + str(novo) + texto[match.end():]
arquivo.write_text(texto, encoding="utf-8")
print(f"versionCode: {atual} -> {novo}")
PY

echo
echo "=== ATUALIZANDO VERSÃO INTERNA ==="

APP_VERSION="$APP_VERSION" NEXT_BUILD="$NEXT_BUILD" node --input-type=module <<'NODE'
import fs from 'node:fs';

const version = process.env.APP_VERSION;
const build = process.env.NEXT_BUILD;
const date = new Date().toLocaleDateString('pt-BR', {
  timeZone: 'America/Sao_Paulo'
});

const content = `// Gerado automaticamente por publicar_apk.sh.
export const APP_VERSION = '${version}';
export const APP_BUILD = '${build}';
export const APP_DATE = '${date}';
`;

fs.writeFileSync('www/js/version.js', content);
console.log(`Versão ${version} | build ${build} | ${date}`);
NODE

echo
echo "=== VERIFICANDO JAVASCRIPT ==="

while IFS= read -r -d '' file; do
  node --check --input-type=module < "$file" || {
    echo "Erro de sintaxe: $file"
    exit 1
  }
done < <(find www/js -type f -name '*.js' -print0)

echo "SINTAXE OK"

python3 verificar_imports.py

echo
echo "=== SINCRONIZANDO ANDROID ==="
npx cap sync android

echo
echo "=== COMPILANDO APK ==="
(
  cd android
  ./gradlew assembleDebug
)

[ -s "$APK" ] || { echo "APK não encontrado ou vazio."; exit 1; }

echo
echo "=== VALIDANDO VERSÃO DO APK ==="
command -v aapt >/dev/null || { echo "Ferramenta aapt não encontrada."; exit 1; }

BADGING="$(aapt dump badging "$APK")"
echo "$BADGING" | grep -F "versionCode='$NEXT_VERSION_CODE' versionName='$APP_VERSION'" || {
  echo "A versão interna do APK não corresponde à publicação."
  exit 1
}

echo
echo "=== VALIDANDO ASSINATURA ==="
apksigner verify --verbose "$APK"

mkdir -p "$(dirname "$DEST")"
cp "$APK" "$DEST"

echo
echo "=== PUBLICANDO NO GITHUB ==="
gh release create "$TAG" "$DEST" \
  --repo "$REPO" \
  --target main \
  --title "Bíblia de Estudo LS ${APP_VERSION} (Build ${NEXT_BUILD})" \
  --notes "Nova versão do Bíblia de Estudo LS.

Versão: ${APP_VERSION}
Build: ${NEXT_BUILD}
APK validado e assinado."

echo
echo "======================================"
echo "PUBLICAÇÃO CONCLUÍDA!"
echo "Release: https://github.com/${REPO}/releases/tag/${TAG}"
echo "Download: https://github.com/${REPO}/releases/latest/download/BibliaDeEstudoLS.apk"
echo "APK local: ${DEST}"
echo "======================================"
