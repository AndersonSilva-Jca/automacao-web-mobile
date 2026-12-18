# #!/usr/bin/env bash
# # scripts/rodar-maestro-giro.sh
# # Uso: rodar-maestro-giro.sh [flow.yaml] [pasta_apk]
# # Padrão: Giro.yaml clube_giro

# set -u

# FLOW="${1:-Giro.yaml}"
# APK_DIR="${2:-clube_giro}"

# SDK="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-/usr/local/lib/android/sdk}}"
# export ANDROID_SDK_ROOT="$SDK"
# export ANDROID_AVD_HOME="$HOME/.android/avd"
# mkdir -p "$ANDROID_AVD_HOME"
# export PATH="$PATH:$HOME/.maestro/bin:$SDK/cmdline-tools/latest/bin:$SDK/platform-tools:$SDK/emulator"

# AVD_NAME="maestro-giro-ci"
# AVD_IMAGE="system-images;android-30;google_apis_playstore;x86_64"
# AVD_DEVICE="pixel_5"

# MAX_DEVICES=3
# BOOT_TIMEOUT=420
# TIMEOUT_TESTE=900
# SEM_PROGRESSO=600

# INFRA_RE="DeviceServerDied|device offline|device '[^']*' not found|StatusRuntimeException: UNAVAILABLE"

# RESULTS_DIR="results"
# LOG="$RESULTS_DIR/maestro.log"
# EMU_PID=""
# DEV_ATUAL=1

# log() { echo "[$(TZ=America/Sao_Paulo date +%H:%M:%S)] $*"; }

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
#   rm -rf "$ANDROID_AVD_HOME/"*.avd/*.lock "$ANDROID_AVD_HOME/"*.avd/*.qcow2 2>/dev/null || true
# }

# criar_avd() {
#   echo "no" | avdmanager create avd --force -n "$AVD_NAME" \
#     -k "$AVD_IMAGE" -d "$AVD_DEVICE"
#   local rc=$?
#   if [ "$rc" -ne 0 ] || [ ! -f "$ANDROID_AVD_HOME/$AVD_NAME.ini" ]; then
#     log "⚡ avdmanager não criou o AVD do Giro (rc=$rc)"
#     return 1
#   fi
#   if [ -f "$ANDROID_AVD_HOME/$AVD_NAME.avd/config.ini" ]; then
#     sed -i 's/hw.cpu.ncore=.*/hw.cpu.ncore=2/' "$ANDROID_AVD_HOME/$AVD_NAME.avd/config.ini" || true
#   fi
#   log "AVD do Giro criado: $ANDROID_AVD_HOME/$AVD_NAME.ini"
# }

# iniciar_emulador() {
#   emulator -avd "$AVD_NAME" \
#     -no-window \
#     -gpu swiftshader_indirect \
#     -noaudio \
#     -no-boot-anim \
#     -camera-back none \
#     -camera-front none \
#     -no-snapshot \
#     -no-metrics \
#     -memory 3072 \
#     -wipe-data > "$RESULTS_DIR/emulator-$1.log" 2>&1 &
#   EMU_PID=$!
# }

# mostrar_log_emulador() {
#   echo "--- últimas linhas do log do emulador (dev$DEV_ATUAL) ---"
#   tail -n 60 "$RESULTS_DIR/emulator-dev$DEV_ATUAL.log" 2>/dev/null || echo "(sem log)"
#   echo "--- fim do log do emulador ---"
# }

# preparar_device() {
#   timeout 15 adb -s emulator-5554 shell settings put global window_animation_scale 0 >/dev/null 2>&1 || true
#   timeout 15 adb -s emulator-5554 shell settings put global transition_animation_scale 0 >/dev/null 2>&1 || true
#   timeout 15 adb -s emulator-5554 shell settings put global animator_duration_scale 0 >/dev/null 2>&1 || true
#   timeout 15 adb -s emulator-5554 shell svc power stayon true >/dev/null 2>&1 || true
#   timeout 20 adb -s emulator-5554 shell pm enable com.android.vending >/dev/null 2>&1 || true
#   timeout 20 adb -s emulator-5554 shell pm enable com.google.android.gms >/dev/null 2>&1 || true
#   sleep 3
# }

