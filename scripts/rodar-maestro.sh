# #!/usr/bin/env bash
# # scripts/rodar-maestro.sh
# # Uso: rodar-maestro.sh <flow.yaml> <pasta_apk> [pasta_apk ...]
# #
# # Gerencia o emulador do começo ao fim:
# #   - cria o AVD, sobe o emulador e espera o boot (com timeout)
# #   - instala os APKs e roda o flow do Maestro (com monitor de progresso)
# #
# # Falha de INFRA (boot travado, device offline, device caiu no meio do teste):
# #   apaga o AVD, recria, reinicia e reinstala. Até MAX_DEVICES vezes.
# # Falha de TESTE (asserção do flow): NÃO repete. Sai com o código real do Maestro,
# #   então o step fica vermelho e o e-mail de falha é disparado.

# set -u

# if [ $# -lt 2 ]; then
#   echo "Uso: $0 <flow.yaml> <pasta_apk> [pasta_apk ...]" >&2
#   exit 2
# fi

# FLOW="$1"
# shift
# APK_DIRS=("$@")

# SDK="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-/usr/local/lib/android/sdk}}"
# export ANDROID_SDK_ROOT="$SDK"
# export ANDROID_AVD_HOME="$HOME/.android/avd"
# mkdir -p "$ANDROID_AVD_HOME"
# export PATH="$PATH:$HOME/.maestro/bin:$SDK/cmdline-tools/latest/bin:$SDK/platform-tools:$SDK/emulator"

# AVD_NAME="maestro-ci"
# AVD_IMAGE="system-images;android-30;google_apis;x86_64"
# AVD_DEVICE="pixel_5"

# MAX_DEVICES=2       # quantas vezes o device pode ser recriado
# BOOT_TIMEOUT=300    # segundos para o emulador concluir o boot
# TIMEOUT_TESTE=600   # segundos máximos para o flow inteiro
# SEM_PROGRESSO=180   # segundos sem nova linha no log do Maestro = travado

# INFRA_RE="DeviceServerDied|device offline|device '[^']*' not found|StatusRuntimeException: UNAVAILABLE"

# RESULTS_DIR="results"
# LOG="$RESULTS_DIR/maestro.log"
# EMU_PID=""
# DEV_ATUAL=1

# log() { echo "[$(TZ=America/Sao_Paulo date +%H:%M:%S)] $*"; }

# # Processo existe e não é zumbi (zumbi já terminou, só não foi recolhido).
# processo_vivo() {
#   local st
#   st=$(ps -o stat= -p "$1" 2>/dev/null | tr -d ' ')
#   [ -n "$st" ] && [ "${st:0:1}" != "Z" ]
# }

# matar_emulador() {
#   if [ -n "$EMU_PID" ] && processo_vivo "$EMU_PID"; then
#     timeout 20 adb -s emulator-5554 emu kill >/dev/null 2>&1 || true
#     sleep 3
#     kill "$EMU_PID" 2>/dev/null || true
#     sleep 2
#     kill -9 "$EMU_PID" 2>/dev/null || true
#   fi
#   EMU_PID=""
#   pkill -9 -f "qemu-system" 2>/dev/null || true
#   timeout 20 adb kill-server >/dev/null 2>&1 || true
# }

# apagar_avd() {
#   avdmanager delete avd -n "$AVD_NAME" >/dev/null 2>&1 || true
#   rm -rf "$ANDROID_AVD_HOME/$AVD_NAME.avd" "$ANDROID_AVD_HOME/$AVD_NAME.ini"
# }

# # Confirma que o AVD existe em disco; sem isso o emulador morre com "Unknown AVD name".
# criar_avd() {
#   echo "no" | avdmanager create avd --force -n "$AVD_NAME" \
#     -k "$AVD_IMAGE" -d "$AVD_DEVICE"
#   local rc=$?
#   if [ "$rc" -ne 0 ] || [ ! -f "$ANDROID_AVD_HOME/$AVD_NAME.ini" ]; then
#     log "⚡ avdmanager não criou o AVD (rc=$rc). Conteúdo de $ANDROID_AVD_HOME:"
#     ls -la "$ANDROID_AVD_HOME" || true
#     avdmanager list avd || true
#     return 1
#   fi
#   log "AVD criado: $ANDROID_AVD_HOME/$AVD_NAME.ini"
# }

