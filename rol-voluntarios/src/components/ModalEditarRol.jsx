// ============================================================================
// ARCHIVO: src/components/ModalEditarRol.jsx
// PROPÓSITO: Ventana para agregar o quitar voluntarios manualmente de un turno.
// ESTILOS: Los botones internos ahora usan el "Rojo elegante" para quitar
// y el "Verde az." para agregar, manteniendo la armonía de colores.
// ============================================================================

import { useState } from 'react';

export default function ModalEditarRol({ rolOriginal, voluntarios, cerrarModal, guardarEdicion }) {
  const [rolEnEdicion, setRolEnEdicion] = useState(JSON.parse(JSON.stringify(rolOriginal)));
  const [idVoluntarioAAnadir, setIdVoluntarioAAnadir] = useState('');

  // --- Lógica Interna: Quitar a alguien ---
  const quitarVoluntarioDeRol = (idBorrar) => {
    const nuevaLista = rolEnEdicion.voluntarios_asignados.filter(v => v.id !== idBorrar);
    setRolEnEdicion({ ...rolEnEdicion, voluntarios_asignados: nuevaLista });
  };

  // --- Lógica Interna: Añadir a alguien ---
  const agregarVoluntarioARol = () => {
    if (idVoluntarioAAnadir === '') return;

    const persona = voluntarios.find(v => String(v.id) === String(idVoluntarioAAnadir));
    const yaExiste = rolEnEdicion.voluntarios_asignados.find(v => v.id === persona.id);
    if (yaExiste) {
      alert("Esta persona ya está asignada para este día.");
      return;
    }

    const nuevaLista = [...rolEnEdicion.voluntarios_asignados, { id: persona.id, nombre: persona.nombre }];
    setRolEnEdicion({ ...rolEnEdicion, voluntarios_asignados: nuevaLista });
    setIdVoluntarioAAnadir('');
  };

  // --- Botón Guardar Cambios ---
  const manejarGuardar = async () => {
    const exito = await guardarEdicion(rolEnEdicion);
    if (exito) cerrarModal();
  };

  return (
    <div className="modal-fondo">
      <div className="modal-contenido" style={{ width: '550px' }}>
        
        <h2>Detalles del Miércoles, {new Date(rolEnEdicion.fecha_miercoles + 'T12:00:00').getDate()}</h2>
        
        {/* SECCIÓN 1: Lista de asignados actuales */}
        <div style={{ marginBottom: '20px' }}>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <h3 style={{ fontSize: '16px', color: '#334155', margin: 0 }}>Voluntarios asignados:</h3>
            <span style={{ backgroundColor: '#0F766E', color: 'white', padding: '2px 8px', borderRadius: '12px', fontSize: '12px' }}>
              Total: {rolEnEdicion.voluntarios_asignados.length}
            </span>
          </div>

          <div style={{ maxHeight: '250px', overflowY: 'auto', border: '1px solid #D6D3D1', borderRadius: '6px', padding: '5px', backgroundColor: '#FFFFFF' }}>
            <ul style={{ paddingLeft: '0', margin: 0, listStyle: 'none' }}>
              {rolEnEdicion.voluntarios_asignados.map(persona => (
                <li key={persona.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 10px', borderBottom: '1px solid #FAF9F6' }}>
                  <span style={{ color: '#334155' }}>{persona.nombre}</span>
                  <button 
                    onClick={() => quitarVoluntarioDeRol(persona.id)}
                    // Botón quitar: Ahora usa el rojo elegante (#9f1239)
                    style={{ backgroundColor: '#9f1239', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', padding: '4px 8px', fontSize: '12px' }}
                  >
                    Quitar
                  </button>
                </li>
              ))}
              {rolEnEdicion.voluntarios_asignados.length === 0 && <li style={{color: '#999', padding: '10px', textAlign: 'center'}}>Nadie asignado para este día.</li>}
            </ul>
          </div>
        </div>

        {/* SECCIÓN 2: Agregar Extra Manual */}
        <div style={{ padding: '15px', backgroundColor: '#FAF9F6', borderRadius: '6px', marginBottom: '20px' }}>
          <h3 style={{ fontSize: '14px', margin: '0 0 10px 0', color: '#334155' }}>Añadir voluntario extra:</h3>
          <div style={{ display: 'flex', gap: '10px' }}>
            
            <select 
              value={idVoluntarioAAnadir}
              onChange={(e) => setIdVoluntarioAAnadir(e.target.value)}
              style={{ flex: 1, padding: '8px', borderRadius: '4px', border: '1px solid #D6D3D1', backgroundColor: '#FFFFFF', color: '#334155' }}
            >
              <option value="">-- Buscar alguien en el catálogo --</option>
              {voluntarios.map(v => (
                <option key={v.id} value={v.id}>{v.nombre}</option>
              ))}
            </select>
            
            <button 
              onClick={agregarVoluntarioARol}
              // Botón agregar: Ahora usa el Verde az. (#0F766E)
              style={{ backgroundColor: '#0F766E', color: 'white', border: 'none', borderRadius: '4px', padding: '0 15px', cursor: 'pointer', fontWeight: 'bold' }}
            >
              Agregar
            </button>

          </div>
        </div>

        {/* SECCIÓN 3: Botones del Footer */}
        {/* Usan las clases de CSS genéricas que definimos en App.css */}
        <div className="acciones-modal">
          <button className="btn-cancelar" onClick={cerrarModal}>Cerrar sin guardar</button>
          <button className="btn-guardar" onClick={manejarGuardar}>Guardar Cambios</button>
        </div>

      </div>
    </div>
  );
}