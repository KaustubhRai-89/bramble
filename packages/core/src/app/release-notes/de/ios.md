---
version: 1.39.0
---

Die Zeit der letzten Synchronisierung ist korrekt, wenn Sie das Postfach verwenden.

- Der Zeitpunkt der letzten Synchronisierung berücksichtigt jetzt auch das Postfach, nicht nur direkte Synchronisierungen zwischen Geräten.
- Wenn Sie das Postfach ausschalten und wieder einschalten, gehen keine in der Zwischenzeit vorgenommenen Änderungen mehr verloren.
- Ziehen Sie die Websites eines Logins in die gewünschte Reihenfolge.
- Legen Sie für jede Website eines Logins fest, wo Bramble es anbietet: überall auf der Website, nur auf einem Host oder nie. Tippen Sie auf das Zahnrad neben der Website.
- Ein Login, der für accounts.example.com gespeichert ist, erscheint jetzt auch auf shop.example.com und dem Rest von example.com.
- Ein neues Element wird jetzt nach dem Speichern geöffnet, sodass Sie sofort daraus kopieren können.
- Nachdem Sie Bramble gesperrt haben, fordert Autofill Sie immer zur erneuten Entsperrung auf.
- Speichern Sie die Website eines Logins, ohne https:// einzugeben.
- Bramble entfernt jetzt einen kopierten Notfallcode nach der in „Einstellungen“ festgelegten Zeit aus der Zwischenablage.
- Eine lange Website-Adresse in einem Login zeigt jetzt immer den gesamten Website-Namen.
- Beim Import aus einer anderen App, solange „Importieren“ geöffnet ist, wird jetzt gefragt, welcher Tresor verwendet werden soll.
- Tastaturenvorschläge und die Prüfung auf Datenlecks werden jetzt pro Tresor festgelegt.
- Wöchentliche Prüfungen auf Datenlecks sind jetzt über die Zeit verteilt.
- Wenn Sie die Synchronisierung auf einem Gerät beenden, wird jetzt Ihr Master-Passwort abgefragt.
- Bramble warnt Sie jetzt, bevor es ein Passwort für einen Backup-Server mit einer http://-Adresse speichert, die nicht verschlüsselt ist.
- Wenn das Speichern eines neuen Passkeys in Ihrem Tresor fehlschlägt, versucht Bramble es jetzt später erneut, statt ihn zu verlieren.
- Ein Sicherheitsschlüssel, den Sie auf einem Gerät hinzufügen, entsperrt jetzt Ihren Tresor auf allen Ihren synchronisierten Geräten.
- Sicherheitsschlüssel, die Bramble entsperren, sind besser geschützt. Ältere funktionieren weiterhin. Um einen zu ersetzen, wählen Sie „Erneut hinzufügen“ in Einstellungen → Sicherheit.
- Das Hinzufügen eines Geräts ist einfacher: Wählen Sie Telefon oder Computer und folgen Sie dann drei Schritten.
- „Tresor hinzufügen“ fragt jetzt zuerst ab, ob Sie einen Tresor erstellen, einem Gerät beitreten oder etwas wiederherstellen oder importieren möchten.
- Das Ändern des Schlüssels eines Tresors mit „Geheimnis rotieren“ oder „Erneut koppeln“, während Bramble speichert oder synchronisiert, blendet keine Elemente mehr aus und beschädigt keine Anhänge mehr.
- Ein beschädigtes PDF, das Sie anhängen, wird jetzt unverändert beibehalten. Zuvor konnte das Bereinigen seiner Metadaten dazu führen, dass eine Seite oder ein Bild leer bleibt.
- Ein Fehler wurde behoben, bei dem das Entfernen eines Geräts Ihre anderen Geräte nicht erreichte.
- Das Verschieben Ihres Postfachs von Ihrem eigenen Server zu Bramble hängt nicht mehr fest.
- Wenn Sie ein mit LaTeX erstelltes PDF anhängen, entfernt Bramble jetzt auch die Dateinamen, Autoren und Datumsangaben der darin enthaltenen Abbildungen.
- Ein Fehler wurde behoben, bei dem ein Gerät bis zu eine Stunde lang auf Änderungen wartete, nachdem Sie Ihr Postfach auf einen anderen Server verschoben hatten.
- Mit „Bis die App geschlossen wird“ sperrt Autofill jetzt zusammen mit der App. Auch ein Neustart des Telefons sperrt es, unabhängig vom Timeout.
- Wenn Sie ein Gerät entfernen, können Sie auch aufhören, einen Postfach- oder E-Mail-Alias-Server zu verwenden, den dessen Besitzer betreibt.
- Wenn Sie ein Gerät entfernen, das eine andere Person verwendet hat, hilft Bramble Ihnen jetzt dabei, den Schlüssel des Tresors und das Master-Passwort zu ändern.
- Sicherungskopien stoppen nicht mehr, nachdem Sie den Schlüssel eines Tresors mit „Geheimnis rotieren“ oder „Erneut koppeln“ geändert haben. Falls Ihre gestoppt wurden, fragt „Einstellungen“ → „Sicherungskopien“ nun erneut nach den Zugangsdaten der Sicherungskopie.
- Weisen Sie einem Element ein Symbol zu, das ein anderes Element in Ihrem Tresor bereits hat.
- Neue Fastmail-Backups schlagen nicht mehr mit einem 409-Fehler fehl. Tritt bei Ihrem dieser Fehler auf, ändern Sie die Server-URL auf https://myfiles.fastmail.com.
- Verschiedene Fehlerbehebungen und UI-Verbesserungen.