# esperar_boot() {
#   local inicio agora boot pm_ok
#   inicio=$(date +%s)

#   while true; do
#     if ! processo_vivo "$EMU_PID"; then
#       log "⚡ processo do emulador morreu antes de concluir o boot"
#       mostrar_log_emulador
#       return 1
#     fi
#     if timeout 10 adb devices 2>/dev/null | grep -q "^emulator-5554[[:space:]]*unauthorized"; then
#       log "⚠️ ADB unauthorized no emulador — reiniciando servidor ADB"
#       timeout 10 adb kill-server >/dev/null 2>&1 || true
#       sleep 3
#       continue
#     fi
#     if timeout 10 adb devices 2>/dev/null | grep -q "^emulator-5554[[:space:]]*device"; then
#       boot=$(timeout 10 adb -s emulator-5554 shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')
#       if [ "$boot" = "1" ]; then
#         pm_ok=$(timeout 15 adb -s emulator-5554 shell pm path android 2>/dev/null | tr -d '\r')
#         if [ -n "$pm_ok" ]; then
#           preparar_device
#           return 0
#         fi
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

# instalar_apks() {
#   local arquivos
#   arquivos=("app/apks/$APK_DIR"/*.apk)
#   if [ ! -f "${arquivos[0]}" ]; then
#     log "ERRO de configuração: nenhum .apk em app/apks/$APK_DIR"
#     return 2
#   fi
#   log "Instalando APK(s) de $APK_DIR via com.android.vending"
#   timeout 300 adb -s emulator-5554 install-multiple -r -i com.android.vending "${arquivos[@]}"
# }

# cortar_maestro() {
#   local pid=$1
#   kill "$pid" 2>/dev/null || true
#   sleep 3
#   kill -9 "$pid" 2>/dev/null || true
#   wait "$pid" 2>/dev/null || true
# }

# executar_teste() {
#   local pid inicio agora tam ultimo_tam=-1 ultimo_progresso falhas_adb=0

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

#     if timeout 15 adb -s emulator-5554 shell true >/dev/null 2>&1; then
#       falhas_adb=0
#     else
#       falhas_adb=$((falhas_adb + 1))
#     fi
#     if [ "$falhas_adb" -ge 3 ]; then
#       log "⚡ INFRA: device não responde ao adb há ~30s — cortando o teste"
#       cortar_maestro "$pid"
#       return 124
#     fi

#     tam=$(stat -c %s "$LOG" 2>/dev/null || echo 0)
#     if [ "$tam" != "$ultimo_tam" ]; then
#       ultimo_tam=$tam
#       ultimo_progresso=$agora
#     fi
#     if [ $((agora - ultimo_progresso)) -gt "$SEM_PROGRESSO" ]; then
#       log "⚠️ Trava do teste: log sem novidades há ${SEM_PROGRESSO}s com device saudável — cortando"
#       cortar_maestro "$pid"
#       return 125
#     fi
#     if [ $((agora - inicio)) -gt "$TIMEOUT_TESTE" ]; then
#       log "⚠️ Trava do teste: passou de ${TIMEOUT_TESTE}s com device saudável — cortando"
#       cortar_maestro "$pid"
#       return 125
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
#   log "=== [GIRO] Device tentativa $DEV/$MAX_DEVICES — $FLOW ==="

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
#     log "⚡ INFRA: falha ao instalar APK(s) do Giro"
#     continue
#   fi

#   executar_teste
#   RC=$?
#   tail -n 200 "$LOG" 2>/dev/null || true

#   if [ "$RC" -eq 0 ]; then
#     log "✅ Fluxo do Giro concluído com sucesso (device $DEV)"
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
# scripts/rodar-maestro-giro.sh
# Uso: rodar-maestro-giro.sh [flow.yaml] [pasta_apk]
# Padrão: Giro.yaml clube_giro

set -u

FLOW="${1:-Giro.yaml}"
APK_DIR="${2:-clube_giro}"

