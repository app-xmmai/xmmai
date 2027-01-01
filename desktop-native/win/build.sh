#!/bin/sh -e
# builds downloads/XMM-AI.exe (needs go, binutils-mingw-w64, zip)
cd "$(dirname "$0")/../.."; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
cp desktop-native/win/main.go desktop-native/win/go.mod desktop-native/win/go.sum desktop-native/win/a.rc desktop-native/win/i.ico $T/
zip -qr $T/site.zip chat maps code-app *.js *.css *.svg icon*.png rules.txt img desktop-native/bar.js -x 'WORKER*' 'chat/*.md'
(cd $T && x86_64-w64-mingw32-windres --preprocessor=cat a.rc -O coff -o a.syso && GOOS=windows GOARCH=amd64 CGO_ENABLED=0 go build -trimpath -ldflags '-H windowsgui -s -w' -o XMM-AI.exe .)
cp $T/XMM-AI.exe downloads/XMM-AI.exe
