#!/usr/bin/env bash
# Creates the Google Play UPLOAD key for 2B Screen and writes keystore.properties (git-ignored).
# Run once, then keep the .jks file and the passwords safe (password manager + a backup copy):
# without them you cannot publish updates until Google resets the upload key.
#
#   npm run play:keystore
set -euo pipefail
cd "$(dirname "$0")/.."

KEYSTORE="${KEYSTORE:-$HOME/.android/2bscreen-upload.jks}"
ALIAS="${ALIAS:-upload}"
if [ -f "$KEYSTORE" ]; then
  echo "Ya existe $KEYSTORE. No se sobrescribe. Bórralo a mano solo si sabes lo que haces."
  exit 1
fi
mkdir -p "$(dirname "$KEYSTORE")"

read -r -s -p "Contraseña para la llave de subida (mín. 6 caracteres): " PASS; echo
read -r -s -p "Repite la contraseña: " PASS2; echo
[ "$PASS" = "$PASS2" ] || { echo "Las contraseñas no coinciden."; exit 1; }
[ ${#PASS} -ge 6 ] || { echo "Muy corta."; exit 1; }

keytool -genkeypair -v -keystore "$KEYSTORE" -alias "$ALIAS" -keyalg RSA -keysize 4096 -validity 10000 \
  -storepass "$PASS" -keypass "$PASS" \
  -dname "CN=2B Screen, O=Panelvo Technologies, C=DO"

umask 077
cat > keystore.properties <<PROPS
# Google Play upload key for 2B Screen. Never commit this file.
storeFile=$KEYSTORE
storePassword=$PASS
keyAlias=$ALIAS
keyPassword=$PASS
PROPS
unset PASS PASS2
echo
echo "Listo: $KEYSTORE y keystore.properties."
echo "Guarda una copia del .jks y la contraseña fuera de esta computadora."
