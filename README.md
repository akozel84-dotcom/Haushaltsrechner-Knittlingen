# Haushaltsrechner Knittlingen

[Rechner im Browser öffnen](https://akozel84-dotcom.github.io/Haushaltsrechner-Knittlingen/)

Lege für jedes Jahr von 2026 bis 2030 eigene Positionen an. Die beiden Anzeigen vergleichen dein Szenario mit den Ansätzen des Kernhaushalts. Ab 2028 handelt es sich um Finanzplanungswerte.

## Planwerte erkunden

Das ausgewählte Jahr gilt für alle Ansichten. Die drei Planansichten zeigen die unveränderten Beträge des Kernhaushalts. Du kannst direkt zu jeder Ansicht verlinken.

- [Planansätze](https://akozel84-dotcom.github.io/Haushaltsrechner-Knittlingen/#plan) zeigt die Zusammensetzung der ordentlichen Erträge und Aufwendungen, das Sonderergebnis, den Finanzhaushalt und vier Kennzahlen im Fünfjahresvergleich.
- [Kostenstellen](https://akozel84-dotcom.github.io/Haushaltsrechner-Knittlingen/#kostenstellen) enthält 207 Einzelblätter und zwei eindeutig zuordenbare Produktgruppen mit nur einer Kostenstelle. Suche nach Name oder Nummer und filtere nach Aufgabenbereich oder Ergebnis. In jeder Zeile öffnet sich die Entwicklung von 2026 bis 2030.
- [Investitionen](https://akozel84-dotcom.github.io/Haushaltsrechner-Knittlingen/#investitionen) zeigt zuerst die fünf größten Auszahlungen des Jahres. Darunter stehen alle Maßnahmen mit Ein- oder Auszahlungen im gewählten Jahr. „Gesamtzeitraum 2026–2030“ summiert je Maßnahme alle fünf Jahre und zeigt alle 65 Posten mit Planwerten. Die Rangliste oben bezieht sich weiterhin auf das Kalenderjahr.

### Gesamtvolumen und Saldo

Das Gesamtvolumen der Kostenstelle ist die Summe aus ordentlichem Aufwand und intern bezogenen Leistungen. Die Erträge enthalten die intern erbrachten Leistungen. Die Differenz aus Erträgen und Volumen entspricht dem Nettoressourcenüberschuss oder -bedarf in Zeile 25. Die internen Leistungen erhöhen beide Seiten um denselben Gesamtbetrag. Der Saldo des Kernhaushalts bleibt dadurch unverändert.

Die Einzelblätter decken zwei Beträge der Produktgruppen nicht ab. In Gruppe 5480 liegen die Erträge von 2027 bis 2030 um jeweils 22.500 € höher. In Gruppe 5730 liegen die Aufwendungen 2028 um 5.000 € höher. Die ungefilterte Liste erläutert diese Differenzen separat. Die Gesamtansätze folgen dem veröffentlichten Gesamtergebnishaushalt.

## Positionen erfassen

1. Wähle das Haushaltsjahr. Jede Position beginnt mit leeren Feldern und ohne Vorauswahl.
2. Vergib eine Bezeichnung und trage die Änderung gegenüber dem Plan in Euro ein. Positive Beträge erhöhen die gewählte Position, negative Beträge mindern sie. Mit **±** wechselst du das Vorzeichen.
3. Kreuze eine Art im Ergebnishaushalt, im Finanzhaushalt oder in beiden an. Ein erneuter Klick hebt die Auswahl auf. Pro Haushalt ist jeweils eine Art möglich.
4. Bei einer Zuordnung zu beiden Haushalten gilt zunächst derselbe Betrag. Mit **Anderer Betrag im Finanzhaushalt** kannst du beide Beträge unabhängig eingeben.
5. Mit **Position hinzufügen** lässt sich die Liste beliebig erweitern. Mit **Rückgängig** kannst du auch versehentlich entfernte Positionen wiederherstellen.

| Ausgewählte Art | Wirkung eines positiven Betrags |
| --- | --- |
| Aufwendungen | Das ordentliche Ergebnis sinkt. |
| Erträge | Das ordentliche Ergebnis steigt. |
| Auszahlungen | Der Finanzsaldo und die Liquidität sinken. |
| Einzahlungen | Der Finanzsaldo und die Liquidität steigen. |

Bei einer Minderung kehrt sich die Wirkung um. Ein noch offener Eintrag ist gekennzeichnet und bleibt bis zur vollständigen Eingabe aus der Rechnung heraus. Eine Bezeichnung ist optional.

## Rechenweg

Das ordentliche Ergebnis ergibt sich aus Erträgen abzüglich Aufwendungen. Der Finanzsaldo entspricht der Veränderung des Finanzierungsmittelbestands aus laufender Tätigkeit, Investitionen und Finanzierung einschließlich Krediten und Tilgung. Beide Salden bleiben getrennt.

Jede Position wirkt einmal im gewählten Jahr. Die liquiden Eigenmittel am Jahresende entsprechen dem Planbestand zuzüglich aller bis dahin erfassten Zahlungsänderungen. Die Vorjahresermächtigungen von netto 895.000 € sind 2026 bereits im geplanten Endbestand berücksichtigt. Bei wiederkehrenden Maßnahmen muss jede Jahreswirkung separat erfasst werden. Das Modell ergänzt keine Abschreibungen, Zinsen oder sonstigen Folgewirkungen.

## Speichern und drucken

**Speichern** lädt alle fünf Jahre samt offener Positionen als JSON-Datei auf das eigene Gerät. **Laden** stellt den Stand wieder her. Version 1 enthielt nur Änderungen am Ergebnis. Beim Import erscheint deren Nettowirkung pro Jahr als bearbeitbare Position. Die ursprüngliche Aufteilung ist in der alten Datei erhalten.

**Drucken** gibt die aktuelle Ansicht aus. Im Rechner umfasst der Ausdruck die Positionen aller Jahre, den Vergleich und die beiden Salden des ausgewählten Jahres. Die Anwendung verarbeitet Eingaben im Browser und sendet sie an keinen Server. Beim Schließen der Seite gehen ungesicherte Änderungen verloren. Eigene Szenariodateien gehören nicht in dieses öffentliche Repository.

## Quelle

[Stadt Knittlingen, Haushaltsplan 2026/2027 mit Finanzplanung bis 2030](https://www.knittlingen.de/verwaltung-service/haushalt-und-rechnungsabschluss). Die Seitenangaben beziehen sich auf die Seitenzählung der PDF-Datei.

| PDF-Seiten | Inhalt |
| --- | --- |
| 43 und 45–48 | Erträge, Aufwendungen und ordentliches Ergebnis |
| 58–61 | Laufende Zahlungen, Investitionen, Finanzierung und Veränderung des Finanzierungsmittelbestands in Zeile 36 |
| 81–625 | Einzelblätter der Kostenstellen mit ordentlichen und internen Beträgen |
| 227–228 und 626–627 | Zuordnung Rettungsdienst 12700000 und Allgemeine Finanzwirtschaft 61200000 |
| 503–509 und 592–612 | Abgleich der Produktgruppen 5480 und 5730 |
| 78–599 | Investitionsübersichten, Einzahlungen und Auszahlungen nach Zeilen 6 und 13. Die Verpflichtungsermächtigung in Spalte 7 zählt nicht als Zahlung. |
| 637 | Liquide Eigenmittel, übertragene Ermächtigungen und gerundete Mindestliquidität |
| 337 und 689 | Zusätzliche Planwerte für den Import aus Version 1 |

## Offline nutzen und testen

[Projekt als ZIP herunterladen](https://github.com/akozel84-dotcom/Haushaltsrechner-Knittlingen/archive/refs/heads/main.zip), vollständig entpacken und im entpackten Ordner `index.html` in einem aktuellen Browser öffnen. Die Dateien im selben Ordner lassen.

Die Anwendung läuft ohne externe Bibliotheken. `modell.js` enthält die Planwerte und Berechnungen. `app.js` steuert die Oberfläche, `stil.css` die Anzeige und Druckansicht. `plandaten.js` enthält die zusätzlichen öffentlichen Planwerte, `planansicht.js` die Auswertungen. Einige gekürzte Bezeichnungen sind für die Anzeige ausgeschrieben. Mit Node.js ab Version 20 führt `node --test` die Rechentests und den Abgleich aller fünf Planjahre aus. Der Befehl `node offline.js` erzeugt eine einzelne HTML-Datei im Arbeitsverzeichnis. Eine bereits vorhandene Datei gleichen Namens bleibt geschützt.
