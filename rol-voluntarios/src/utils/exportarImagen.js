// ============================================================================
// ARCHIVO: src/utils/exportarImagen.js
// PROPÓSITO: Genera un diseño en HTML "invisible" basado en la lista de 
// voluntarios, lo convierte en una imagen usando html2canvas y la descarga.
// ============================================================================

import html2canvas from 'html2canvas';

export const descargarRolComoImagen = async (rol) => {
  // 1. Preparar la fecha para el título (Ej: "14 OCTUBRE")
  const fecha = new Date(rol.fecha_miercoles + 'T12:00:00');
  const dia = fecha.getDate();
  const meses = ['ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO', 'JULIO', 'AGOSTO', 'SEPTIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE'];
  const mes = meses[fecha.getMonth()];
  const tituloText = `Voluntarias ${dia} ${mes}`;

  // 2. Crear un contenedor "invisible" para dibujar el diseño
  const contenedor = document.createElement('div');
  contenedor.style.width = '1200px'; // Ancho de alta resolución
  contenedor.style.padding = '80px 100px';
  contenedor.style.backgroundColor = '#ffffff';
  contenedor.style.fontFamily = 'Arial, sans-serif'; // Fuente limpia
  contenedor.style.color = '#000000';
  
  // Lo escondemos fuera de la pantalla para que el usuario no vea cómo se arma
  contenedor.style.position = 'absolute';
  contenedor.style.top = '-9999px';
  contenedor.style.left = '-9999px';
  document.body.appendChild(contenedor);

  // 3. Crear el Título
  const titulo = document.createElement('h1');
  titulo.innerText = tituloText;
  titulo.style.textAlign = 'center';
  titulo.style.fontSize = '48px';
  titulo.style.fontWeight = '900'; // Extra negrita
  titulo.style.marginBottom = '80px'; // Espacio entre el título y la lista
  contenedor.appendChild(titulo);

  // 4. Crear la Lista en 3 Columnas
  const cuadricula = document.createElement('div');
  cuadricula.style.display = 'grid';
  cuadricula.style.gridTemplateColumns = 'repeat(3, 1fr)'; // Exactamente 3 columnas iguales
  cuadricula.style.columnGap = '40px';
  cuadricula.style.rowGap = '15px';
  cuadricula.style.fontSize = '20px'; // Tamaño de texto de los nombres

  // 5. Agregar cada voluntario a la cuadrícula
  rol.voluntarios_asignados.forEach(vol => {
    const item = document.createElement('div');
    item.style.display = 'flex';
    item.style.alignItems = 'center';
    item.style.gap = '15px'; // Espacio entre el circulito y el nombre

    // La viñeta (Círculo vacío)
    const vineta = document.createElement('span');
    vineta.innerText = '○'; 
    vineta.style.fontSize = '18px';

    // El nombre en mayúsculas
    const nombre = document.createElement('span');
    nombre.innerText = vol.nombre.toUpperCase();

    item.appendChild(vineta);
    item.appendChild(nombre);
    cuadricula.appendChild(item);
  });

  contenedor.appendChild(cuadricula);

  try {
    // 6. Tomar la "foto" con html2canvas
    // scale: 2 aumenta la resolución para que no se vea borroso al mandarlo por WhatsApp
    const canvas = await html2canvas(contenedor, { scale: 2, useCORS: true });
    
    // Convertir el canvas a formato .jpg
    const imgData = canvas.toDataURL('image/jpeg', 1.0);

    // 7. Forzar la descarga en el navegador
    const enlaceDescarga = document.createElement('a');
    enlaceDescarga.href = imgData;
    enlaceDescarga.download = `Rol_${dia}_${mes}.jpg`; // Nombre del archivo (ej. Rol_14_OCTUBRE.jpg)
    enlaceDescarga.click();
    
  } catch(error) {
    console.error('Error generando la imagen:', error);
    alert("Hubo un problema al crear la imagen.");
  } finally {
    // 8. Limpiar la basura (borrar el HTML invisible que creamos)
    document.body.removeChild(contenedor);
  }
};