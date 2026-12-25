cd "$(dirname "$0")/../.."
python -m http.server 18971 --bind 127.0.0.1 >/dev/null 2>&1 & S=$!
trap 'kill $S' EXIT
sleep 1.5
PROPRIO=1 PORTA=18971 node casos/duda-foto/foto.mjs saida="$1" n="$2"
