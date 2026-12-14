#!/usr/bin/env bash
# Uso: rodar-maestro.sh <flow.yaml> <apk_dirs separados por espaço>
# Cria o AVD, espera o boot, instala os APKs e roda o Maestro com monitor.
# Se o device não bootar no prazo ou cair durante o teste, destrói o AVD e
# refaz tudo (criação, boot, instalação e teste).
# Sai com código != 0 quando o teste falha, para o step ficar vermelho.
set -u

FLOW="$1"
shift
APK_DIRS="$*"

export ANDROID_SDK_ROOT="${ANDROID_SDK_ROOT:-${ANDROID_HOME:-$HOME/Android/Sdk}}"
export PATH="$PATH:$HOME/.maestro/bin:$ANDROID_SDK_ROOT/platform-tools:$ANDROID_SDK_ROOT/emulator:$ANDROID_SDK_ROOT/cmdline-tools/latest/bin"

API_LEVEL=30
TARGET=google_apis
ARCH=x86_64
PROFILE=pixel_5
AVD_NAME=maestro-ci
SERIAL=emulator-5554

MAX_DEVICES=2        # quantas vezes recriar o emulador
BOOT_TIMEOUT=300     # 5 min para o boot completo
TIMEOUT_TESTE=600    # 10 min de teto por execução do teste
SEM_PROGRESSO=180    # 3 min sem log novo = travado

EMU_PID=""
mkdir -p results

log() { echo "[$(date +%H:%M:%S)] $*"; }

criar_avd() {
  log "Criando AVD $AVD_NAME"
  echo "no" | avdmanager create avd --force -n "$AVD_NAME" \
    -k "system-images;android-$API_LEVEL;$TARGET;$ARCH" -d "$PROFILE" > /tmp/avd_create.log 2>&1
  local rc=$?
  if [ $rc -ne 0 ]; then
    cat /tmp/avd_create.log
    log "Falha ao criar o AVD (código $rc)"
  fi
  return $rc
}

apagar_avd() {
  log "Apagando AVD $AVD_NAME"
  avdmanager delete avd -n "$AVD_NAME" > /dev/null 2>&1 || true
  rm -rf "$HOME/.android/avd/$AVD_NAME.avd" "$HOME/.android/avd/$AVD_NAME.ini"
}

iniciar_emulador() {
  log "Iniciando emulador"
  emulator -avd "$AVD_NAME" -no-window -gpu swiftshader_indirect -noaudio \
    -no-boot-anim -camera-back none -camera-front none -no-snapshot \
    -no-metrics -memory 3072 > /tmp/emulator.log 2>&1 &
  EMU_PID=$!
}

parar_emulador() {
  log "Parando emulador"
  adb -s "$SERIAL" emu kill > /dev/null 2>&1 || true
  if [ -n "$EMU_PID" ]; then kill "$EMU_PID" 2>/dev/null || true; fi
  sleep 3
  pkill -f "avd $AVD_NAME" 2>/dev/null || true
  adb kill-server > /dev/null 2>&1 || true
  EMU_PID=""
}

