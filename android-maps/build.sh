#!/bin/sh -e
# builds downloads/XMM-Maps.apk. KEYSTORE and KSPASS point at the private signing key (never commit it).
# needs: openjdk, aapt, zipalign, apksigner, dalvik-exchange, android-sdk-platform-23
set -e
cd "$(dirname "$0")"
: "${KEYSTORE:?set KEYSTORE}" "${KSPASS:?set KSPASS}"
J=/usr/lib/android-sdk/platforms/android-23/android.jar; T=$(mktemp -d); mkdir $T/c
aapt package -f -M AndroidManifest.xml -S res -I $J -F $T/a.apk
javac -nowarn -source 8 -target 8 -bootclasspath $J -d $T/c src/com/xmmai/maps/*.java
dalvik-exchange --dex --min-sdk-version=24 --output=$T/classes.dex $T/c
(cd $T && aapt add a.apk classes.dex >/dev/null)
zipalign -f 4 $T/a.apk $T/b.apk
apksigner sign --ks "$KEYSTORE" --ks-pass "pass:$KSPASS" --out ../downloads/XMM-Maps.apk $T/b.apk
rm -f ../downloads/XMM-Maps.apk.idsig; rm -rf $T