SDK="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-/usr/local/lib/android/sdk}}"
export ANDROID_SDK_ROOT="$SDK"
export ANDROID_AVD_HOME="$HOME/.android/avd"
export MAESTRO_CLI_NO_ANALYTICS="${MAESTRO_CLI_NO_ANALYTICS:-true}"
export MAESTRO_DISABLE_UPDATE_CHECK="${MAESTRO_DISABLE_UPDATE_CHECK:-true}"
mkdir -p "$ANDROID_AVD_HOME"
export PATH="$HOME/.maestro/bin:$SDK/cmdline-tools/latest/bin:$SDK/platform-tools:$SDK/emulator:$PATH"

AVD_NAME="maestro-giro-ci"
AVD_IMAGE="system-images;android-30;google_apis_playstore;x86_64"
AVD_DEVICE="pixel_5"
SERIAL="emulator-5554"

MAX_DEVICES=3
BOOT_TIMEOUT=240
TIMEOUT_TESTE=900
SEM_PROGRESSO=600
UNAUTH_RETRY_AT=4
UNAUTH_MAX_STREAK=10

INFRA_RE="DeviceServerDied|device offline|device '[^']*' not found|StatusRuntimeException: UNAVAILABLE"

BASE_RESULTS_DIR="results"
RESULTS_DIR="$BASE_RESULTS_DIR"
LOG="$RESULTS_DIR/maestro.log"
EMU_PID=""
DEV_ATUAL=1

log() { echo "[$(TZ=America/Sao_Paulo date +%H:%M:%S)] $*"; }

processo_vivo() {
  local st
  st=$(ps -o stat= -p "$1" 2>/dev/null | tr -d ' ')
  [ -n "$st" ] && [ "${st:0:1}" != "Z" ]
}

reset_adb_daemon() {
  timeout 15 adb kill-server >/dev/null 2>&1 || true
  pkill -f "adb.*fork-server" >/dev/null 2>&1 || true
  sleep 2
  timeout 15 adb start-server >/dev/null 2>&1 || true
}

limpar_adb_travado() {
  log "⚠️ Resetando chaves e servidor ADB após falha persistente de autorização"
  timeout 15 adb kill-server >/dev/null 2>&1 || true
  pkill -f "adb.*fork-server" >/dev/null 2>&1 || true
  rm -f "$HOME/.android/adbkey" "$HOME/.android/adbkey.pub" 2>/dev/null || true
  sleep 2
  timeout 15 adb start-server >/dev/null 2>&1 || true
}

matar_emulador() {
  if [ -n "$EMU_PID" ] && processo_vivo "$EMU_PID"; then
    timeout 15 adb -s "$SERIAL" emu kill >/dev/null 2>&1 || true
    sleep 2
    kill "$EMU_PID" 2>/dev/null || true
    sleep 2
    kill -9 "$EMU_PID" 2>/dev/null || true
  fi
  EMU_PID=""
  pkill -9 -f "qemu-system" 2>/dev/null || true
  timeout 15 adb kill-server >/dev/null 2>&1 || true
}

apagar_avd() {
  avdmanager delete avd -n "$AVD_NAME" >/dev/null 2>&1 || true
  rm -rf "$ANDROID_AVD_HOME/$AVD_NAME.avd" "$ANDROID_AVD_HOME/$AVD_NAME.ini"
  rm -rf "$ANDROID_AVD_HOME/"*.avd/*.lock "$ANDROID_AVD_HOME/"*.avd/*.qcow2 2>/dev/null || true
}

criar_avd() {
  echo "no" | avdmanager create avd --force -n "$AVD_NAME" \
    -k "$AVD_IMAGE" -d "$AVD_DEVICE"
  local rc=$?
  if [ "$rc" -ne 0 ] || [ ! -f "$ANDROID_AVD_HOME/$AVD_NAME.ini" ]; then
    log "⚡ avdmanager não criou o AVD do Giro (rc=$rc)"
    return 1
  fi
  if [ -f "$ANDROID_AVD_HOME/$AVD_NAME.avd/config.ini" ]; then
    sed -i 's/hw.cpu.ncore=.*/hw.cpu.ncore=2/' "$ANDROID_AVD_HOME/$AVD_NAME.avd/config.ini" || true
  fi
  log "AVD do Giro criado: $ANDROID_AVD_HOME/$AVD_NAME.ini"
}

