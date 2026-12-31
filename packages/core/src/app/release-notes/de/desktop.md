---
version: 0.31.0
---

Die Zeit der letzten Synchronisierung ist korrekt, wenn Sie das Postfach verwenden.

- Der Zeitpunkt der letzten Synchronisierung berücksichtigt jetzt auch das Postfach, nicht nur direkte Synchronisierungen zwischen Geräten.
- Wenn Sie das Postfach ausschalten und wieder einschalten, gehen keine in der Zwischenzeit vorgenommenen Änderungen mehr verloren.
- Ziehen Sie die Websites eines Logins in die gewünschte Reihenfolge.
- Legen Sie für jede Website eines Logins fest, wo Bramble es anbietet: überall auf der Website, nur auf einem Host oder nie. Klicken Sie auf das Zahnrad neben der Website.
- Unter Mac und Windows können Sie Screenshots für 10 Minuten über das Bramble-Symbol in der Menüleiste oder im Infobereich zulassen, wenn die Bildschirmfreigabe das Fenster ausblendet.
- Ein Login, der für accounts.example.com gespeichert ist, erscheint jetzt auch auf shop.example.com und dem Rest von example.com.
- Ein neues Element wird jetzt nach dem Speichern geöffnet, sodass Sie sofort daraus kopieren können.
- Speichern Sie die Website eines Logins, ohne https:// einzugeben.
- Bramble entfernt jetzt einen kopierten Notfallcode nach der in „Einstellungen“ festgelegten Zeit aus der Zwischenablage.
- Eine lange Website-Adresse in einem Login zeigt jetzt immer den gesamten Website-Namen.
- Die temporäre Kopie eines Anhangs, den Sie geöffnet haben, wird jetzt gelöscht, wenn sein Tresor gesperrt wird – auch wenn das Bramble-Fenster geschlossen ist.
- Wenn Sie das Connect-Fenster schließen, wird eine noch laufende Browser-Verknüpfung jetzt abgebrochen.
- Unter Linux entsperrt der Fingerabdrucksensor nach dem Wechsel zu einem anderen Tresor jetzt diesen Tresor und nicht den vorherigen.
- Unter Windows schlagen Brambles eigene Formulare nicht mehr das vor, was Sie dort früher eingegeben haben, und diese alten Vorschläge sind jetzt gelöscht.
- Die Prüfung auf Datenlecks und die AutoFill-Vorschläge auf einem Mac werden jetzt pro Tresor festgelegt.
- Wöchentliche Prüfungen auf Datenlecks sind jetzt über die Zeit verteilt.
- Wenn Sie die Synchronisierung auf einem Gerät beenden, wird jetzt Ihr Master-Passwort abgefragt.
- Bramble warnt Sie jetzt, bevor es ein Passwort für einen Backup-Server mit einer http://-Adresse speichert, die nicht verschlüsselt ist.
- Wenn das Speichern eines neuen Passkeys in Ihrem Tresor fehlschlägt, versucht Bramble es jetzt später erneut, statt ihn zu verlieren.
- Ein Sicherheitsschlüssel, den Sie auf einem Gerät hinzufügen, entsperrt jetzt Ihren Tresor auf allen Ihren synchronisierten Geräten.
- Sicherheitsschlüssel, die Bramble entsperren, sind besser geschützt. Ältere funktionieren weiterhin. Um einen zu ersetzen, wählen Sie „Erneut hinzufügen“ in Einstellungen → Sicherheit.
- Ein geplantes Backup, das nicht gesendet werden konnte, wird nicht mehr als erstellt angezeigt. Bramble nennt nun den Grund und versucht es erneut.
- Das Ändern des Schlüssels eines Tresors mit „Geheimnis rotieren“ oder „Erneut koppeln“, während Bramble speichert oder synchronisiert, blendet keine Elemente mehr aus und beschädigt keine Anhänge mehr.
- Ein beschädigtes PDF, das Sie anhängen, wird jetzt unverändert beibehalten. Zuvor konnte das Bereinigen seiner Metadaten dazu führen, dass eine Seite oder ein Bild leer bleibt.
- Ein Fehler wurde behoben, bei dem das Entfernen eines Geräts Ihre anderen Geräte nicht erreichte.
- Nach dem Entsperren fragt Bramble jetzt nach, bevor ein Server, den Sie mit ssh -A erreicht haben, Ihre SSH-Schlüssel verwendet, es sei denn, der Entsperrbildschirm hat seinen Namen bereits angezeigt.
- Das Verschieben Ihres Postfachs von Ihrem eigenen Server zu Bramble hängt nicht mehr fest.
- Mit aktiviertem „Vor jeder Verwendung fragen“ erlaubt das Entsperren von Bramble jetzt nur noch die SSH-Anfrage auf dem Bildschirm.
- Wenn eine Änderung an Ihrem Notfallcode, Touch ID, Windows Hello oder „Bramble bei der Anmeldung starten“ fehlschlägt, nennt Bramble jetzt den Grund.
- Wenn Sie ein mit LaTeX erstelltes PDF anhängen, entfernt Bramble jetzt auch die Dateinamen, Autoren und Datumsangaben der darin enthaltenen Abbildungen.
- Ein Fehler wurde behoben, bei dem ein Gerät bis zu eine Stunde lang auf Änderungen wartete, nachdem Sie Ihr Postfach auf einen anderen Server verschoben hatten.
- Wenn Sie ein Gerät entfernen, können Sie auch aufhören, einen Postfach- oder E-Mail-Alias-Server zu verwenden, den dessen Besitzer betreibt.
- Nachdem Sie ein Gerät entfernt haben, schlägt „Geheimnis rotieren“ jetzt auch ein neues Master-Passwort vor.
- Verschiedene Fehlerbehebungen und UI-Verbesserungen.
