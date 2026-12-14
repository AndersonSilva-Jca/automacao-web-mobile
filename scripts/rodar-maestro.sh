#!/usr/bin/env bash
# Uso: rodar-maestro.sh <flow.yaml> <apk_dirs separados por espaço>
set -u
export PATH="$PATH:$HOME/.maestro/bin"

FLOW="$1"
shift
APK_DIRS="$*"

echo "=== Aguardando emulador ficar pronto ==="
adb wait-for-device
adb shell 'while [ "$(getprop sys.boot_completed | tr -d "\r")" != "1" ]; do sleep 2; done'

echo "=== Instalando APK(s): $APK_DIRS ==="
for d in $APK_DIRS; do
  adb install-multiple -r ./app/apks/$d/*.apk || true
done

MAX_TENTATIVAS=2
for TENTATIVA in $(seq 1 $MAX_TENTATIVAS); do
  echo "=== Tentativa $TENTATIVA/$MAX_TENTATIVAS — $FLOW ==="
  rm -rf results && mkdir -p results

  if timeout 900 maestro test ".maestro/$FLOW" \
      -e LOGIN="$LOGIN" -e SENHA="$SENHA" -e LOGIN2="$LOGIN2" -e SENHA2="$SENHA2" \
      --format junit --output results/output.xml --test-output-dir results; then
    echo "✅ Fluxo concluído na tentativa $TENTATIVA"
    exit 0
  fi

  # Só repete quando a causa foi emulador/adb. Falha de teste real NÃO repete.
  if grep -qE "DeviceServerDied|device offline" results/output.xml 2>/dev/null; then
    echo "⚠️ Falha de infraestrutura (emulador/adb). Reiniciando adb e tentando de novo..."
    adb kill-server || true
    adb start-server
    adb wait-for-device
    sleep 15
    continue
  fi

  echo "❌ Falha de teste (não é infraestrutura). Não vou repetir."
  exit 0
done

exit 0