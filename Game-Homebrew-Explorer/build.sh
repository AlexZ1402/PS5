#!/usr/bin/env bash
# Baut dist/Game-Homebrew-Explorer-x86_64.AppImage. Benötigt: node, npm, curl, mksquashfs (squashfs-tools).
set -euo pipefail
cd "$(dirname "$0")"
version=$(node -p "require('./package.json').displayVersion")
[ -d node_modules/electron ] || npm install
[ -x node_modules/electron/dist/electron ] || node node_modules/electron/install.js

rm -rf build/AppDir; mkdir -p build/AppDir dist
[ -s build/runtime ] || curl -fsSL -o build/runtime https://github.com/AppImage/type2-runtime/releases/download/continuous/runtime-x86_64

dir=build/AppDir
cp -a node_modules/electron/dist "$dir/lib"
mv "$dir/lib/electron" "$dir/lib/game-homebrew-explorer"
rm -f "$dir/lib/chrome-sandbox" "$dir/lib/resources/default_app.asar"
find "$dir/lib/locales" -type f ! -name de.pak ! -name en-US.pak -delete
mkdir -p "$dir/lib/resources/app" "$dir/usr/share/icons/hicolor/512x512/apps"
cp app/* LICENSE "$dir/lib/resources/app/"
for t in game-homebrew-explorer.png .DirIcon usr/share/icons/hicolor/512x512/apps/game-homebrew-explorer.png; do cp app/icon.png "$dir/$t"; done

cat > "$dir/game-homebrew-explorer.desktop" <<D
[Desktop Entry]
Type=Application
Name=Game-Homebrew-Explorer
Comment=Eigene Spielsicherungen mit Cover anzeigen
Exec=AppRun
Icon=game-homebrew-explorer
Categories=Utility;
Terminal=false
StartupWMClass=game-homebrew-explorer
X-AppImage-Version=$version
D

cat > "$dir/AppRun" <<'D'
#!/bin/sh
here="$(dirname "$(readlink -f "$0")")"
# Manche Systeme (z. B. Ubuntu ab 24.04) sperren die Browser-Sandbox für AppImages.
unshare -Ur true 2>/dev/null || set -- --no-sandbox "$@"
exec "$here/lib/game-homebrew-explorer" "$@"
D
chmod 755 "$dir/AppRun"

mksquashfs "$dir" build/fs.sqfs -root-owned -noappend -comp zstd -Xcompression-level 19 -quiet -no-progress
out=dist/Game-Homebrew-Explorer-x86_64.AppImage
cat build/runtime build/fs.sqfs > "$out"; chmod +x "$out"
echo "Fertig: $out"
