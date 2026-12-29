# Haushaltsrechner Knittlingen

Wie verändert sich das ordentliche Ergebnis, wenn der Kreisumlagesatz sinkt, die Gewerbesteuer hinter dem Ansatz bleibt oder die Stadt ihre Energiekosten senkt? Der Rechner vergleicht eigene Annahmen mit dem Kernhaushalt 2026 und 2027 und der Finanzplanung 2028 bis 2030.

## Öffnen

1. [Projekt als ZIP herunterladen](https://github.com/akozel84-dotcom/Haushaltsrechner-Knittlingen/archive/refs/heads/main.zip) und vollständig entpacken.
2. Im entpackten Ordner `index.html` in einem aktuellen Browser öffnen. Die Dateien im selben Ordner lassen.
3. Ein Jahr auswählen. Die Zahlen oder Schieberegler verändern nur dieses Jahr. Ein Punkt unter der Jahreszahl zeigt geänderte Annahmen.

Zum Ausprobieren die Schaltfläche **Kreisumlage −1 Punkt** wählen. Für 2027 sinkt der angenommene Satz von 40,65 % auf 39,65 %. Bei unveränderter Steuerkraftsumme steigt das ordentliche Ergebnis von 23.400 € auf 180.580,57 €. Das ist eine Beispielrechnung.

**Speichern** lädt alle fünf Jahre als JSON-Datei auf das eigene Gerät. **Laden** stellt den Stand wieder her. Beim Schließen der Seite gehen ungesicherte Änderungen verloren. Die Berechnung läuft vollständig im Browser. Eigene Szenarien gehören nicht in dieses öffentliche Repository.

## Rechenweg

| Eingabe | Auswirkung auf das ordentliche Ergebnis |
| --- | --- |
| Erreichter globaler Minderaufwand | Der Plan enthält bereits 100 %. Der nicht erreichte Anteil verschlechtert das Ergebnis. |
| Reinigung, Energie, Erstattungen an Kita-Träger | Ansatz des Jahres mal zusätzlicher Einsparquote. Energie umfasst Strom, Gas, Heizöl und Holzpellets. |
| Gewerbesteuer | Abweichung vom Plan in Euro, brutto ohne Folgewirkungen auf den Finanzausgleich. |
| Kreisumlage | Steuerkraftsumme × Änderung in Prozentpunkten ÷ 100, mit umgekehrtem Vorzeichen. Ein höherer Satz belastet den Haushalt. |
| Weitere Nettoentlastung | Zusätzlicher Jahresbetrag in Euro. Mehrkosten und Mindererträge mit negativem Vorzeichen erfassen. |

Jede Einsparung nur einmal berücksichtigen. Beispiele ersetzen die Eingaben des ausgewählten Jahres. Die anderen Jahre bleiben unverändert. Das Modell schreibt Änderungen nicht fort und lässt Sonderergebnisse aus Verkäufen außen vor. Investitionen und Liquidität sind zum Vergleich mit ihren unveränderten Planwerten aufgeführt.

## Quelle

[Stadt Knittlingen, Haushaltsplan 2026/2027 mit Finanzplanung bis 2030](https://www.knittlingen.de/verwaltung-service/haushalt-und-rechnungsabschluss). Die Seitenangaben beziehen sich auf die Seitenzählung der PDF-Datei.

| PDF-Seiten | Inhalt |
| --- | --- |
| 43 und 45–48 | Gewerbesteuer, Erträge, Aufwendungen, Reinigung, Energieträger, Minderaufwand und ordentliches Ergebnis |
| 58–61 und 637 | Finanzhaushalt, Liquidität, gerundete Mindestliquidität |
| 337 | Erstattungen an andere Kita-Träger |
| 689 | Kreisumlagesätze und Steuerkraftsummen |

## Technische Hinweise

Die Anwendung läuft ohne Server und ohne externe Bibliotheken. `modell.js` enthält die Planwerte und Berechnungen. `app.js` steuert die Oberfläche, `stil.css` die Anzeige und Druckansicht.

Mit Node.js ab Version 20 führt `node --test modell.test.js` die Rechentests aus. Der Befehl `node offline.js` erzeugt eine einzelne HTML-Datei im Arbeitsverzeichnis. Eine bereits vorhandene Datei gleichen Namens bleibt geschützt.
