#!/bin/sh -e
# publishes the terminal app to downloads/
cd "$(dirname "$0")/.."
cp cli/xmm downloads/xmm; cp cli/install.sh downloads/install.sh
