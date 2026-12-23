#!/bin/sh -e
# builds downloads/XMM-AI-x86_64.AppImage (needs mksquashfs)
cd "$(dirname "$0")/.."
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; D=$T/AppDir; mkdir $D
zip -qr $D/site.zip chat code-app sync.html maps *.js *.css *.svg icon*.png rules.txt img -x 'WORKER*' 'chat/*.md'
cp desktop-native/xmm.py $D/; cp icon-512.png $D/xmm-ai.png; cp icon-512.png $D/.DirIcon
printf '#!/bin/sh\nexec python3 "$(dirname "$(readlink -f "$0")")/xmm.py"\n' >$D/AppRun; chmod +x $D/AppRun
printf '[Desktop Entry]\nType=Application\nName=XMM AI\nExec=AppRun\nIcon=xmm-ai\nCategories=Utility;\nStartupWMClass=xmm-ai\n' >$D/xmm-ai.desktop
O=downloads/XMM-AI-x86_64.AppImage; N=$($O --appimage-offset); head -c $N $O >$T/rt
mksquashfs $D $T/fs -root-owned -noappend -comp gzip -quiet -no-progress
cat $T/rt $T/fs >$O
