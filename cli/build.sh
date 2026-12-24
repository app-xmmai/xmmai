#!/bin/sh -e
# builds downloads/xmm-cli.deb, xmm-cli.rpm, xmm and install.sh
cd "$(dirname "$0")/.."; V=1.0.0; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
install -Dm755 cli/xmm $T/deb/usr/bin/xmm
mkdir $T/deb/DEBIAN
printf 'Package: xmm-cli\nVersion: %s\nArchitecture: all\nDepends: python3 (>= 3.8)\nMaintainer: XMM AI <noreply@xmm-ai.com>\nDescription: XMM AI in your terminal\n' $V >$T/deb/DEBIAN/control
dpkg-deb --root-owner-group -Zxz --build $T/deb downloads/xmm-cli.deb >/dev/null
cp cli/xmm $T/xmm
cat >$T/x.spec <<S
Name: xmm-cli
Version: $V
Release: 1
Summary: XMM AI in your terminal
License: Proprietary
BuildArch: noarch
Requires: python3
AutoReqProv: no
%description
XMM AI in your terminal.
%install
install -Dm755 $T/xmm %{buildroot}/usr/bin/xmm
%files
/usr/bin/xmm
S
rpmbuild --quiet -bb --define "_topdir $T/rpm" --define '__os_install_post %{nil}' $T/x.spec
cp $T/rpm/RPMS/noarch/*.rpm downloads/xmm-cli.rpm
cp cli/xmm downloads/xmm; cp cli/install.sh downloads/install.sh
