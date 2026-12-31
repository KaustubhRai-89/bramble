---
version: 0.31.0
---

La hora de la última sincronización es correcta cuando usa el buzón.

- La hora de la última sincronización ahora tiene en cuenta el buzón, no solo las sincronizaciones directas entre dispositivos.
- Desactivar el buzón y volver a activarlo ya no omite los cambios realizados en ese intervalo.
- Arrastre los sitios web de un inicio de sesión al orden que desee.
- Elija dónde ofrece Bramble un inicio de sesión, para cada uno de sus sitios web: en cualquier parte del sitio, en un solo host o nunca. Haga clic en el engranaje junto al sitio web.
- En Mac y Windows, permita las capturas de pantalla durante 10 minutos desde el icono de Bramble en la barra de menús o la bandeja, para cuando compartir la pantalla oculte la ventana.
- Un inicio de sesión guardado para accounts.example.com ahora también aparece en shop.example.com y en el resto de example.com.
- Un elemento nuevo ahora se abre después de guardarlo, para que pueda copiar sus datos de inmediato.
- Guarde el sitio web de un inicio de sesión sin escribir https://.
- Bramble ahora borra del portapapeles el código de emergencia copiado después del tiempo definido en «Configuración».
- Una dirección web larga en un inicio de sesión ahora muestra siempre el nombre completo del sitio.
- La copia temporal de un archivo adjunto que abrió ahora se elimina cuando su caja fuerte se bloquea, incluso con la ventana de Bramble cerrada.
- Cerrar la ventana de Connect ahora cancela una vinculación con el navegador que aún esté en curso.
- En Linux, después de cambiar a otra caja fuerte, el lector de huellas ahora desbloquea esa caja fuerte, no la anterior.
- En Windows, los propios formularios de Bramble ya no sugieren lo que antes escribía en ellos, y esas antiguas sugerencias ahora se han eliminado.
- Las comprobaciones de filtraciones y, en un Mac, las sugerencias de AutoFill ahora se configuran para cada caja fuerte.
- Las comprobaciones semanales de filtraciones ahora se distribuyen a lo largo del tiempo.
- Detener la sincronización en un dispositivo ahora le pide su contraseña maestra.
- Ahora Bramble le avisa antes de guardar una contraseña para un servidor de respaldo en una dirección http://, que no está cifrada.
- Si guardar una nueva clave de acceso en su caja fuerte falla, Bramble ahora lo intenta de nuevo más tarde en lugar de perderla.
- Una llave de seguridad que añada en un dispositivo ahora desbloquea su caja fuerte en todos sus dispositivos sincronizados.
- Las llaves de seguridad que desbloquean Bramble están mejor protegidas. Las anteriores siguen funcionando. Para sustituir una, elija Añadir de nuevo en Configuración → Seguridad.
- Una copia de seguridad programada que no se pudo enviar ya no se muestra como realizada. Bramble ahora indica el motivo y lo vuelve a intentar.
- Cambiar la clave de una caja fuerte con «Rotar secreto» o «Volver a emparejar» mientras Bramble está guardando o sincronizando ya no oculta elementos ni daña los archivos adjuntos.
- Ahora, un PDF dañado que adjunte se conserva tal cual. Antes, limpiar sus metadatos podía dejar en blanco una página o una imagen.
- Se corrigió un caso en el que, al eliminar un dispositivo, el cambio no llegaba a sus otros dispositivos.
- Después de desbloquear, Bramble ahora pide confirmación antes de que un servidor al que accedió con ssh -A use sus claves SSH, salvo que la pantalla de desbloqueo ya haya mostrado su nombre.
- El buzón ya no se queda atascado al pasarlo de su propio servidor al de Bramble.
- Con «Preguntar antes de cada uso» activado, desbloquear Bramble ahora solo permite la solicitud SSH que aparece en pantalla.
- Si un cambio en su código de emergencia, Touch ID, Windows Hello o «Iniciar Bramble al iniciar sesión» falla, Bramble ahora indica el motivo.
- Cuando adjunta un PDF creado con LaTeX, Bramble ahora también elimina los nombres de archivo, los autores y las fechas de sus figuras.
- Se corrigió un caso en el que un dispositivo tardaba hasta una hora en recibir los cambios después de mover su buzón a otro servidor.
- Al eliminar un dispositivo, también puede dejar de usar un servidor de buzón o de alias de correo electrónico que gestione su dueño.
- Después de eliminar un dispositivo, «Rotar secreto» ahora también sugiere elegir una nueva contraseña maestra.
- Varias correcciones y mejoras de la interfaz.
