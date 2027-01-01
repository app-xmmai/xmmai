#!/bin/sh -e
# builds downloads/xmm-ai.deb and xmm-ai.rpm (desktop app)
cd "$(dirname "$0")/.."; V=1.6.23; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; R=$T/root; A=$R/usr/lib/xmm-ai
mkdir -p $A $R/usr/bin $R/usr/share/applications $R/usr/share/icons/hicolor/512x512/apps $T/deb/DEBIAN
zip -qr $A/site.zip chat code-app maps *.js *.css *.svg icon*.png rules.txt img desktop-native/bar.js -x 'WORKER*' 'chat/*.md'
cp desktop-native/xmm.py $A/; cp desktop-native/icon.png $A/xmm-ai.png
cp desktop-native/icon.png $R/usr/share/icons/hicolor/512x512/apps/xmm-ai.png
printf '#!/bin/sh\nexec python3 /usr/lib/xmm-ai/xmm.py "$@"\n' >$R/usr/bin/xmm-ai; chmod 755 $R/usr/bin/xmm-ai
printf '[Desktop Entry]\nType=Application\nName=XMM AI\nExec=xmm-ai %u\nMimeType=x-scheme-handler/xmmai;\nIcon=xmm-ai\nCategories=Utility;\nStartupWMClass=xmm-ai\nActions=restart;logout;quit;\n[Desktop Action restart]\nName=Restart XMM AI\nExec=xmm-ai --restart\n[Desktop Action logout]\nName=Log out\nExec=xmm-ai --logout\n[Desktop Action quit]\nName=Quit\nExec=xmm-ai --quit\n' >$R/usr/share/applications/xmm-ai.desktop
chmod -R u=rwX,go=rX $R
cp -a $R/. $T/deb/
printf 'Package: xmm-ai\nVersion: %s\nArchitecture: all\nDepends: python3, python3-gi, gir1.2-gtk-3.0, gir1.2-webkit2-4.1 | gir1.2-webkit2-4.0\nMaintainer: XMM AI <noreply@xmm-ai.com>\nDescription: XMM AI desktop app\n' $V >$T/deb/DEBIAN/control
dpkg-deb --root-owner-group -Zxz --build $T/deb downloads/xmm-ai.deb >/dev/null
cat >$T/x.spec <<S
Name: xmm-ai
Version: $V
Release: 1
Summary: XMM AI desktop app
License: Proprietary
BuildArch: noarch
Requires: python3, python3-gobject, gtk3, (webkit2gtk4.1 or webkit2gtk4.0)
AutoReqProv: no
%description
XMM AI desktop app.
%install
mkdir -p %{buildroot}
cp -a $R/. %{buildroot}/
%files
/usr/lib/xmm-ai
/usr/bin/xmm-ai
/usr/share/applications/xmm-ai.desktop
/usr/share/icons/hicolor/512x512/apps/xmm-ai.png
S
rpmbuild --quiet -bb --define "_topdir $T/rpm" --define '__os_install_post %{nil}' $T/x.spec
cp $T/rpm/RPMS/noarch/*.rpm downloads/xmm-ai.rpm
