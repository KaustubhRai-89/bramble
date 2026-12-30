---
version: 1.53.0
---

Mover entradas entre cajas fuertes es más fiable.

- Mover o copiar entradas a otra caja fuerte ahora se realiza en su propia ventana, por lo que no se pierde al cerrar la ventana emergente.
- La hora de la última sincronización ahora tiene en cuenta el buzón, no solo las sincronizaciones directas entre dispositivos.
- Desactivar el buzón y volver a activarlo ya no omite los cambios realizados en ese intervalo.
- Volver a pulsar Ctrl+Shift+L (Cmd+Shift+L en un Mac) rellena el siguiente inicio de sesión guardado para el sitio.
- Arrastre los sitios web de un inicio de sesión al orden que desee.
- Elija dónde ofrece Bramble un inicio de sesión, para cada uno de sus sitios web: en cualquier parte del sitio, en un solo host, en una dirección exacta o nunca. Haga clic en el engranaje junto al sitio web.
- Un elemento nuevo ahora se abre después de guardarlo, para que pueda copiar sus datos de inmediato.
- La lista de inicios de sesión, el icono en los campos y la tarjeta de guardado ahora se muestran por encima de los cuadros emergentes de inicio de sesión que antes los ocultaban, como en amctheatres.com.
- Guarde el sitio web de un inicio de sesión sin escribir https://.
- Bramble ahora borra del portapapeles la contraseña o el código de emergencia copiado después del tiempo definido en «Configuración».
- Si un servidor de copias de seguridad no responde, las copias posteriores se siguen realizando.
- Al abrir un sitio web desde Bramble, su inicio de sesión ahora se autorrellena solo en ese sitio, no en sus otros subdominios.
- Una dirección web larga en un inicio de sesión ahora muestra siempre el nombre completo del sitio.
- Para desactivar la contraseña maestra, ahora debe introducirla primero.
- Nada en una página puede volver a cubrir la lista de inicios de sesión, y Bramble rellena un inicio de sesión solo cuando la lista está visible.
- Bramble ya no rellena identidades ni campos personalizados en casillas ocultas o fuera de la página.
- En un campo de Código 2FA, la lista ahora muestra todos los inicios de sesión del sitio y dice cuáles no tienen Código 2FA.
- Vincular la aplicación de escritorio ya no sustituye una caja fuerte del navegador que tenga copias de seguridad en la nube o un buzón configurado.
- Con el bloqueo automático configurado en «Inmediato», Bramble ahora siempre se bloquea cuando lo cierra.
- Una solicitud de passkey que permaneció abierta durante un tiempo ya no falla.
- Las comprobaciones de filtraciones y «Confirmar passkeys una vez por desbloqueo» ahora se configuran para cada caja fuerte.
- Las comprobaciones semanales de filtraciones ahora se distribuyen a lo largo del tiempo.
- Detener la sincronización en un dispositivo ahora le pide su contraseña maestra.
- Ahora Bramble le avisa antes de guardar una contraseña para un servidor de respaldo en una dirección http://, que no está cifrada.
- Cuando desbloquea Bramble, ahora muestra la lista de sus elementos, no la última pantalla o búsqueda de antes de que se bloqueara.
- Si otra ventana de Bramble sigue guardando, ahora el guardado lo indica y conserva lo que haya escrito.
- Una llave de seguridad que añada en un dispositivo ahora desbloquea su caja fuerte en todos sus dispositivos sincronizados. Para las llaves que haya añadido antes, elija Añadir de nuevo en Configuración → Seguridad.
- Las llaves que desbloquean Bramble (Touch ID, Windows Hello o una llave de seguridad) están mejor protegidas. Las anteriores siguen funcionando. Para sustituir una, elija Añadir de nuevo en Configuración → Seguridad.
- El icono de Bramble en un campo ahora abre la lista de inicios de sesión en los cuadros emergentes de inicio de sesión que antes bloqueaban el clic.
- Cambiar la clave de una caja fuerte con «Rotar secreto» o «Volver a emparejar» mientras Bramble está guardando o sincronizando ya no oculta elementos ni daña los archivos adjuntos.
- Ahora, un PDF dañado que adjunte se conserva tal cual. Antes, limpiar sus metadatos podía dejar en blanco una página o una imagen.
- Al eliminar un dispositivo, el cambio ahora siempre llega a sus otros dispositivos.
- El buzón ya no se queda atascado al pasarlo de su propio servidor al de Bramble.
- Varias correcciones y mejoras de la interfaz.
