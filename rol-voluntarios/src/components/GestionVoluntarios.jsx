// ============================================================================
// ARCHIVO: src/components/GestionVoluntarios.jsx
// PROPÓSITO: Pantalla principal que muestra la lista de voluntarios.
// ESTILOS: Se eliminaron los rojos y verdes chillones. Ahora usa botones 
// elegantes y tarjetas blancas sutiles para la lista.
// ============================================================================

import { useState } from 'react';
import ModalNuevoVoluntario from './ModalNuevoVoluntario';
import ModalEditarVoluntario from './ModalEditarVoluntario'; // <-- Importamos el nuevo modal de edición

// Recibimos editarVoluntario en los props
export default function GestionVoluntarios({ voluntarios, agregarVoluntario, eliminarVoluntario, editarVoluntario }) {
  // Estado para controlar si la ventana de "Nuevo Voluntario" está abierta
  const [mostrarModal, setMostrarModal] = useState(false);
  
  // Nuevo estado para controlar qué voluntario se está editando (guarda el objeto completo o null)
  const [voluntarioEnEdicion, setVoluntarioEnEdicion] = useState(null);

  // Crear una copia ordenada alfabéticamente respetando el idioma español
  const voluntariosOrdenados = [...voluntarios].sort((a, b) => 
    a.nombre.localeCompare(b.nombre)
  );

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
          {/* Iteramos sobre la lista 'voluntariosOrdenados' */}
          {voluntariosOrdenados.map((voluntario) => (
            <div key={voluntario.id} className="item-voluntario">
              
              {/* Información del voluntario */}
              <div className="info-voluntario">
                <strong>{voluntario.nombre}</strong> 
                <span>
                  Frecuencia: {voluntario.frecuencia} {voluntario.frecuencia === 1 ? ' (Semanal)' : ` (Cada ${voluntario.frecuencia} semanas)`}
                </span>
              </div>
              
              {/* Contenedor para alinear los botones de acción (Editar y Eliminar) */}
              <div style={{ display: 'flex', gap: '8px' }}>
                
                {/* Botón Editar */}
                <button 
                  onClick={() => setVoluntarioEnEdicion(voluntario)} 
                  style={{ backgroundColor: '#0284c7', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', padding: '6px 12px' }}
                >
                  Editar
                </button>

                {/* Botón Eliminar: Cambiado a un rojo "vino/elegante" (#9f1239) en lugar de rojo semáforo */}
                <button 
                  onClick={() => eliminarVoluntario(voluntario.id)} 
                  className="btn-eliminar"
                >
                  Eliminar
                </button>
              </div>
              
            </div>
          ))}
          {/* Aviso si la lista está vacía */}
          {voluntarios.length === 0 && <p style={{color: '#777', fontStyle: 'italic', textAlign: 'center', marginTop: '20px'}}>No hay voluntarios registrados aún.</p>}
        </div>
      </div>

      {/* Renderizado condicional del modal de Nuevo Voluntario */}
      {mostrarModal && (
        <ModalNuevoVoluntario 
          cerrarModal={() => setMostrarModal(false)}
          guardarVoluntario={agregarVoluntario}
          voluntarios={voluntarios}
        />
      )}

      {/* Renderizado condicional del modal de Edición */}
      {voluntarioEnEdicion && (
        <ModalEditarVoluntario 
          voluntario={voluntarioEnEdicion}
          voluntarios={voluntarios}
          cerrarModal={() => setVoluntarioEnEdicion(null)}
          guardarEdicion={editarVoluntario}
        />
      )}
    </div>
  );
}