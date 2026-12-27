#!/usr/bin/env bash
# Corre los datos de ejemplo y las pruebas SQL contra la base local desechable.
set -euo pipefail
db="${DATABASE_URL:-postgresql://postgres:postgres@127.0.0.1:54322/postgres}"
run() { psql "$db" -v ON_ERROR_STOP=1 -q -f "$1"; }
run supabase/ci/fixtures.sql
status=0
for test in supabase/tests/*.sql; do
  echo "== $test"
  run "$test" || status=1
done
exit $status
