# Game-Homebrew-Explorer

Zeigt eigene Spielsicherungen für PS5 und PS4 als Regal mit Covern an. Läuft komplett offline.

**Version 0.8a** (frühe Vorabversion) · [Download](https://github.com/AlexZ1402/PS5/releases)

![Regal mit Beispielspielen](docs/screenshot.png)

*Alle Cover und Titel in den Bildern sind Platzhalter.*

## Funktionen

- Liest Titel, ID, Version und Cover direkt aus den Sicherungen
- Tabs für **Spiele**, **Updates** und **DLC**, mit Zuordnung zum passenden Spiel
- 2 bis 10 Cover pro Reihe, passt sich dem Bildschirm an
- Suche, Filter, Sortierung, eigene Cover und Namen
- Keine Netzwerkverbindung; Sicherungen werden nur gelesen, nie verändert

![Details zu einem Spiel](docs/details.png)

## Unterstützte Formate

| Format | Hinweis |
|---|---|
| Spielordner mit `sce_sys` | PS5 und PS4 |
| `.pkg` | soweit Titel und Cover unverschlüsselt vorliegen |
| `.exfat` | |
| `.ffpkg` | UFS2 |
| `.ffpfs`, `.ffpfsc` | unsigniert und unverschlüsselt, auch mit verschachteltem Abbild |

PS5-Updates werden bisher nur am Datei- oder Ordnernamen erkannt, zum Beispiel `-patch` oder `Update`.
Falsch einsortierte Einträge lassen sich in den Details über „Art“ korrigieren.

## Starten

**AppImage (Linux, 64 Bit):**

```sh
chmod +x Game-Homebrew-Explorer-x86_64.AppImage
./Game-Homebrew-Explorer-x86_64.AppImage
```

**Ohne Installation:** `app/index.html` in Chrome oder Edge öffnen.

**Aus dem Quellcode:**

```sh
npm install
npm start        # starten
npm run build    # AppImage bauen, benötigt curl und squashfs-tools
```

## Was das Programm nicht tut

Game-Homebrew-Explorer erstellt, entschlüsselt, lädt oder verteilt keine Spiele und umgeht keinen Kopierschutz.
Es enthält keine Spieldaten, Schlüssel oder Cover. Bitte nur mit eigenen, rechtmäßig erstellten Sicherungen verwenden.

## Rechtliches

Dies ist ein unabhängiges Projekt und kein Produkt von Sony Interactive Entertainment. Es besteht keine Verbindung zu Sony.
„PlayStation“, „PS4“ und „PS5“ sind Marken der Sony Interactive Entertainment Inc. und werden hier nur zur Angabe der Kompatibilität genannt.

Lizenz: [GPL-3.0-or-later](LICENSE)

## Dank

- [MkPFS](https://github.com/PSBrew/MkPFS) (GPLv3): Referenz für den Aufbau der PFS- und PFSC-Abbilder
- [Electron](https://www.electronjs.org/) (MIT) und [AppImage type2-runtime](https://github.com/AppImage/type2-runtime) (MIT)
