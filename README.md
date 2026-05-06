# Notebook

Eine moderne, reduzierte Notiz-App als PWA-Grundlage für PC, iPad und iPhone.

## Funktionen

- Schnellwechsel zwischen Notizbüchern
- Übersicht mit Notizanzahl, Favoriten und Tags
- Darkmode-first Design mit responsivem Layout
- Notizen erstellen, bearbeiten, löschen und favorisieren
- Suche über Titel, Inhalt und Tags
- Export und Import als JSON-Datei für manuelles Mitnehmen ohne zusätzlichen Account
- Lokale Speicherung im Browser via `localStorage`
- PWA-Manifest und Service Worker für Installation auf unterstützten Geräten

## Entwicklung

```bash
npm run dev
```

## Build

```bash
npm run build
```

## Hinweis zu geräteübergreifender Nutzung

Die App ist als installierbare Web-App vorbereitet und kann per JSON-Export/-Import ohne zusätzlichen Account zwischen Geräten mitgenommen werden. Für automatische Echtzeit-Synchronisierung zwischen Geschäfts-PC, iPad und iPhone sollte im nächsten Schritt eine eigene kleine Backend-API oder ein selbst kontrollierter Sync-Dienst angebunden werden. Die aktuelle Version speichert Daten lokal im jeweiligen Browser.
