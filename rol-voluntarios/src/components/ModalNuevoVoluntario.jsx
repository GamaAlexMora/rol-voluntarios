// ============================================================================
// ARCHIVO: src/components/ModalNuevoVoluntario.jsx
// PROPÓSITO: El formulario (pantalla negra encima) para escribir el 
// nombre y la frecuencia. Ahora incluye la opción de intercalar turnos.
// ============================================================================

import { useState } from 'react';

// 1. Agregamos 'voluntarios' a los parámetros para poder listar las opciones
export default function ModalNuevoVoluntario({ cerrarModal, guardarVoluntario, voluntarios = [] }) {
  const [nuevoNombre, setNuevoNombre] = useState('');
  const [nuevaFrecuencia, setNuevaFrecuencia] = useState(1);
  // 2. Nuevo estado para capturar el ID del voluntario con quien se intercalará
  const [alternarConId, setAlternarConId] = useState('');

  const manejarGuardar = async () => {
    // 3. Enviamos el nuevo dato 'alternarConId' a la función de la base de datos
    const exito = await guardarVoluntario(nuevoNombre, nuevaFrecuencia, alternarConId);
    
    if (exito) {
      cerrarModal();
    }
  };

  return (
    <div className="modal-fondo">
      <div className="modal-contenido">
        <h2>Agregar Nuevo Voluntario</h2>
        
        {/* Input de Texto */}
        <div className="campo-formulario">
          <label>Nombre:</label>
          <input 
            type="text" 
            placeholder="Ej. Marcos Chavarria"
            value={nuevoNombre}
            onChange={(evento) => setNuevoNombre(evento.target.value)}
          />
        </div>

        {/* Input de Selección (Frecuencia) */}
        <div className="campo-formulario">
          <label>Frecuencia:</label>
          <select 
            value={nuevaFrecuencia} 
            onChange={(evento) => setNuevaFrecuencia(Number(evento.target.value))}
          >
            <option value={1}>Cada semana</option>
            <option value={2}>Cada dos semanas</option>
            <option value={3}>Cada tres semanas</option>
            <option value={4}>Mensual</option>
          </select>
        </div>

        {/* 4. Nuevo Input de Selección (Intercalar Compañero) */}
        <div className="campo-formulario">
          <label>Intercalar turnos con (Opcional):</label>
          <select 
            value={alternarConId} 
            onChange={(evento) => setAlternarConId(evento.target.value)}
          >
            <option value="">Nadie (Rotación normal)</option>
            {voluntarios.map(v => (
              <option key={v.id} value={v.id}>{v.nombre}</option>
            ))}
          </select>
        </div>

        {/* Botones */}
        <div className="acciones-modal">
          <button className="btn-cancelar" onClick={cerrarModal}>Cancelar</button>
          <button className="btn-guardar" onClick={manejarGuardar}>Guardar</button>
        </div>
      </div>
    </div>
  );
}