# iniciar_emulador() {
#   emulator -avd "$AVD_NAME" -no-window -gpu swiftshader_indirect -noaudio \
#     -no-boot-anim -camera-back none -camera-front none -no-snapshot \
#     -no-metrics -memory 3072 > "$RESULTS_DIR/emulator-$1.log" 2>&1 &
#   EMU_PID=$!
# }

# mostrar_log_emulador() {
#   echo "--- últimas linhas do log do emulador (dev$DEV_ATUAL) ---"
#   tail -n 60 "$RESULTS_DIR/emulator-dev$DEV_ATUAL.log" 2>/dev/null || echo "(sem log)"
#   echo "--- fim do log do emulador ---"
# }

# # Não usa adb wait-for-device (bloqueia e não percebe se o emulador morreu).
# # Confere a cada 5s: processo do emulador vivo + device listado + sys.boot_completed=1.
# esperar_boot() {
#   local inicio agora boot
#   inicio=$(date +%s)

#   while true; do
#     if ! processo_vivo "$EMU_PID"; then
#       log "⚡ processo do emulador morreu antes de concluir o boot"
#       mostrar_log_emulador
#       return 1
#     fi
#     if timeout 10 adb devices 2>/dev/null | grep -q "^emulator-5554[[:space:]]*device"; then
#       boot=$(timeout 10 adb -s emulator-5554 shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')
#       if [ "$boot" = "1" ]; then
#         return 0
#       fi
#     fi
#     agora=$(date +%s)
#     if [ $((agora - inicio)) -gt "$BOOT_TIMEOUT" ]; then
#       log "⚡ emulador não concluiu o boot em ${BOOT_TIMEOUT}s"
#       mostrar_log_emulador
#       return 1
#     fi
#     sleep 5
#   done
# }

# # 0 = ok | 1 = falha de instalação (infra) | 2 = APK não encontrado (configuração)
# instalar_apks() {
#   local d arquivos falhou=0
#   for d in "${APK_DIRS[@]}"; do
#     arquivos=("app/apks/$d"/*.apk)
#     if [ ! -f "${arquivos[0]}" ]; then
#       log "ERRO de configuração: nenhum .apk em app/apks/$d"
#       return 2
#     fi
#     log "Instalando APK(s) de $d"
#     timeout 300 adb install-multiple -r "${arquivos[@]}" || falhou=1
#   done
#   return $falhou
# }

# cortar_maestro() {
#   local pid=$1
#   kill "$pid" 2>/dev/null || true
#   sleep 3
#   kill -9 "$pid" 2>/dev/null || true
#   wait "$pid" 2>/dev/null || true
# }

# # Roda o flow com monitor: corta se o log parar ou se passar do tempo máximo.
# # Retorna o código do Maestro, ou 124 se foi cortado pelo monitor.
# executar_teste() {
#   local pid inicio agora tam ultimo_tam=-1 ultimo_progresso

#   maestro test ".maestro/$FLOW" \
#     -e LOGIN="${LOGIN:-}" -e SENHA="${SENHA:-}" \
#     -e LOGIN2="${LOGIN2:-}" -e SENHA2="${SENHA2:-}" \
#     --format junit --output "$RESULTS_DIR/output.xml" \
#     --test-output-dir "$RESULTS_DIR" > "$LOG" 2>&1 &
#   pid=$!

#   inicio=$(date +%s)
#   ultimo_progresso=$inicio

#   while processo_vivo "$pid"; do
#     sleep 10
#     agora=$(date +%s)
#     tam=$(stat -c %s "$LOG" 2>/dev/null || echo 0)
#     if [ "$tam" != "$ultimo_tam" ]; then
#       ultimo_tam=$tam
#       ultimo_progresso=$agora
#     fi
#     if [ $((agora - ultimo_progresso)) -gt "$SEM_PROGRESSO" ]; then
#       log "⚡ INFRA: log do Maestro parado há ${SEM_PROGRESSO}s — cortando o teste"
#       cortar_maestro "$pid"
#       return 124
#     fi
#     if [ $((agora - inicio)) -gt "$TIMEOUT_TESTE" ]; then
#       log "⚡ INFRA: teste passou de ${TIMEOUT_TESTE}s — cortando"
#       cortar_maestro "$pid"
#       return 124
#     fi
#   done

#   wait "$pid"
#   return $?
# }

# trap 'matar_emulador; apagar_avd' EXIT

