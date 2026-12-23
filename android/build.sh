#!/bin/sh -e
# builds downloads/XMM-AI.apk. KEYSTORE and KSPASS point at the private signing key (never commit it).
# needs: openjdk, aapt, zipalign, apksigner, dalvik-exchange, android-sdk-platform-23
cd "$(dirname "$0")"
: "${KEYSTORE:?set KEYSTORE}" "${KSPASS:?set KSPASS}"
J=/usr/lib/android-sdk/platforms/android-23/android.jar; T=$(mktemp -d); mkdir $T/c
aapt package -f -M AndroidManifest.xml -S res -I $J -F $T/a.apk
javac -nowarn -source 7 -target 7 -bootclasspath $J -d $T/c src/com/xmmai/app/*.java
dalvik-exchange --dex --output=$T/classes.dex $T/c
(cd $T && aapt add a.apk classes.dex >/dev/null)
zipalign -f 4 $T/a.apk $T/b.apk
apksigner sign --ks "$KEYSTORE" --ks-pass "pass:$KSPASS" --out ../downloads/XMM-AI.apk $T/b.apk
rm -f ../downloads/XMM-AI.apk.idsig; rm -rf $T
