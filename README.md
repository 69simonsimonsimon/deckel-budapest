# Deckel Budapest

Getränke zählen, live für die ganze Gruppe. Läuft als Web-App im Browser und ohne Konto.

- Jedes Handy speichert den ganzen Stand selbst und gleicht ihn ab, sobald es Netz hat.
- Der Abgleich läuft über öffentliche MQTT-Server. Die Daten sind mit AES-GCM verschlüsselt, der Schlüssel steckt nur im Einladungslink hinter dem `#`.
- Wer den Link hat, kann mitlesen und mitschreiben.

Schrift: Bricolage Grotesque (OFL, siehe `OFL.txt`). Verbindung: [MQTT.js](https://github.com/mqttjs/MQTT.js) (MIT).