esperar_boot() {
  local inicio agora
  inicio=$(date +%s)
  adb start-server > /dev/null 2>&1 || true
  while true; do
    agora=$(date +%s)
    if [ $((agora - inicio)) -gt $BOOT_TIMEOUT ]; then
      log "Boot não completou em ${BOOT_TIMEOUT}s"
      return 1
    fi
    if [ -n "$EMU_PID" ] && ! kill -0 "$EMU_PID" 2>/dev/null; then
      log "Processo do emulador morreu durante o boot"
      tail -n 20 /tmp/emulator.log
      return 1
    fi
    if [ "$(adb -s "$SERIAL" shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = "1" ]; then
      log "Boot completo em $((agora - inicio))s"
      break
    fi
    sleep 5
  done
  adb -s "$SERIAL" shell settings put global window_animation_scale 0 2>/dev/null || true
  adb -s "$SERIAL" shell settings put global transition_animation_scale 0 2>/dev/null || true
  adb -s "$SERIAL" shell settings put global animator_duration_scale 0 2>/dev/null || true
  return 0
}

instalar_apks() {
  log "Instalando APK(s): $APK_DIRS"
  for d in $APK_DIRS; do
    if ! ls ./app/apks/$d/*.apk > /dev/null 2>&1; then
      log "❌ Nenhum APK em ./app/apks/$d (erro de configuração, não de device)"
      return 2
    fi
    if ! adb -s "$SERIAL" install-multiple -r ./app/apks/$d/*.apk; then
      log "Falha ao instalar $d"
      return 1
    fi
  done
  return 0
}

# Roda o Maestro em background e monitora o log. Mata se passar do teto
# ou se o log ficar parado por SEM_PROGRESSO segundos. Retorna 124 quando matou.
executar_teste() {
  local log_file="$1"
  maestro test ".maestro/$FLOW" \
      -e LOGIN="$LOGIN" -e SENHA="$SENHA" -e LOGIN2="$LOGIN2" -e SENHA2="$SENHA2" \
      --format junit --output results/output.xml --test-output-dir results \
      > "$log_file" 2>&1 &
  local pid=$!
  local inicio ultimo_tamanho ultima_mudanca agora tamanho
  inicio=$(date +%s)
  ultimo_tamanho=0
  ultima_mudanca=$inicio

  while kill -0 "$pid" 2>/dev/null; do
    sleep 10
    agora=$(date +%s)
    tamanho=$(stat -c %s "$log_file" 2>/dev/null || echo 0)
    if [ "$tamanho" -ne "$ultimo_tamanho" ]; then
      ultimo_tamanho=$tamanho
      ultima_mudanca=$agora
    fi
    if [ $((agora - inicio)) -gt $TIMEOUT_TESTE ]; then
      log "Teste passou de ${TIMEOUT_TESTE}s. Cortando."
      pkill -P "$pid" 2>/dev/null; kill "$pid" 2>/dev/null
      wait "$pid" 2>/dev/null
      return 124
    fi
    if [ $((agora - ultima_mudanca)) -gt $SEM_PROGRESSO ]; then
      log "Log do Maestro parado há ${SEM_PROGRESSO}s. Device travou. Cortando."
      pkill -P "$pid" 2>/dev/null; kill "$pid" 2>/dev/null
      wait "$pid" 2>/dev/null
      return 124
    fi
  done
  wait "$pid"
  return $?
}

# Queda de device/infra: timeout do monitor ou erro de conexão com o emulador.
# Procura no log bruto e no XML. Padrão específico para não pegar "Element not found".
eh_infra() {
  local rc=$1 log_file=$2
  [ "$rc" -eq 124 ] && return 0
  grep -qE "DeviceServerDied|device offline|device '[^']*' not found|StatusRuntimeException: UNAVAILABLE" \
    "$log_file" results/output.xml 2>/dev/null
}

# ---------- fluxo principal ----------

RC=1
for DEVICE in $(seq 1 $MAX_DEVICES); do
  echo "########## Device $DEVICE/$MAX_DEVICES ##########"
  parar_emulador
  apagar_avd
  criar_avd || continue
  iniciar_emulador

  if ! esperar_boot; then
    log "⚠️ Device $DEVICE não bootou no prazo. Recriando."
    parar_emulador
    continue
  fi

  instalar_apks
  rc_install=$?
  if [ $rc_install -eq 2 ]; then
    parar_emulador
    exit 2
  fi
  if [ $rc_install -ne 0 ]; then
    log "⚠️ Falha na instalação no device $DEVICE. Recriando."
    parar_emulador
    continue
  fi

  rm -rf results && mkdir -p results
  LOG="results/maestro.log"
  log "Rodando Maestro: $FLOW (device $DEVICE)"
  executar_teste "$LOG"
  RC=$?
  cat "$LOG" 2>/dev/null || true

  if [ $RC -eq 0 ]; then
    log "✅ Fluxo $FLOW passou (device $DEVICE)"
    parar_emulador
    exit 0
  fi

  if eh_infra $RC "$LOG"; then
    log "⚠️ Queda de device durante o teste (código $RC). Recriando emulador e refazendo tudo."
    parar_emulador
    continue
  fi

  log "❌ Falha de teste (código $RC). Não repete."
  parar_emulador
  exit $RC
done

log "❌ Esgotados os devices sem completar o teste (último código $RC)"
parar_emulador
exit ${RC:-1}