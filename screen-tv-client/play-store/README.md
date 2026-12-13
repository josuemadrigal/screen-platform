# 2B Screen en Google Play

Todo lo que pide Play Console para publicar la app de TV. Los textos están listos para copiar.

## Archivos de esta carpeta

| Archivo | Dónde va en Play Console |
|---|---|
| `icono-512.png` | Ficha de Play Store → Ícono de la app (512×512) |
| `grafico-destacado-1024x500.jpg` | Ficha → Gráfico de funciones (obligatorio) |
| `banner-tv-1280x720.jpg` | Ficha → Android TV → Banner (obligatorio para TV) |
| `capturas/tv-*.png` | Ficha → Android TV → Capturas de pantalla (1920×1080) |
| `capturas/telefono-*.jpg` | Ficha → Teléfono → Capturas de pantalla (mínimo 2) |

## Datos de la app

- **Nombre:** 2B Screen
- **Paquete:** `com.screenmanager.tvclient` (no se puede cambiar después de la primera subida)
- **Categoría:** Aplicación · Empresa
- **Gratis**, sin anuncios, sin compras dentro de la app
- **Desarrollador:** Panelvo Technologies (cuenta de organización en Play Console)
- **Correo de contacto:** hola@panelvo.com
- **Política de privacidad:** https://panel.2bfarma.com:8443/privacidad.html

## Textos de la ficha

**Descripción breve** (máx. 80 caracteres):

> Muestra en tu TV los videos que programas desde el panel de 2B Screen.

**Descripción completa:**

> 2B Screen convierte cualquier televisor Android en una pantalla de señalización digital para tu negocio.
>
> Programa los videos desde el panel web y cada pantalla los reproduce en bucle, sin intervención. Organiza el contenido en circuitos y asígnalos a las pantallas de cada sucursal.
>
> • Vinculación con un código: escribe el código de la pantalla y empieza a reproducir.
> • Funciona sin internet: los videos se guardan en el televisor y siguen reproduciéndose si se cae la conexión.
> • Cambios al instante: lo que publicas en el panel llega a las pantallas en segundos.
> • Videos verticales u horizontales, con opción de mostrarlos completos con bandas negras.
> • Desde el panel ves si cada pantalla está conectada y qué está mostrando.
>
> Requiere una cuenta en el panel de 2B Screen, administrado por tu empresa.

## Contenido de la app (Play Console → Política → Contenido de la app)

- **Acceso a la app:** "Todas o algunas funciones están restringidas". En producción ya existe la
  pantalla `REVISION-PLAY` con el circuito "Revisión Google Play" (videos *delivery* y *seguros
  medicos*). No hace falta usuario ni contraseña. Nombre de la instrucción: "Código de pantalla";
  instrucciones: *"Escribe el código REVISION-PLAY en el campo Código de pantalla y pulsa Vincular.
  La pantalla empezará a reproducir videos de muestra. Pulsa OK en el control remoto para pantalla
  completa."* No borres esa pantalla ni ese circuito mientras la app esté publicada: Google vuelve a
  revisar con cada actualización.
- **Anuncios:** No contiene anuncios.
- **Clasificación de contenido:** cuestionario IARC, categoría "Todas las demás apps". Responde "No"
  a todo (violencia, sexo, drogas, apuestas, interacción entre usuarios, compras). Sale "Apto para todos".
- **Público objetivo:** 18 años o más. No está dirigida a niños.
- **App de noticias / salud / financiera / gobierno:** No.
- **Seguridad de los datos:**
  - ¿Recopila o comparte datos? **Sí, recopila. No comparte.**
  - Cifrado en tránsito: **Sí**. Los usuarios pueden pedir la eliminación: **No** (no hay cuentas de usuario;
    el administrador borra la pantalla desde el panel).
  - Tipos de datos:
    - *Fotos y videos → Fotos*: la vista previa de 320 px del video que se muestra. Recopilado,
      no compartido, obligatorio, finalidad **Funcionalidad de la app**.
    - *Información y rendimiento de la app → Diagnósticos*: estado del reproductor y errores.
      Recopilado, obligatorio, finalidad **Funcionalidad de la app**.
    - *Identificadores del dispositivo u otros*: el código de pantalla. Recopilado, obligatorio,
      finalidad **Funcionalidad de la app**.
  - No marca: ubicación, información personal, mensajes, contactos, actividad en la app, información financiera.
- **Permisos:** la app solo usa permisos normales (internet, estado de red, mantener la pantalla
  encendida y los que agregan las librerías de Android). No hay que llenar declaraciones de permisos sensibles ni de
  servicios en primer plano.

## Publicar

1. **Cuenta de desarrollador** de Panelvo Technologies en https://play.google.com/console.
   Al ser cuenta de organización no aplica la prueba cerrada de 14 días con 12 personas que se
   exige a las cuentas personales nuevas: se puede pasar de prueba interna a producción directo.
   Google sí verifica la organización (D-U-N-S, sitio web y teléfono) antes de dejar publicar.
2. **Crear la clave de subida** (una sola vez, en tu Mac):

   ```bash
   cd screen-tv-client && npm run play:keystore
   ```

   Crea `~/.android/2bscreen-upload.jks` y `screen-tv-client/keystore.properties`. Guarda una copia
   del `.jks` y su contraseña en un lugar seguro. Si se pierde, Google puede cambiarla, pero tarda días.
3. **Generar el paquete:**

   ```bash
   cd screen-tv-client && npm run aab
   ```

   Sale `android/app/build/outputs/bundle/play/app-play.aab`.
4. En Play Console: **Crear app** → nombre "2B Screen", idioma español, app, gratis.
5. **Configuración → Factores de forma → Android TV:** agrégalo y acepta los requisitos de TV.
   Google revisa la versión de TV aparte (control remoto, banner, sin pantalla táctil).
6. **Prueba → Prueba interna → Crear versión:** acepta la *Firma de apps de Play*, sube el `.aab`,
   y en *Explorador de app bundles → Descargas* sube también el archivo de desofuscación
   `android/app/build/outputs/mapping/play/mapping.txt`.
7. Llena la ficha y el contenido de la app con lo de arriba, y envía a revisión. Cuando esté bien
   en prueba interna, promueve la versión a **Producción**.

## Cosas a tener en cuenta

- **La versión de Play y la del APK manual no se actualizan entre sí.** Tienen el mismo paquete pero
  distinta firma. Un televisor que ya tiene el APK instalado a mano debe desinstalarlo antes de
  instalar desde Play (luego hay que volver a escribir el código de la pantalla).
- **Las actualizaciones en vivo siguen funcionando** en la versión de Play: la interfaz se
  actualiza desde el servidor como hasta ahora. Solo hace falta subir un `.aab` nuevo cuando cambia
  la parte nativa (plugins, permisos, versión de Android).
- Cada `.aab` nuevo debe tener un `versionCode` mayor; `npm run aab` lo sube solo.
- Hoy la app también se puede instalar en teléfonos y tabletas. Para que en Play aparezca solo en
  televisores, en `android-config` cambia `android.software.leanback` a `required="true"`.
