// ============================================================================
// ARCHIVO: src/hooks/useRoles.js
// PROPÓSITO: "Custom Hook" exclusivo para la tabla 'roles_semanales'.
// Maneja la generación matemática de turnos y las actualizaciones manuales.
// ============================================================================

import { useState, useCallback } from 'react';
import { supabase } from '../supabase';
import { obtenerMiercolesDelMes } from '../utils/fechas';

// Este Hook necesita la lista de voluntarios para poder calcular los turnos
export function useRoles(voluntarios) {
  // Estado local que guarda el calendario descargado
  const [rolesSemanales, setRolesSemanales] = useState([]);

  // --- DESCARGAR EL CALENDARIO GUARDADO ---
  const obtenerRolesSemanales = useCallback(async () => {
    try {
      // Trae los roles ordenados por fecha ascendente
      const { data, error } = await supabase
        .from('roles_semanales')
        .select('*')
        .order('fecha_miercoles', { ascending: true });

      if (error) {
        console.error("Error al traer roles:", error);
        return;
      }
      setRolesSemanales(data);
    } catch (error) {
      console.error("Error inesperado:", error);
    }
  }, []);

  // --- GENERAR UN NUEVO ROL MENSUAL ---
  const generarYGuardarRol = async (mesSeleccionado, anioSeleccionado) => {
    // 1. Verificación: No podemos calcular turnos si no hay nadie registrado
    if (voluntarios.length === 0) {
      alert("Agrega voluntarios primero.");
      return false;
    }

    // Calculamos qué días caen miércoles en este mes
    const fechasDelMes = obtenerMiercolesDelMes(mesSeleccionado, anioSeleccionado);
    const nuevosRoles = [];

    // 2. Lógica matemática de turnos
    for (let i = 0; i < fechasDelMes.length; i++) {
      const fechaActual = fechasDelMes[i];
      const dateObj = new Date(fechaActual);
      const inicioAnio = new Date(dateObj.getFullYear(), 0, 1);
      
      // Calculamos qué número de semana del año es (para respetar el ciclo de los que van cada 2, 3 o 4 semanas)
      const diasTranscurridos = Math.floor((dateObj - inicioAnio) / (24 * 60 * 60 * 1000));
      const numeroSemanaAnio = Math.ceil((diasTranscurridos + inicioAnio.getDay() + 1) / 7);

      // Filtramos quién "toca" esta semana usando la operación Módulo (%)
      const asignados = voluntarios.filter((v) => (numeroSemanaAnio - 1) % v.frecuencia === 0);
      
      // Simplificamos los datos para no guardar info basura en la BD
      const voluntariosSimplificados = asignados.map(v => ({ id: v.id, nombre: v.nombre }));

      // Preparamos el "paquete" de datos de este miércoles
      nuevosRoles.push({
        fecha_miercoles: fechaActual,
        voluntarios_asignados: voluntariosSimplificados
      });
    }

    try {
      // 3. Borrar historial viejo del mes actual para no duplicar datos
      const primerDiaStr = new Date(anioSeleccionado, mesSeleccionado, 1).toISOString().split('T')[0];
      const ultimoDiaStr = new Date(anioSeleccionado, mesSeleccionado + 1, 0).toISOString().split('T')[0];
      
      await supabase
        .from('roles_semanales')
        .delete()
        .gte('fecha_miercoles', primerDiaStr)
        .lte('fecha_miercoles', ultimoDiaStr);
      
      // 4. Insertar los nuevos datos calculados
      const { error } = await supabase.from('roles_semanales').insert(nuevosRoles);
      if (error) throw error;
      
      alert(`Rol generado para el mes seleccionado.`);
      obtenerRolesSemanales(); // Recargamos para mostrar lo nuevo
      return true;

    } catch (error) {
      console.error("Error al guardar roles:", error);
      alert("Hubo un problema al guardar los roles.");
      return false;
    }
  };

  // --- ACTUALIZAR UN MIÉRCOLES MANUALMENTE ---
  const guardarEdicionRol = async (rolEnEdicion) => {
    try {
      // Actualiza SOLO la lista de asignados del día que estamos editando
      const { error } = await supabase
        .from('roles_semanales')
        .update({ voluntarios_asignados: rolEnEdicion.voluntarios_asignados })
        .eq('fecha_miercoles', rolEnEdicion.fecha_miercoles);

      if (error) {
        console.error("Error al actualizar:", error);
        alert("Hubo un error al guardar los cambios.");
        return false;
      }

      obtenerRolesSemanales(); // Recargamos para actualizar vista
      alert("Día actualizado correctamente.");
      return true;
    } catch (error) {
      console.error("Error inesperado:", error);
      return false;
    }
  };

  return { rolesSemanales, obtenerRolesSemanales, generarYGuardarRol, guardarEdicionRol };
}