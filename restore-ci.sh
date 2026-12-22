#!/usr/bin/env bash
# Only the disposable workflow service; no external database argument.
set -euo pipefail
[[ "${GITHUB_ACTIONS:-}" == true ]]
unset PGSERVICE PGHOSTADDR PGOPTIONS
export PGHOST=127.0.0.1 PGPORT=5432 PGUSER=postgres PGDATABASE=postgres
work=$(mktemp -d)
trap 'rm -rf -- "$work"' EXIT
createdb am_test_source
createdb am_test_restore
psql -X -v ON_ERROR_STOP=1 -d am_test_source -c "create schema am_web; create table am_web.fixture(i int primary key); insert into am_web.fixture values(42)"
pg_dump -Fc -n am_web -n public -f "$work/test.dump" am_test_source
pg_restore --exit-on-error --single-transaction --no-owner --no-privileges -d am_test_restore "$work/test.dump"
test "$(psql -X -At -d am_test_restore -c 'select i from am_web.fixture')" = 42
