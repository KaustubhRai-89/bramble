---
version: 1.53.0
---

Das Verschieben von Einträgen zwischen Tresoren ist zuverlässiger.

- Das Verschieben oder Kopieren von Einträgen in einen anderen Tresor läuft jetzt in einem eigenen Fenster ab und geht nicht verloren, wenn das Popup geschlossen wird.
- Der Zeitpunkt der letzten Synchronisierung berücksichtigt jetzt auch das Postfach, nicht nur direkte Synchronisierungen zwischen Geräten.
- Wenn Sie das Postfach ausschalten und wieder einschalten, gehen keine in der Zwischenzeit vorgenommenen Änderungen mehr verloren.
- Erneutes Drücken von Ctrl+Shift+L (Cmd+Shift+L auf einem Mac) füllt das nächste für die Website gespeicherte Login aus.
- Ziehen Sie die Websites eines Logins in die gewünschte Reihenfolge.
- Legen Sie für jede Website eines Logins fest, wo Bramble es anbietet: überall auf der Website, nur auf einem Host, nur auf einer genauen Adresse oder nie. Klicken Sie auf das Zahnrad neben der Website.
- Ein neues Element wird jetzt nach dem Speichern geöffnet, sodass Sie sofort daraus kopieren können.
- Die Login-Liste, das Symbol in Feldern und die Speicher-Karte werden jetzt über Pop-up-Anmeldefenstern angezeigt, die sie früher verdeckt haben, wie auf amctheatres.com.
- Speichern Sie die Website eines Logins, ohne https:// einzugeben.
- Bramble entfernt jetzt ein kopiertes Passwort oder einen kopierten Notfallcode nach der in „Einstellungen“ festgelegten Zeit aus der Zwischenablage.
- Wenn ein Backup-Server nicht antwortet, werden spätere Backups weiterhin ausgeführt.
- Wenn Sie eine Website aus Bramble öffnen, wird Ihr Login jetzt nur auf dieser Website ausgefüllt, nicht auf den anderen Subdomains dieser Website.
- Eine lange Website-Adresse in einem Login zeigt jetzt immer den gesamten Website-Namen.
- Um Ihr Master-Passwort auszuschalten, müssen Sie es jetzt zuerst eingeben.
- Nichts auf einer Seite kann die Login-Liste mehr verdecken, und Bramble füllt ein Login nur aus, wenn die Liste sichtbar ist.
- Bramble füllt Identitäten und benutzerdefinierte Felder nicht mehr in Eingabefelder, die ausgeblendet sind oder außerhalb der Seite liegen.
- In einem 2FA-Code-Feld zeigt die Liste jetzt jedes Login für die Website und gibt an, welche kein 2FA-Code haben.
- Das Verknüpfen der Desktop-App ersetzt keinen Browser-Tresor mehr, für den Cloud-Backups oder ein Postfach eingerichtet sind.
- Ist die automatische Sperre auf „Sofort“ eingestellt, sperrt Bramble jetzt immer, wenn Sie es schließen.
- Ein Passkey-Dialog, der eine Weile offen bleibt, schlägt jetzt nicht mehr fehl.
- Prüfungen auf Datenlecks und „Passkeys einmal pro Entsperren bestätigen“ werden jetzt pro Tresor festgelegt.
- Wöchentliche Prüfungen auf Datenlecks sind jetzt über die Zeit verteilt.
- Wenn Sie die Synchronisierung auf einem Gerät beenden, wird jetzt Ihr Master-Passwort abgefragt.
- Bramble warnt Sie jetzt, bevor es ein Passwort für einen Backup-Server mit einer http://-Adresse speichert, die nicht verschlüsselt ist.
- Wenn Sie Bramble entsperren, wird jetzt die Liste Ihrer Elemente angezeigt, nicht der letzte Bildschirm oder die letzte Suche von vor dem Sperren.
- Wenn ein anderes Bramble-Fenster noch speichert, weist ein Speichervorgang jetzt darauf hin und behält Ihre Eingaben bei.
- Ein Sicherheitsschlüssel, den Sie auf einem Gerät hinzufügen, entsperrt jetzt Ihren Tresor auf allen Ihren synchronisierten Geräten. Für Schlüssel, die Sie zuvor hinzugefügt haben, wählen Sie „Erneut hinzufügen“ in Einstellungen → Sicherheit.
- Schlüssel, die Bramble entsperren (Touch ID, Windows Hello oder ein Sicherheitsschlüssel), sind besser geschützt. Ältere funktionieren weiterhin. Um einen zu ersetzen, wählen Sie „Erneut hinzufügen“ in Einstellungen → Sicherheit.
- Das Bramble-Symbol in einem Feld öffnet die Login-Liste jetzt auch in Pop-up-Anmeldemasken, die den Klick bisher blockiert haben.
- Das Ändern des Schlüssels eines Tresors mit „Geheimnis rotieren“ oder „Erneut koppeln“, während Bramble speichert oder synchronisiert, blendet keine Elemente mehr aus und beschädigt keine Anhänge mehr.
- Ein beschädigtes PDF, das Sie anhängen, wird jetzt unverändert beibehalten. Zuvor konnte das Bereinigen seiner Metadaten dazu führen, dass eine Seite oder ein Bild leer bleibt.
- Das Entfernen eines Geräts erreicht jetzt immer Ihre anderen Geräte.
- Das Verschieben Ihres Postfachs von Ihrem eigenen Server zu Bramble hängt nicht mehr fest.
- Verschiedene Fehlerbehebungen und UI-Verbesserungen.
