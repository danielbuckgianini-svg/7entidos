#!/bin/bash
# Junta o servidor da conta num arquivo só, para colar no painel do Cloudflare (Worker "7entidos-conta").
# Rodar na raiz do projeto: bash servidor-conta/montar.sh
set -e
cd "$(dirname "$0")/.."
node servidor-conta/testes.mjs
npx --yes esbuild@0.24.0 servidor-conta/worker.js --bundle --format=esm --platform=neutral --outfile=servidor-conta/para-colar.js --log-level=warning
echo "pronto: servidor-conta/para-colar.js"
