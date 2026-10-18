// ============================================================================
// ARCHIVO: src/components/GestionVoluntarios.jsx
// PROPÓSITO: Pantalla principal que muestra la lista de voluntarios.
// ESTILOS: Se eliminaron los rojos y verdes chillones. Ahora usa botones 
// elegantes y tarjetas blancas sutiles para la lista.
// ============================================================================

import { useState } from 'react';
import ModalNuevoVoluntario from './ModalNuevoVoluntario';

export default function GestionVoluntarios({ voluntarios, agregarVoluntario, eliminarVoluntario }) {
  // Estado para controlar si la ventana de "Nuevo Voluntario" está abierta
  const [mostrarModal, setMostrarModal] = useState(false);

  return (
    <div className="gestion-voluntarios-contenedor">
      <div className="lista-voluntarios-seccion">
        
        {/* Cabecera con Título y Botón Principal */}
        <div className="controles-lista">
          <h2>Lista Actual</h2>
          <button 
            className="btn-primario" 
            onClick={() => setMostrarModal(true)}
          >
            + Nuevo Voluntario
          </button>
        </div>
        
        {/* Lista Dinámica */}
        <div className="lista-voluntarios-contenedor">
          {voluntarios.map((voluntario) => (
            <div key={voluntario.id} className="item-voluntario">
              
              {/* Información del voluntario */}
              <div className="info-voluntario">
                <strong>{voluntario.nombre}</strong> 
                <span>
                  Frecuencia: {voluntario.frecuencia} {voluntario.frecuencia === 1 ? ' (Semanal)' : ` (Cada ${voluntario.frecuencia} semanas)`}
                </span>
              </div>
              
              {/* Botón Eliminar: Cambiado a un rojo "vino/elegante" (#9f1239) en lugar de rojo semáforo */}
              <button 
                onClick={() => eliminarVoluntario(voluntario.id)} 
                className="btn-eliminar"
              >
                Eliminar
              </button>
              
            </div>
          ))}
          {/* Aviso si la lista está vacía */}
          {voluntarios.length === 0 && <p style={{color: '#777', fontStyle: 'italic', textAlign: 'center', marginTop: '20px'}}>No hay voluntarios registrados aún.</p>}
        </div>
      </div>

      {/* Renderizado condicional del modal */}
      {mostrarModal && (
        <ModalNuevoVoluntario 
          cerrarModal={() => setMostrarModal(false)}
          guardarVoluntario={agregarVoluntario}
        />
      )}
    </div>
  );
}