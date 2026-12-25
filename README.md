# Primythic

Ancient Wisdom. Primal Living.

Eine persönliche Wissensbibliothek auf Deutsch. Die Seite läuft ohne Serverlogik und ohne externe Skripte. GitHub Pages stellt die Dateien aus dem Hauptverzeichnis von `main` bereit.

## Persönliche Daten

Die App liest die bisherigen Schlüssel `primythic-own` und `primythic-fav` weiter. Für Sammlungen und Termine verwendet sie `primythic-folders` und `primythic-plans`. Die Daten bleiben im Browser. Über das Zahnrad kann man eine Sicherung herunterladen. Der Import unterstützt Version 1 und 2. Bei widersprüchlichen Fassungen desselben Eintrags meldet die App einen Konflikt, statt eine Fassung zu überschreiben.

## Inhalte

Die Beiträge stehen in `entries.js`. Bestehende Kennungen bleiben unverändert. Die passenden Bilddateien liegen in `assets`. Die Bilder sind generierte Illustrationen und keine historischen Aufnahmen. Die ersten 20 Beiträge enthalten Lesehinweise, keine einzeln geprüften Belege. Die Schweizer Bräuche verlinken auf die Dokumentation des Bundesamts für Kultur. Die Termine im Kalender dienen als Orientierung, nicht als Veranstaltungskalender.

## Entwicklung

Mit `python3 -m http.server 8000` lokal im Projektordner starten. Die Seite unter `http://localhost:8000/` öffnen. `tests/preview.html` zeigt die Seite in verschiedenen Fensterbreiten. Mit `node tests/logic.cjs` die Suche, Kalenderberechnung, Numerologie und Sicherungen testen. Die Schriften Cormorant Garamond und DM Sans liegen mit ihren OFL Lizenztexten unter `assets`.
