// ============================================================================
// ARCHIVO: src/hooks/useVoluntarios.js
// PROPÓSITO: "Custom Hook" exclusivo para la tabla 'voluntarios'.
// Centraliza todas las peticiones a Supabase (Select, Insert, Delete).
// Mantiene en "memoria" la lista actualizada de voluntarios para la App.
// ============================================================================

import { useState, useCallback } from 'react';
import { supabase } from '../supabase';

export function useVoluntarios() {
  // Estado local que guarda la lista de voluntarios descargada de la BD
  const [voluntarios, setVoluntarios] = useState([]);

  // --- OBTENER TODOS LOS VOLUNTARIOS ---
  // useCallback evita que React re-cree esta función en cada renderizado (optimización)
  const obtenerVoluntarios = useCallback(async () => {
    try {
      // Petición SELECT: Trae todos los registros de la tabla 'voluntarios'
      const { data, error } = await supabase.from('voluntarios').select('*').order('nombre', { ascending: true });
      if (error) {
        console.error("Error al traer datos:", error);
        return;
      }
      // Guardamos la información descargada en nuestro estado
      setVoluntarios(data);
    } catch (error) {
      console.error("Error inesperado:", error);
    }
  }, []);

  // --- AGREGAR UN VOLUNTARIO ---
  const agregarVoluntario = async (nombre, frecuencia, alternar_con_id = null) => {
    // 1. Validación básica de seguridad (que no envíen texto vacío)
    if (nombre.trim() === '') {
      alert("Ingresa un nombre");
      return false; // Retornamos false para avisar a la interfaz que hubo un error
    }

    const nuevoRegistro = { 
      nombre, 
      frecuencia,
      alternar_con_id: alternar_con_id ? parseInt(alternar_con_id) : null
    };

    try {
      // Petición INSERT: Agrega el registro y pide que le devuelvan el objeto creado (.select())
      const { data, error } = await supabase.from('voluntarios').insert([nuevoRegistro]).select();
      
      if (error) {
        console.error("Error al guardar:", error);
        alert("Hubo un error en la base de datos");
        return false;
      }
      
      // Actualizamos la lista local agregando el nuevo elemento para no tener que recargar toda la BD
      setVoluntarios((prev) => [...prev, data[0]]);
      return true; // Éxito
    } catch (error) {
      console.error("Error inesperado:", error);
      return false;
    }
  };

  // --- ELIMINAR UN VOLUNTARIO ---
  const eliminarVoluntario = async (idBorrar) => {
    try {
      // Petición DELETE: Borra el registro cuyo ID coincida con idBorrar
      const { error } = await supabase.from('voluntarios').delete().eq('id', idBorrar);
      
      if (error) {
        console.error("Error al eliminar:", error);
        alert("No se pudo eliminar de la base de datos");
        return;
      }
      
      // Filtramos la lista local para quitar visualmente al que acabamos de borrar
      setVoluntarios((prev) => prev.filter((v) => String(v.id) !== String(idBorrar)));
    } catch (error) {
      console.error("Error inesperado:", error);
    }
  };

  // --- EDITAR UN VOLUNTARIO ---
  const editarVoluntario = async (id, nombre, frecuencia, alternar_con_id = null) => {
    if (nombre.trim() === '') return false;

    const datosActualizados = { 
      nombre, 
      frecuencia,
      alternar_con_id: alternar_con_id ? parseInt(alternar_con_id) : null
    };

    try {
      const { error } = await supabase
        .from('voluntarios')
        .update(datosActualizados)
        .eq('id', id);
      
      if (error) {
        console.error("Error al actualizar:", error);
        alert("Hubo un error en la base de datos");
        return false;
      }
      
      // Actualizamos la lista local reemplazando los datos del voluntario modificado
      setVoluntarios((prev) => prev.map(v => String(v.id) === String(id) ? { ...v, ...datosActualizados } : v));
      return true;
    } catch (error) {
      console.error("Error inesperado:", error);
      return false;
    }
  };

  // Retornamos las variables y funciones para que App.jsx pueda usarlas
  return { voluntarios, obtenerVoluntarios, agregarVoluntario, eliminarVoluntario, editarVoluntario };
}