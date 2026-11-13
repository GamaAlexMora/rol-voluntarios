// ============================================================================
// ARCHIVO: src/utils/exportarImagen.js
// PROPÓSITO: Genera un diseño basado en la lista de voluntarios de un rol,
// lo convierte en imagen de alta resolución con html2canvas y lo descarga
// o comparte de forma nativa en dispositivos móviles (iOS/Android) y escritorio.
// ============================================================================

import html2canvas from 'html2canvas';

export const descargarRolComoImagen = async (rol) => {
  // 1. Preparar la fecha para el título (Ej: "14 OCTUBRE")
  const fecha = new Date(rol.fecha_miercoles + 'T12:00:00');
  const dia = fecha.getDate();
  const meses = [
    'ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO',
    'JULIO', 'AGOSTO', 'SEPTIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE'
  ];
  const mes = meses[fecha.getMonth()];
  const tituloText = `Voluntarias ${dia} ${mes}`;
  const nombreArchivo = `Rol_${dia}_${mes}.jpg`;

  // 2. Crear un contenedor para dibujar el diseño.
  // IMPORTANTE PARA MÓVILES (iOS/Safari):
  // No usamos top/left negativos extremos (-9999px) porque WebKit descarta
  // capas fuera de pantalla del árbol de renderizado y el canvas queda en blanco.
  // Usamos fixed con opacity: 0, pointer-events: none y z-index negativo.
  const contenedor = document.createElement('div');
  contenedor.style.position = 'fixed';
  contenedor.style.top = '0';
  contenedor.style.left = '0';
  contenedor.style.opacity = '0';
  contenedor.style.pointerEvents = 'none';
  contenedor.style.zIndex = '-9999';

  // Ancho optimizado (850px) para evitar superar los límites de memoria de Safari
  contenedor.style.width = '850px';
  contenedor.style.padding = '50px 60px';
  contenedor.style.backgroundColor = '#ffffff';
  contenedor.style.fontFamily = 'Arial, sans-serif';
  contenedor.style.color = '#000000';
  contenedor.style.boxSizing = 'border-box';

  document.body.appendChild(contenedor);

  // 3. Crear el Título
  const titulo = document.createElement('h1');
  titulo.innerText = tituloText;
  titulo.style.textAlign = 'center';
  titulo.style.fontSize = '38px';
  titulo.style.fontWeight = '900';
  titulo.style.marginBottom = '50px';
  titulo.style.marginTop = '0';
  contenedor.appendChild(titulo);

  // 4. Crear la Lista en 3 Columnas
  const cuadricula = document.createElement('div');
  cuadricula.style.display = 'grid';
  cuadricula.style.gridTemplateColumns = 'repeat(3, 1fr)';
  cuadricula.style.columnGap = '30px';
  cuadricula.style.rowGap = '14px';
  cuadricula.style.fontSize = '18px';

  // 5. Agregar cada voluntario a la cuadrícula
  const asignados = rol.voluntarios_asignados || [];
  asignados.forEach((vol) => {
    const item = document.createElement('div');
    item.style.display = 'flex';
    item.style.alignItems = 'center';
    item.style.gap = '10px';

    // Viñeta (Círculo vacío)
    const vineta = document.createElement('span');
    vineta.innerText = '○';
    vineta.style.fontSize = '16px';
    vineta.style.flexShrink = '0';

    // Nombre en mayúsculas
    const nombre = document.createElement('span');
    nombre.innerText = (vol.nombre || '').toUpperCase();
    nombre.style.wordBreak = 'break-word';

    item.appendChild(vineta);
    item.appendChild(nombre);
    cuadricula.appendChild(item);
  });

  contenedor.appendChild(cuadricula);

  try {
    // 6. Asegurar que las fuentes web estén listas antes de tomar la captura
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }

    // 7. Renderizar a canvas limitando la resolución para no saturar memoria en móviles
    // Usamos Math.min(window.devicePixelRatio || 1, 2)
    const escala = Math.min(window.devicePixelRatio || 1, 2);

    const canvas = await html2canvas(contenedor, {
      scale: escala,
      useCORS: true,
      allowTaint: false,
      backgroundColor: '#ffffff',
      logging: false,
    });

    // 8. Convertir el Canvas a Blob (más seguro y compatible que DataURL en móviles)
    const blob = await new Promise((resolve, reject) => {
      canvas.toBlob(
        (b) => {
          if (b) resolve(b);
          else reject(new Error('No se pudo convertir el canvas a archivo (Blob).'));
        },
        'image/jpeg',
        0.95
      );
    });

    const archivoImagen = new File([blob], nombreArchivo, { type: 'image/jpeg' });

    // 9. Descarga o Compartir nativo:
    // En móviles (iOS Safari / Android Chrome), navigator.share permite guardar directamente
    // en Fotos o compartir por WhatsApp de manera nativa.
    let compartido = false;
    if (navigator.canShare && navigator.canShare({ files: [archivoImagen] })) {
      try {
        await navigator.share({
          files: [archivoImagen],
          title: tituloText,
          text: `Rol de voluntarias: ${tituloText}`,
        });
        compartido = true;
      } catch (shareError) {
        // Si el usuario canceló la hoja de compartir, salimos sin error
        if (shareError.name === 'AbortError') {
          return;
        }
        console.warn('Fallo al compartir nativamente, usando descarga tradicional:', shareError);
      }
    }

    // Si no se compartió por Web Share API o no está soportado (ej. Escritorio),
    // realizamos descarga tradicional mediante ObjectURL
    if (!compartido) {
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
    }
  } catch (error) {
    console.error('Error generando la imagen del rol:', error);
    alert(`Error al generar o descargar la imagen:\n${error.message || error}`);
  } finally {
    // 10. Limpieza garantizada del DOM
    if (document.body.contains(contenedor)) {
      document.body.removeChild(contenedor);
    }
  }
};
