#!/usr/bin/env bash
set -euo pipefail

app_dir="$1"
lcov="$app_dir/coverage/lcov.info"

if ! grep -q "^SF:$app_dir/" "$lcov"; then
  echo "$lcov has no source path under $app_dir/" >&2
  exit 1
fi

if grep '^SF:' "$lcov" | grep -v "^SF:$app_dir/"; then
  echo "$lcov has the source paths above outside $app_dir/" >&2
  exit 1
fi