iniciar_emulador() {
  emulator -avd "$AVD_NAME" \
    -no-window \
    -gpu swiftshader_indirect \
    -noaudio \
    -no-boot-anim \
    -camera-back none \
    -camera-front none \
    -no-snapshot \
    -no-metrics \
    -memory 3072 \
    -wipe-data > "$RESULTS_DIR/emulator-$1.log" 2>&1 &
  EMU_PID=$!
}

mostrar_log_emulador() {
  echo "--- últimas linhas do log do emulador (dev$DEV_ATUAL) ---"
  tail -n 60 "$RESULTS_DIR/emulator-dev$DEV_ATUAL.log" 2>/dev/null || echo "(sem log)"
  echo "--- fim do log do emulador ---"
}

preparar_device() {
  timeout 15 adb -s "$SERIAL" shell settings put global window_animation_scale 0 >/dev/null 2>&1 || true
  timeout 15 adb -s "$SERIAL" shell settings put global transition_animation_scale 0 >/dev/null 2>&1 || true
  timeout 15 adb -s "$SERIAL" shell settings put global animator_duration_scale 0 >/dev/null 2>&1 || true
  timeout 15 adb -s "$SERIAL" shell svc power stayon true >/dev/null 2>&1 || true
  timeout 20 adb -s "$SERIAL" shell pm enable com.android.vending >/dev/null 2>&1 || true
  timeout 20 adb -s "$SERIAL" shell pm enable com.google.android.gms >/dev/null 2>&1 || true
  sleep 2
}

