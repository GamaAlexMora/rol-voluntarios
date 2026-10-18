// ============================================================================
// ARCHIVO: src/components/ModalNuevoVoluntario.jsx
// PROPÓSITO: El formulario (pantalla negra encima) para escribir el 
// nombre y la frecuencia. Solo maneja los "inputs" del teclado.
// ============================================================================

import { useState } from 'react';

export default function ModalNuevoVoluntario({ cerrarModal, guardarVoluntario }) {
  // Estos estados locales guardan temporalmente lo que el usuario está tecleando
  const [nuevoNombre, setNuevoNombre] = useState('');
  const [nuevaFrecuencia, setNuevaFrecuencia] = useState(1);

  // Función puente entre el botón "Guardar" y la BD
  const manejarGuardar = async () => {
    // Intenta guardarlo en la BD (llama al hook)
    const exito = await guardarVoluntario(nuevoNombre, nuevaFrecuencia);
    
    // Si la BD respondió "Ok", entonces ya podemos cerrar la ventana negra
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
            placeholder="Ej. Juan Pérez"
            value={nuevoNombre}
            onChange={(evento) => setNuevoNombre(evento.target.value)}
          />
        </div>

        {/* Input de Selección (Dropdown) */}
        <div className="campo-formulario">
          <label>Frecuencia:</label>
          <select 
            value={nuevaFrecuencia} 
            // Transformamos a Número porque por defecto HTML devuelve un String ('1' en vez de 1)
            onChange={(evento) => setNuevaFrecuencia(Number(evento.target.value))}
          >
            <option value={1}>Cada semana</option>
            <option value={2}>Cada dos semanas</option>
            <option value={3}>Cada tres semanas</option>
            <option value={4}>Mensual</option>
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