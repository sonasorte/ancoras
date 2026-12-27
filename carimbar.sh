#!/usr/bin/env bash
# Completa os carimbos antigos com a prova do Bitcoin e carimba as âncoras novas.
set -euo pipefail
cd "$(dirname "$0")/ancoras"
shopt -s nullglob
for carimbo in *.json.ots; do
  # "upgrade" dá erro enquanto o Bitcoin não confirmou: tenta de novo no dia seguinte.
  ots upgrade "$carimbo" || true
done
rm -f -- *.bak
for ancora in *.json; do
  [ -e "$ancora.ots" ] || ots stamp "$ancora"
done
