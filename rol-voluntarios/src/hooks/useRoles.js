// ============================================================================
// ARCHIVO: src/hooks/useRoles.js
// PROPÓSITO: "Custom Hook" exclusivo para la tabla 'roles_semanales'.
// Maneja la generación matemática de turnos, el balanceo inteligente de cargas,
// la rotación de pares vinculados y las actualizaciones manuales del calendario.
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

  // --- GENERAR UN NUEVO ROL MENSUAL BALANCEADO ---
  const generarYGuardarRol = async (mesSeleccionado, anioSeleccionado) => {
    // 1. Verificación: No podemos calcular turnos si no hay nadie registrado
    if (voluntarios.length === 0) {
      alert("Agrega voluntarios primero.");
      return false;
    }

    // Calculamos qué días caen miércoles en este mes
    const fechasDelMes = obtenerMiercolesDelMes(mesSeleccionado, anioSeleccionado);
    const nuevosRoles = [];
    
    // 2. Diccionario temporal para organizar los voluntarios por fecha antes de guardar
    const rolesPorFecha = {};
    fechasDelMes.forEach(fecha => rolesPorFecha[fecha] = []);

    // 3. Separar voluntarios vinculados (intercalados) de los normales (balanceables)
    // Extraemos los que tienen configurado un compañero para rotar
    const vinculados = voluntarios.filter(v => v.alternar_con_id);
    const idsCompaneros = vinculados.map(v => v.alternar_con_id);
    // El resto son voluntarios normales que requieren el algoritmo de balanceo
    const normales = voluntarios.filter(v => !v.alternar_con_id && !idsCompaneros.includes(v.id));

    // 4. Procesar Pares Vinculados (Rotación uno a uno por semana del mes)
    vinculados.forEach(volA => {
      const volB = voluntarios.find(v => String(v.id) === String(volA.alternar_con_id));
      if (volB) {
        fechasDelMes.forEach((fecha, indexMes) => {
          const simplificadoA = { id: volA.id, nombre: volA.nombre };
          const simplificadoB = { id: volB.id, nombre: volB.nombre };
          
          // El Voluntario A se asigna en semanas pares del mes (0, 2, 4) y el B en impares (1, 3)
          if (indexMes % 2 === 0) {
            rolesPorFecha[fecha].push(simplificadoA);
          } else {
            rolesPorFecha[fecha].push(simplificadoB);
          }
        });
      }
    });

    // 5. Procesar Resto con Balanceo (Basado en la semana del año)
    const asignarConBalanceo = (frecuenciaTarget) => {
      // Agrupamos a los voluntarios que comparten la misma frecuencia (ej. todos los quincenales)
      const grupo = normales.filter(v => v.frecuencia === frecuenciaTarget);
      
      grupo.forEach((voluntario, indexGrupo) => {
        // El "offset" distribuye matemáticamente la carga dentro del grupo
        // Si hay 4 quincenales, sus offsets serán: 0, 1, 0, 1 (repartiéndolos en semanas distintas)
        const offset = indexGrupo % frecuenciaTarget; 
        const simplificado = { id: voluntario.id, nombre: voluntario.nombre };

        fechasDelMes.forEach((fecha) => {
          const dateObj = new Date(fecha);
          const inicioAnio = new Date(dateObj.getFullYear(), 0, 1);
          
          // Calculamos el número de semana del año para no romper la rotación al cambiar de mes
          const diasTranscurridos = Math.floor((dateObj - inicioAnio) / (24 * 60 * 60 * 1000));
          const numeroSemanaAnio = Math.ceil((diasTranscurridos + inicioAnio.getDay() + 1) / 7);

          // Si el ciclo anual de la semana coincide con el offset asignado, al voluntario le toca turno
          if ((numeroSemanaAnio % frecuenciaTarget) === offset) {
            rolesPorFecha[fecha].push(simplificado);
          }
        });
      });
    };

    // Ejecutamos el balanceo de cargas para cada tipo de frecuencia
    asignarConBalanceo(1); // Semanales
    asignarConBalanceo(2); // Quincenales
    asignarConBalanceo(3); // Cada 3 semanas
    asignarConBalanceo(4); // Mensuales

    // 6. Empaquetar datos limpios para coincidir con la estructura JSON de la base de datos
    fechasDelMes.forEach(fecha => {
      nuevosRoles.push({
        fecha_miercoles: fecha,
        voluntarios_asignados: rolesPorFecha[fecha]
      });
    });

    try {
      // 7. Borrar historial viejo del mes actual para evitar duplicación de datos
      const primerDiaStr = new Date(anioSeleccionado, mesSeleccionado, 1).toISOString().split('T')[0];
      const ultimoDiaStr = new Date(anioSeleccionado, mesSeleccionado + 1, 0).toISOString().split('T')[0];
      
      await supabase
        .from('roles_semanales')
        .delete()
        .gte('fecha_miercoles', primerDiaStr)
        .lte('fecha_miercoles', ultimoDiaStr);
      
      // 8. Insertar los nuevos datos calculados en bloque
      const { error } = await supabase.from('roles_semanales').insert(nuevosRoles);
      if (error) throw error;
      
      alert(`Rol generado para el mes seleccionado.`);
      obtenerRolesSemanales(); // Recargamos para mostrar lo nuevo en la interfaz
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
      // Actualiza SOLO la lista de asignados del día que estamos editando en el modal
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