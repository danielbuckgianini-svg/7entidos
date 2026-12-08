#!/bin/bash
# Junta a lógica do Rei, os eventos e o roteador num arquivo só (worker.js), para colar no painel do Cloudflare.
cd "$(dirname "$0")"
{ echo "/* GERADO por montar.sh — não edite aqui; edite rei-logica.js, rei-banco-extra.js, rei-fios.js, eventos.js ou worker-base.js */"; cat rei-logica.js rei-banco-extra.js rei-fios.js eventos.js worker-base.js; } > worker.js
echo "worker.js pronto ($(wc -l < worker.js) linhas)"