# log "Pré-checagem: emulator=$(command -v emulator || echo NAO_ENCONTRADO) | adb=$(command -v adb || echo NAO_ENCONTRADO) | avdmanager=$(command -v avdmanager || echo NAO_ENCONTRADO)"
# [ -e /dev/kvm ] && log "KVM disponível" || log "⚠️ /dev/kvm ausente — emulador x86_64 pode não subir"

# RESULTADO=""
# RC=1

# for DEV in $(seq 1 "$MAX_DEVICES"); do
#   DEV_ATUAL=$DEV
#   log "=== Device tentativa $DEV/$MAX_DEVICES — $FLOW ==="

#   matar_emulador
#   apagar_avd
#   rm -rf "$RESULTS_DIR" && mkdir -p "$RESULTS_DIR"

#   if ! criar_avd; then
#     log "⚡ INFRA: falha ao criar o AVD"
#     continue
#   fi

#   iniciar_emulador "dev$DEV"
#   if ! esperar_boot; then
#     log "⚡ INFRA: device não ficou pronto"
#     continue
#   fi

#   instalar_apks
#   rc_apk=$?
#   if [ "$rc_apk" -eq 2 ]; then
#     exit 2
#   fi
#   if [ "$rc_apk" -ne 0 ]; then
#     log "⚡ INFRA: falha ao instalar APK(s)"
#     continue
#   fi

#   executar_teste
#   RC=$?
#   tail -n 200 "$LOG" 2>/dev/null || true

#   if [ "$RC" -eq 0 ]; then
#     log "✅ Fluxo concluído com sucesso (device $DEV)"
#     RESULTADO="ok"
#     break
#   fi

#   if [ "$RC" -eq 124 ] || grep -qE "$INFRA_RE" "$LOG" "$RESULTS_DIR/output.xml" 2>/dev/null; then
#     log "⚡ INFRA: device caiu durante o teste (exit $RC) — recriando device"
#     continue
#   fi

#   log "❌ Falha de TESTE (não é infraestrutura). Não vou repetir."
#   RESULTADO="teste"
#   break
# done

# if [ "$RESULTADO" = "ok" ]; then
#   exit 0
# fi

# if [ "$RESULTADO" = "teste" ]; then
#   exit "$RC"
# fi

# log "⚡ INFRA: esgotou $MAX_DEVICES tentativas de device sem concluir o teste"
# exit 1

#!/usr/bin/env bash
# scripts/rodar-maestro.sh
# Uso: rodar-maestro.sh <flow.yaml> <pasta_apk> [pasta_apk ...]
#
# Gerencia o emulador do começo ao fim:
#   - cria o AVD, sobe o emulador e espera o boot (com timeout)
#   - instala os APKs e roda o flow do Maestro (com monitor de progresso)
#
# Falha de INFRA (boot travado, device offline, device caiu no meio do teste):
#   apaga o AVD, recria, reinicia e reinstala. Até MAX_DEVICES vezes.
# Falha de TESTE (asserção do flow): NÃO repete. Sai com o código real do Maestro,
#   então o step fica vermelho e o e-mail de falha é disparado.

set -u

