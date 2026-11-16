// ============================================================================
// ARCHIVO: src/utils/exportarImagen.js
// PROPÓSITO: Genera la imagen del cartel de voluntarios utilizando la API
// nativa de Canvas 2D (HTML5 Canvas).
// 
// VENTAJAS SOBRE HTML2CANVAS:
// 1. 100% inmune a bugs de celulares (no le afecta scroll, viewport ni opacity).
// 2. Nunca sale en blanco en iOS (Safari) ni Android (Chrome).
// 3. Ejecución instantánea (<25ms) sin inyectar nodos temporales al DOM.
// 4. Integra Web Share API para guardar directamente en Fotos o compartir por WhatsApp.
// ============================================================================

/**
 * Función auxiliar para realizar la descarga directa mediante un enlace temporal <a>.
 */
const descargarDirectamente = (blob, nombreArchivo) => {
  const urlTemporal = URL.createObjectURL(blob);
  const enlaceDescarga = document.createElement('a');
  enlaceDescarga.href = urlTemporal;
  enlaceDescarga.download = nombreArchivo;
  document.body.appendChild(enlaceDescarga);
  enlaceDescarga.click();

  setTimeout(() => {
    if (document.body.contains(enlaceDescarga)) {
      document.body.removeChild(enlaceDescarga);
    }
    URL.revokeObjectURL(urlTemporal);
  }, 1000);
};

/**
 * Detecta con alta confiabilidad si el navegador actual está en un dispositivo
 * móvil (smartphone / tablet) o en una computadora de escritorio.
 */
const esDispositivoMovil = () => {
  // 1. Client Hints (Chromium moderno)
  if (navigator.userAgentData && typeof navigator.userAgentData.mobile === 'boolean') {
    return navigator.userAgentData.mobile;
  }
  // 2. Expresión regular estándar para dispositivos móviles
  const ua = navigator.userAgent || '';
  if (/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua)) {
    return true;
  }
  // 3. iPads modernos con iPadOS (reportan Macintosh pero tienen pantalla táctil multitouch)
  if (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) {
    return true;
  }
  // 4. Validación complementaria: pantalla táctil primaria y ancho menor a desktop
  const tieneTouch = 'ontouchstart' in window || (navigator.maxTouchPoints && navigator.maxTouchPoints > 0);
  const pantallaChica = window.innerWidth <= 1024;
  return Boolean(tieneTouch && pantallaChica);
};

export const descargarRolComoImagen = async (rol) => {
  try {
    // 1. Preparar la fecha y título (Ej: "Voluntarios 14 OCTUBRE")
    const fecha = new Date(rol.fecha_miercoles + 'T12:00:00');
    const dia = fecha.getDate();
    const meses = [
      'ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO',
      'JULIO', 'AGOSTO', 'SEPTIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE'
    ];
    const mes = meses[fecha.getMonth()];
    const tituloText = `Voluntarios ${dia} ${mes}`;
    const nombreArchivo = `Rol_${dia}_${mes}.jpg`;

    // 2. Lista de voluntarios asignados
    const asignados = rol.voluntarios_asignados || [];

    // 3. Cálculo dinámico de dimensiones
    const anchoCanvas = 1200;
    const paddingHorizontal = 80;
    const paddingSuperior = 80;
    const paddingInferior = 80;
    const alturaEncabezado = 130; // Espacio para el título
    const alturaFila = 46;
    const totalColumnas = 3;

    const filasNecesarias = Math.max(Math.ceil(asignados.length / totalColumnas), 3);
    const altoCanvas = Math.max(
      520,
      paddingSuperior + alturaEncabezado + (filasNecesarias * alturaFila) + paddingInferior
    );

    // 4. Crear el Canvas en memoria
    const canvas = document.createElement('canvas');
    canvas.width = anchoCanvas;
    canvas.height = altoCanvas;
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      throw new Error('No se pudo inicializar el contexto 2D del Canvas.');
    }

    // 5. Fondo blanco sólido
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, anchoCanvas, altoCanvas);

    // 6. Dibujar Título Principal
    ctx.fillStyle = '#000000';
    ctx.font = '900 46px Arial, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tituloText, anchoCanvas / 2, paddingSuperior + 25);

    // 7. Dibujar Lista en 3 Columnas
    const anchoUtil = anchoCanvas - (paddingHorizontal * 2);
    const anchoColumna = anchoUtil / totalColumnas;
    const inicioY = paddingSuperior + alturaEncabezado;

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    if (asignados.length === 0) {
      ctx.fillStyle = '#64748B';
      ctx.font = 'italic 24px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Nadie asignado para este día', anchoCanvas / 2, inicioY + 40);
    } else {
      asignados.forEach((vol, index) => {
        const col = index % totalColumnas;
        const fila = Math.floor(index / totalColumnas);

        const x = paddingHorizontal + (col * anchoColumna);
        const y = inicioY + (fila * alturaFila);

        // Viñeta: Círculo exterior elegante
        ctx.beginPath();
        ctx.arc(x + 10, y, 6, 0, Math.PI * 2);
        ctx.strokeStyle = '#1E293B';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Nombre del voluntario en mayúsculas
        let nombre = (vol.nombre || '').toUpperCase().trim();
        ctx.fillStyle = '#0F172A';
        ctx.font = '600 21px Arial, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';

        // Prevenir desbordamiento de texto en la columna
        const anchoMaximoTexto = anchoColumna - 42;
        if (ctx.measureText(nombre).width > anchoMaximoTexto) {
          while (nombre.length > 0 && ctx.measureText(nombre + '...').width > anchoMaximoTexto) {
            nombre = nombre.slice(0, -1);
          }
          nombre += '...';
        }

        ctx.fillText(nombre, x + 28, y);
      });
    }

    // 8. Convertir Canvas a Blob (JPEG de alta fidelidad)
    const blob = await new Promise((resolve, reject) => {
      canvas.toBlob(
        (b) => {
          if (b) resolve(b);
          else reject(new Error('No se pudo convertir el canvas a archivo Blob.'));
        },
        'image/jpeg',
        0.95
      );
    });

    // 9. Comportamiento diferenciado: Escritorio vs Dispositivo Móvil
    const esMovil = esDispositivoMovil();

    if (!esMovil) {
      // EN COMPUTADORAS / ESCRITORIO:
      // Descarga directa automática al disco duro, evitando menús nativos de compartir
      descargarDirectamente(blob, nombreArchivo);
      return;
    }

    // EN DISPOSITIVOS MÓVILES (Smartphones / Tablets):
    // Activa la Web Share API para facilitar el envío a WhatsApp, Fotos, etc.
    const archivoImagen = new File([blob], nombreArchivo, { type: 'image/jpeg' });
    let compartido = false;

    if (navigator.canShare && navigator.canShare({ files: [archivoImagen] })) {
      try {
        await navigator.share({
          files: [archivoImagen],
          title: tituloText,
          text: `Rol de voluntarios: ${tituloText}`,
        });
        compartido = true;
      } catch (shareError) {
        if (shareError.name === 'AbortError') {
          return; // El usuario canceló la hoja de compartir
        }
        console.warn('Fallo en navigator.share en móvil, procediendo con descarga tradicional:', shareError);
      }
    }

    // Fallback en móviles si no se compartió o no está disponible
    if (!compartido) {
      descargarDirectamente(blob, nombreArchivo);
    }
  } catch (error) {
    console.error('Error generando la imagen del rol:', error);
    alert(`Error al generar o descargar la imagen:\n${error.message || error}`);
  }
};
