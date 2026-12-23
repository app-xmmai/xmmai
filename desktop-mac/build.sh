#!/bin/bash
# Run on macOS: builds downloads/XMM-AI.dmg (universal: Apple Silicon + Intel)
set -euo pipefail
cd "$(dirname "$0")/.."
B=$(mktemp -d); APP="$B/dmg/XMM AI.app"
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources" "$B/i.iconset"
for a in arm64 x86_64; do swiftc -O -target $a-apple-macos11.3 desktop-mac/main.swift -o "$B/$a"; done
lipo -create "$B/arm64" "$B/x86_64" -output "$APP/Contents/MacOS/XMMAI"
for s in 16 32 128 256 512; do
  sips -z $s $s icon-1024.png --out "$B/i.iconset/icon_${s}x$s.png" >/dev/null
  sips -z $((s*2)) $((s*2)) icon-1024.png --out "$B/i.iconset/icon_${s}x$s@2x.png" >/dev/null
done
iconutil -c icns "$B/i.iconset" -o "$APP/Contents/Resources/icon.icns"
cat > "$APP/Contents/Info.plist" <<P
<?xml version="1.0" encoding="UTF-8"?>
<plist version="1.0"><dict>
<key>CFBundleName</key><string>XMM AI</string>
<key>CFBundleIdentifier</key><string>com.xmm-ai.app</string>
<key>CFBundleExecutable</key><string>XMMAI</string>
<key>CFBundlePackageType</key><string>APPL</string>
<key>CFBundleIconFile</key><string>icon</string>
<key>CFBundleShortVersionString</key><string>1.0</string>
<key>LSMinimumSystemVersion</key><string>11.3</string>
<key>NSHighResolutionCapable</key><true/>
<key>NSMicrophoneUsageDescription</key><string>XMM AI uses the microphone for Voice Mode.</string>
</dict></plist>
P
codesign --force --sign - "$APP"
ln -s /Applications "$B/dmg/Applications"
hdiutil create -volname "XMM AI" -srcfolder "$B/dmg" -ov -format UDZO downloads/XMM-AI.dmg