if [ $# -lt 2 ]; then
  echo "Uso: $0 <flow.yaml> <pasta_apk> [pasta_apk ...]" >&2
  exit 2
fi

FLOW="$1"
shift
APK_DIRS=("$@")

SDK="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-/usr/local/lib/android/sdk}}"
export ANDROID_SDK_ROOT="$SDK"
export ANDROID_AVD_HOME="$HOME/.android/avd"
mkdir -p "$ANDROID_AVD_HOME"
export PATH="$PATH:$HOME/.maestro/bin:$SDK/cmdline-tools/latest/bin:$SDK/platform-tools:$SDK/emulator"

AVD_NAME="maestro-ci"
AVD_IMAGE="system-images;android-30;google_apis;x86_64"
AVD_DEVICE="pixel_5"

MAX_DEVICES=2       # quantas vezes o device pode ser recriado
BOOT_TIMEOUT=300    # segundos para o emulador concluir o boot
TIMEOUT_TESTE=900   # segundos máximos para o flow inteiro
SEM_PROGRESSO=600   # segundos sem nova linha no log do Maestro com device saudável = trava do teste

INFRA_RE="DeviceServerDied|device offline|device '[^']*' not found|StatusRuntimeException: UNAVAILABLE"

RESULTS_DIR="results"
LOG="$RESULTS_DIR/maestro.log"
EMU_PID=""
DEV_ATUAL=1

log() { echo "[$(TZ=America/Sao_Paulo date +%H:%M:%S)] $*"; }

# Processo existe e não é zumbi (zumbi já terminou, só não foi recolhido).
processo_vivo() {
  local st
  st=$(ps -o stat= -p "$1" 2>/dev/null | tr -d ' ')
  [ -n "$st" ] && [ "${st:0:1}" != "Z" ]
}

matar_emulador() {
  if [ -n "$EMU_PID" ] && processo_vivo "$EMU_PID"; then
    timeout 20 adb -s emulator-5554 emu kill >/dev/null 2>&1 || true
    sleep 3
    kill "$EMU_PID" 2>/dev/null || true
    sleep 2
    kill -9 "$EMU_PID" 2>/dev/null || true
  fi
  EMU_PID=""
  pkill -9 -f "qemu-system" 2>/dev/null || true
  timeout 20 adb kill-server >/dev/null 2>&1 || true
}

apagar_avd() {
  avdmanager delete avd -n "$AVD_NAME" >/dev/null 2>&1 || true
  rm -rf "$ANDROID_AVD_HOME/$AVD_NAME.avd" "$ANDROID_AVD_HOME/$AVD_NAME.ini"
}

# Confirma que o AVD existe em disco; sem isso o emulador morre com "Unknown AVD name".
criar_avd() {
  echo "no" | avdmanager create avd --force -n "$AVD_NAME" \
    -k "$AVD_IMAGE" -d "$AVD_DEVICE"
  local rc=$?
  if [ "$rc" -ne 0 ] || [ ! -f "$ANDROID_AVD_HOME/$AVD_NAME.ini" ]; then
    log "⚡ avdmanager não criou o AVD (rc=$rc). Conteúdo de $ANDROID_AVD_HOME:"
    ls -la "$ANDROID_AVD_HOME" || true
    avdmanager list avd || true
    return 1
  fi
  log "AVD criado: $ANDROID_AVD_HOME/$AVD_NAME.ini"
}

iniciar_emulador() {
  emulator -avd "$AVD_NAME" -no-window -gpu swiftshader_indirect -noaudio \
    -no-boot-anim -camera-back none -camera-front none -no-snapshot \
    -no-metrics -memory 3072 > "$RESULTS_DIR/emulator-$1.log" 2>&1 &
  EMU_PID=$!
}

mostrar_log_emulador() {
  echo "--- últimas linhas do log do emulador (dev$DEV_ATUAL) ---"
  tail -n 60 "$RESULTS_DIR/emulator-dev$DEV_ATUAL.log" 2>/dev/null || echo "(sem log)"
  echo "--- fim do log do emulador ---"
}

# Não usa adb wait-for-device (bloqueia e não percebe se o emulador morreu).
# Confere a cada 5s: processo do emulador vivo + device listado + sys.boot_completed=1.
esperar_boot() {
  local inicio agora boot
  inicio=$(date +%s)

  while true; do
    if ! processo_vivo "$EMU_PID"; then
      log "⚡ processo do emulador morreu antes de concluir o boot"
      mostrar_log_emulador
      return 1
    fi
    if timeout 10 adb devices 2>/dev/null | grep -q "^emulator-5554[[:space:]]*device"; then
      boot=$(timeout 10 adb -s emulator-5554 shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')
      if [ "$boot" = "1" ]; then
        return 0
      fi
    fi
    agora=$(date +%s)
    if [ $((agora - inicio)) -gt "$BOOT_TIMEOUT" ]; then
      log "⚡ emulador não concluiu o boot em ${BOOT_TIMEOUT}s"
      mostrar_log_emulador
      return 1
    fi
    sleep 5
  done
}

# 0 = ok | 1 = falha de instalação (infra) | 2 = APK não encontrado (configuração)
instalar_apks() {
  local d arquivos falhou=0
  for d in "${APK_DIRS[@]}"; do
    arquivos=("app/apks/$d"/*.apk)
    if [ ! -f "${arquivos[0]}" ]; then
      log "ERRO de configuração: nenhum .apk em app/apks/$d"
      return 2
    fi
    log "Instalando APK(s) de $d"
    timeout 300 adb install-multiple -r "${arquivos[@]}" || falhou=1
  done
  return $falhou
}

cortar_maestro() {
  local pid=$1
  kill "$pid" 2>/dev/null || true
  sleep 3
  kill -9 "$pid" 2>/dev/null || true
  wait "$pid" 2>/dev/null || true
}

# Monitor do teste. Retorna:
#   124 = INFRA: device não responde ao adb (recria device)
#   125 = TRAVA DO TESTE com device saudável (não repete, conta como falha de teste)
#   outro = código real do Maestro
executar_teste() {
  local pid inicio agora tam ultimo_tam=-1 ultimo_progresso falhas_adb=0

  maestro test ".maestro/$FLOW" \
    -e LOGIN="${LOGIN:-}" -e SENHA="${SENHA:-}" \
    -e LOGIN2="${LOGIN2:-}" -e SENHA2="${SENHA2:-}" \
    --format junit --output "$RESULTS_DIR/output.xml" \
    --test-output-dir "$RESULTS_DIR" > "$LOG" 2>&1 &
  pid=$!

  inicio=$(date +%s)
  ultimo_progresso=$inicio

  while processo_vivo "$pid"; do
    sleep 10
    agora=$(date +%s)

    # Saúde do device: o Maestro fica quieto na espera, então o adb é o sinal real.
    if timeout 15 adb -s emulator-5554 shell true >/dev/null 2>&1; then
      falhas_adb=0
    else
      falhas_adb=$((falhas_adb + 1))
    fi
    if [ "$falhas_adb" -ge 3 ]; then
      log "⚡ INFRA: device não responde ao adb há ~30s — cortando o teste"
      cortar_maestro "$pid"
      return 124
    fi

    tam=$(stat -c %s "$LOG" 2>/dev/null || echo 0)
    if [ "$tam" != "$ultimo_tam" ]; then
      ultimo_tam=$tam
      ultimo_progresso=$agora
    fi
    if [ $((agora - ultimo_progresso)) -gt "$SEM_PROGRESSO" ]; then
      log "⚠️ Trava do teste: log sem novidades há ${SEM_PROGRESSO}s com device saudável — cortando"
      cortar_maestro "$pid"
      return 125
    fi
    if [ $((agora - inicio)) -gt "$TIMEOUT_TESTE" ]; then
      log "⚠️ Trava do teste: passou de ${TIMEOUT_TESTE}s com device saudável — cortando"
      cortar_maestro "$pid"
      return 125
    fi
  done

  wait "$pid"
  return $?
}

trap 'matar_emulador; apagar_avd' EXIT

log "Pré-checagem: emulator=$(command -v emulator || echo NAO_ENCONTRADO) | adb=$(command -v adb || echo NAO_ENCONTRADO) | avdmanager=$(command -v avdmanager || echo NAO_ENCONTRADO)"
[ -e /dev/kvm ] && log "KVM disponível" || log "⚠️ /dev/kvm ausente — emulador x86_64 pode não subir"

RESULTADO=""
RC=1

for DEV in $(seq 1 "$MAX_DEVICES"); do
  DEV_ATUAL=$DEV
  log "=== Device tentativa $DEV/$MAX_DEVICES — $FLOW ==="

  matar_emulador
  apagar_avd
  rm -rf "$RESULTS_DIR" && mkdir -p "$RESULTS_DIR"

  if ! criar_avd; then
    log "⚡ INFRA: falha ao criar o AVD"
    continue
  fi

  iniciar_emulador "dev$DEV"
  if ! esperar_boot; then
    log "⚡ INFRA: device não ficou pronto"
    continue
  fi

  instalar_apks
  rc_apk=$?
  if [ "$rc_apk" -eq 2 ]; then
    exit 2
  fi
  if [ "$rc_apk" -ne 0 ]; then
    log "⚡ INFRA: falha ao instalar APK(s)"
    continue
  fi

  executar_teste
  RC=$?
  tail -n 200 "$LOG" 2>/dev/null || true

  if [ "$RC" -eq 0 ]; then
    log "✅ Fluxo concluído com sucesso (device $DEV)"
    RESULTADO="ok"
    break
  fi

  if [ "$RC" -eq 124 ] || grep -qE "$INFRA_RE" "$LOG" "$RESULTS_DIR/output.xml" 2>/dev/null; then
    log "⚡ INFRA: device caiu durante o teste (exit $RC) — recriando device"
    continue
  fi

  log "❌ Falha de TESTE (não é infraestrutura). Não vou repetir."
  RESULTADO="teste"
  break
done

if [ "$RESULTADO" = "ok" ]; then
  exit 0
fi

if [ "$RESULTADO" = "teste" ]; then
  exit "$RC"
fi

log "⚡ INFRA: esgotou $MAX_DEVICES tentativas de device sem concluir o teste"
exit 1