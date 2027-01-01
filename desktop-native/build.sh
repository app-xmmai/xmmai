#!/bin/sh -e
# builds downloads/XMM-AI-x86_64.AppImage (needs mksquashfs)
cd "$(dirname "$0")/.."
T=$(mktemp -d); D=$T/AppDir; mkdir $D
zip -qr $D/site.zip chat maps code-app *.js *.css *.svg icon*.png rules.txt img desktop-native/bar.js -x 'WORKER*' 'chat/*.md'
cp desktop-native/xmm.py $D/; cp desktop-native/icon.png $D/xmm-ai.png; cp desktop-native/icon.png $D/.DirIcon
printf '#!/bin/sh\nexec python3 "$(dirname "$(readlink -f "$0")")/xmm.py" "$@"\n' >$D/AppRun; chmod +x $D/AppRun
printf '[Desktop Entry]\nType=Application\nName=XMM AI\nExec=AppRun %u\nMimeType=x-scheme-handler/xmmai;\nIcon=xmm-ai\nCategories=Utility;\nStartupWMClass=xmm-ai\nActions=restart;logout;quit;\n[Desktop Action restart]\nName=Restart XMM AI\nExec=AppRun --restart\n[Desktop Action logout]\nName=Log out\nExec=AppRun --logout\n[Desktop Action quit]\nName=Quit\nExec=AppRun --quit\n' >$D/xmm-ai.desktop
O=downloads/XMM-AI-x86_64.AppImage; N=$($O --appimage-offset); head -c $N $O >$T/rt
mksquashfs $D $T/fs -root-owned -noappend -comp gzip -quiet -no-progress
cat $T/rt $T/fs >$O