esperar_boot() {
  local inicio agora boot pm_ok state unauth_streak=0
  inicio=$(date +%s)

  while true; do
    if ! processo_vivo "$EMU_PID"; then
      log "⚡ processo do emulador morreu antes de concluir o boot"
      mostrar_log_emulador
      return 1
    fi

    state=$(timeout 10 adb -s "$SERIAL" get-state 2>&1 || true)
    if echo "$state" | grep -qi "unauthorized"; then
      unauth_streak=$((unauth_streak + 1))
      log "⚠️ ADB unauthorized no emulador (streak=$unauth_streak/$UNAUTH_MAX_STREAK)"
      if [ "$unauth_streak" -eq "$UNAUTH_RETRY_AT" ]; then
        reset_adb_daemon
      elif [ "$unauth_streak" -ge "$UNAUTH_MAX_STREAK" ]; then
        log "⚡ ADB unauthorized persistente — abortando tentativa para recriar emulador"
        limpar_adb_travado
        mostrar_log_emulador
        return 1
      fi
      sleep 4
      continue
    fi

    if [ "$state" = "device" ]; then
      unauth_streak=0
      boot=$(timeout 10 adb -s "$SERIAL" shell getprop sys.boot_completed 2>/dev/null | tr -d '\r' || true)
      if [ "$boot" = "1" ]; then
        pm_ok=$(timeout 15 adb -s "$SERIAL" shell pm path android 2>/dev/null | tr -d '\r' || true)
        if [ -n "$pm_ok" ]; then
          preparar_device
          return 0
        fi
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

instalar_apks() {
  local arquivos
  shopt -s nullglob
  arquivos=("app/apks/$APK_DIR"/*.apk)
  shopt -u nullglob
  if [ "${#arquivos[@]}" -eq 0 ]; then
    log "ERRO de configuração: nenhum .apk em app/apks/$APK_DIR"
    return 2
  fi
  log "Instalando ${#arquivos[@]} APK(s) de $APK_DIR via com.android.vending"
  if [ "${#arquivos[@]}" -gt 1 ]; then
    timeout 300 adb -s "$SERIAL" install-multiple -r -i com.android.vending "${arquivos[@]}"
  else
    timeout 300 adb -s "$SERIAL" install -r -i com.android.vending "${arquivos[0]}"
  fi
}

cortar_maestro() {
  local pid=$1
  kill "$pid" 2>/dev/null || true
  sleep 3
  kill -9 "$pid" 2>/dev/null || true
  wait "$pid" 2>/dev/null || true
}

coletar_diagnostico_falha() {
  timeout 15 adb -s "$SERIAL" exec-out screencap -p > "$RESULTS_DIR/falha-diagnostico.png" 2>/dev/null || true
  timeout 15 adb -s "$SERIAL" shell uiautomator dump /sdcard/window_dump.xml >/dev/null 2>&1 || true
  timeout 15 adb -s "$SERIAL" pull /sdcard/window_dump.xml "$RESULTS_DIR/window_dump.xml" >/dev/null 2>&1 || true
}

resolver_otp() {
  if [ -n "${OTP_CODE:-}" ]; then
    printf '%s' "$OTP_CODE"
    return 0
  fi
  if [ -f ".maestro/.otp_code" ]; then
    tr -d '[:space:]' < ".maestro/.otp_code"
    return 0
  fi
  printf ''
}

executar_teste() {
  local pid inicio agora tam ultimo_tam=-1 ultimo_progresso falhas_adb=0 otp_val
  otp_val="$(resolver_otp)"

  maestro test ".maestro/$FLOW" \
    -e LOGIN="${LOGIN:-}" -e SENHA="${SENHA:-}" \
    -e LOGIN1="${LOGIN1:-}" -e SENHA1="${SENHA1:-}" \
    -e LOGIN2="${LOGIN2:-}" -e SENHA2="${SENHA2:-}" \
    -e OTP_CODE="$otp_val" \
    --format junit --output "$RESULTS_DIR/output.xml" \
    --test-output-dir "$RESULTS_DIR" > "$LOG" 2>&1 &
  pid=$!

  inicio=$(date +%s)
  ultimo_progresso=$inicio

  while processo_vivo "$pid"; do
    sleep 10
    agora=$(date +%s)

    if timeout 15 adb -s "$SERIAL" shell true >/dev/null 2>&1; then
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

sincronizar_resultados_raiz() {
  mkdir -p "$BASE_RESULTS_DIR"
  if [ "$RESULTS_DIR" != "$BASE_RESULTS_DIR" ]; then
    cp -f "$RESULTS_DIR"/* "$BASE_RESULTS_DIR/" 2>/dev/null || true
  fi
}

trap 'sincronizar_resultados_raiz; matar_emulador; apagar_avd' EXIT

log "Pré-checagem: emulator=$(command -v emulator || echo NAO_ENCONTRADO) | adb=$(command -v adb || echo NAO_ENCONTRADO) | avdmanager=$(command -v avdmanager || echo NAO_ENCONTRADO)"
[ -e /dev/kvm ] && log "KVM disponível" || log "⚠️ /dev/kvm ausente — emulador x86_64 pode não subir"

reset_adb_daemon

RESULTADO=""
RC=1

for DEV in $(seq 1 "$MAX_DEVICES"); do
  DEV_ATUAL=$DEV
  RESULTS_DIR="$BASE_RESULTS_DIR/dev$DEV"
  LOG="$RESULTS_DIR/maestro.log"
  mkdir -p "$RESULTS_DIR"
  log "=== [GIRO] Device tentativa $DEV/$MAX_DEVICES — $FLOW ==="

  matar_emulador
  apagar_avd

  if ! criar_avd; then
    log "⚡ INFRA: falha ao criar o AVD"
    continue
  fi

  iniciar_emulador "dev$DEV"
  if ! esperar_boot; then
    log "⚡ INFRA: device não ficou pronto"
    sincronizar_resultados_raiz
    continue
  fi

  instalar_apks
  rc_apk=$?
  if [ "$rc_apk" -eq 2 ]; then
    sincronizar_resultados_raiz
    exit 2
  fi
  if [ "$rc_apk" -ne 0 ]; then
    log "⚡ INFRA: falha ao instalar APK(s) do Giro"
    sincronizar_resultados_raiz
    continue
  fi

  executar_teste
  RC=$?
  tail -n 200 "$LOG" 2>/dev/null || true
  sincronizar_resultados_raiz

  if [ "$RC" -eq 0 ]; then
    log "✅ Fluxo do Giro concluído com sucesso (device $DEV)"
    RESULTADO="ok"
    break
  fi

  if [ "$RC" -eq 124 ] || grep -qE "$INFRA_RE" "$LOG" "$RESULTS_DIR/output.xml" 2>/dev/null; then
    log "⚡ INFRA: device caiu durante o teste (exit $RC) — recriando device"
    continue
  fi

  coletar_diagnostico_falha
  sincronizar_resultados_raiz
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