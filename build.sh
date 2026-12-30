#!/bin/bash
# Builds build/rattle-mind with the Rattle toolchain in $RATTLE_HOME, if a source is newer.
set -euo pipefail
cd "$(dirname "$0")"
home="${RATTLE_HOME:-/opt/rattle}"
out=build/rattle-mind
if [ -x "$out" ] && [ -z "$(find src -name '*.rt' -newer "$out" -print -quit)" ]; then
  exit 0
fi
mkdir -p build
lib="$home/src/rattle/library"
"$home/bin/rattle" build --unproved --crate-name app --output "$out" \
  --library-crates core,os,access,heap,global,alloc,std \
  core="$lib/core/src/lib.rt" \
  os="$lib/os/src/lib.rt,core" \
  access="$lib/access/src/lib.rt,core,os" \
  heap="$lib/heap/src/lib.rt,core,access,os" \
  global="$lib/global/src/lib.rt,core" \
  alloc="$lib/alloc/src/lib.rt,core,global" \
  std="$lib/std/src/lib.rt,core,access,alloc,global,heap,os" \
  app=src/main.rt,core,alloc,std
echo "built $out"
