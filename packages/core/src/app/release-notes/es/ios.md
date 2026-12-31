---
version: 1.39.0
---

La hora de la última sincronización es correcta cuando usa el buzón.

- La hora de la última sincronización ahora tiene en cuenta el buzón, no solo las sincronizaciones directas entre dispositivos.
- Desactivar el buzón y volver a activarlo ya no omite los cambios realizados en ese intervalo.
- Arrastre los sitios web de un inicio de sesión al orden que desee.
- Elija dónde ofrece Bramble un inicio de sesión, para cada uno de sus sitios web: en cualquier parte del sitio, en un solo host o nunca. Toque el engranaje junto al sitio web.
- Un inicio de sesión guardado para accounts.example.com ahora también aparece en shop.example.com y en el resto de example.com.
- Un elemento nuevo ahora se abre después de guardarlo, para que pueda copiar sus datos de inmediato.
- Después de bloquear Bramble, el autorrelleno siempre le pedirá que lo desbloquee de nuevo.
- Guarde el sitio web de un inicio de sesión sin escribir https://.
- Bramble ahora borra del portapapeles el código de emergencia copiado después del tiempo definido en «Configuración».
- Una dirección web larga en un inicio de sesión ahora muestra siempre el nombre completo del sitio.
- Importar desde otra aplicación mientras «Importar» está abierto ahora pregunta qué caja fuerte usar.
- Las sugerencias del teclado y las comprobaciones de filtraciones ahora se configuran para cada caja fuerte.
- Las comprobaciones semanales de filtraciones ahora se distribuyen a lo largo del tiempo.
- Detener la sincronización en un dispositivo ahora le pide su contraseña maestra.
- Ahora Bramble le avisa antes de guardar una contraseña para un servidor de respaldo en una dirección http://, que no está cifrada.
- Si guardar una nueva clave de acceso en su caja fuerte falla, Bramble ahora lo intenta de nuevo más tarde en lugar de perderla.
- Una llave de seguridad que añada en un dispositivo ahora desbloquea su caja fuerte en todos sus dispositivos sincronizados.
- Las llaves de seguridad que desbloquean Bramble están mejor protegidas. Las anteriores siguen funcionando. Para sustituir una, elija Añadir de nuevo en Configuración → Seguridad.
- Añadir un dispositivo es más sencillo: elija Teléfono u Ordenador y siga tres pasos.
- Añadir una caja fuerte ahora pregunta primero si desea crear una caja fuerte, unirse a un dispositivo o restaurar o importar.
- Cambiar la clave de una caja fuerte con «Rotar secreto» o «Volver a emparejar» mientras Bramble está guardando o sincronizando ya no oculta elementos ni daña los archivos adjuntos.
- Ahora, un PDF dañado que adjunte se conserva tal cual. Antes, limpiar sus metadatos podía dejar en blanco una página o una imagen.
- Se corrigió un caso en el que, al eliminar un dispositivo, el cambio no llegaba a sus otros dispositivos.
- El buzón ya no se queda atascado al pasarlo de su propio servidor al de Bramble.
- Cuando adjunta un PDF creado con LaTeX, Bramble ahora también elimina los nombres de archivo, los autores y las fechas de sus figuras.
- Se corrigió un caso en el que un dispositivo tardaba hasta una hora en recibir los cambios después de mover su buzón a otro servidor.
- Con «Hasta que se cierre la app», el autorrelleno ahora se bloquea con la app. Reiniciar el teléfono también lo bloquea, sea cual sea el tiempo de espera.
- Al eliminar un dispositivo, también puede dejar de usar un servidor de buzón o de alias de correo electrónico que gestione su dueño.
- Cuando elimine un dispositivo que haya usado otra persona, Bramble ahora le ayuda a cambiar la llave de la caja fuerte y la contraseña maestra.
- Las copias de seguridad ya no se detienen después de cambiar la llave de una caja fuerte con «Rotar secreto» o «Volver a emparejar». Si la suya sí se detuvo, «Configuración» → «Copias de seguridad» ahora vuelve a pedir las credenciales de la copia de seguridad.
- Asigne a un elemento un icono que otro elemento de su caja fuerte ya tiene.
- Las nuevas copias de seguridad de Fastmail ya no fallan con un error 409. Si la suya sí falla, cambie su URL del servidor a https://myfiles.fastmail.com.
- Varias correcciones y mejoras de la interfaz.
