#!/bin/sh
# Makes explorer/xhm.js again from the official source code.   sh tools/wave/make.sh <folder with the C and .h files, see README.md>
set -e
here=$(cd "$(dirname "$0")" && pwd); src=$(cd "$1" && pwd); tmp=$(mktemp -d); export XHM_SRC="$src"
node "$here/translate.js" "$src" "$tmp/full.js" $(cat "$here/roots.txt")
node --expose-internals "$here/shrink.js" "$tmp/full.js" "$tmp/short.js"
node --expose-internals "$here/join.js" "$tmp/short.js" "$src" "$here/../../explorer/xhm.js"
XHM_RAW="$tmp/full.js" node "$here/check.js"
rm -r "$tmp"
