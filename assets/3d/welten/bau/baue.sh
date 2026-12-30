#!/bin/sh
# Welten neu bauen: sh baue.sh <python mit bpy, numpy, embreex> [Name …]; Ergebnis liegt in assets/3d/welten/
cd "$(dirname "$0")" && PY=${1:-python3}; [ $# -gt 0 ] && shift
for w in ${@:-waage uhr tresor helfer buero bahn}; do $PY -c "import bpy" >/dev/null 2>&1; $PY - "$w" <<'P' || exit 1
import sys, runpy; sys.path.insert(0, '.'); import bpy; n = sys.argv[1]; sys.argv = [n + '.py', '..']; runpy.run_path(n + '.py', run_name='__main__')
P
done
