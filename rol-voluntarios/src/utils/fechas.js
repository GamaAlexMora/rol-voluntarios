// ============================================================================
// ARCHIVO: src/utils/fechas.js
// PROPÓSITO: Archivo de "Utilidades". Aquí guardamos funciones matemáticas o 
// de lógica pura. No interactúan con React ni con la Base de Datos, solo 
// reciben datos, los procesan y devuelven un resultado.
// ============================================================================

/**
 * Calcula y devuelve las fechas exactas de todos los miércoles de un mes específico.
 * @param {number} mes - El mes a calcular (0 = Enero, 11 = Diciembre).
 * @param {number} anio - El año a calcular (ej. 2024).
 * @returns {Array<string>} - Un arreglo con las fechas en formato 'YYYY-MM-DD'.
 */
export const obtenerMiercolesDelMes = (mes, anio) => {
  const fechasMiercoles = [];
  
  // Empezamos buscando en el día 1 del mes y año solicitados
  const fecha = new Date(anio, mes, 1);

  // Mientras sigamos dentro del mismo mes...
  while (fecha.getMonth() === mes) {
    // Si el día de la semana es 3 (Miércoles, considerando Domingo = 0)
    if (fecha.getDay() === 3) {
      // Formateamos la fecha a texto 'YYYY-MM-DD' para que Supabase la entienda
      const fechaString = fecha.toISOString().split('T')[0];
      fechasMiercoles.push(fechaString);
    }
    // Avanzamos al siguiente día
    fecha.setDate(fecha.getDate() + 1);
  }
  
  return fechasMiercoles;
};