// ============================================================================
// ARCHIVO: src/components/CalendarioRoles.jsx
// PROPÓSITO: Dibuja la cuadrícula de los Miércoles y el botón de generar roles.
// ============================================================================

import { useState } from 'react';
import ModalEditarRol from './ModalEditarRol';
import { descargarRolComoImagen } from '../utils/exportarImagen';

export default function CalendarioRoles({ voluntarios, rolesSemanales, generarYGuardarRol, guardarEdicionRol, setVistaActual }) {
  const fechaHoy = new Date();
  
  // Controles de fecha para la pantalla
  const [mesSeleccionado, setMesSeleccionado] = useState(fechaHoy.getMonth());
  const [anioSeleccionado, setAnioSeleccionado] = useState(fechaHoy.getFullYear());
  const [rolEnEdicion, setRolEnEdicion] = useState(null);
  const [descargandoFecha, setDescargandoFecha] = useState(null);

  const manejarDescarga = async (rol) => {
    setDescargandoFecha(rol.fecha_miercoles);
    try {
      await descargarRolComoImagen(rol);
    } finally {
      setDescargandoFecha(null);
    }
  };

  const manejarGenerar = async () => {
    const exito = await generarYGuardarRol(mesSeleccionado, anioSeleccionado);
    if(exito) setVistaActual('roles');
  };

  return (
    <div className="calendario-contenedor">
      
      <div className="calendario-header">
        <h2>Calendario de Roles (Miércoles)</h2>
      </div>
      
      {/* BARRA DE NAVEGACIÓN DEL MES */}
      <div className="calendario-controles">
        
        {/* Agrupamos las flechas y el mes para que no se separen */}
        <div className="mes-navegacion">
          <button 
            className="btn-secundario btn-anterior"
            onClick={() => {
              if (mesSeleccionado === 0) { setMesSeleccionado(11); setAnioSeleccionado(anioSeleccionado - 1); } 
              else { setMesSeleccionado(mesSeleccionado - 1); }
            }}
          >
            <span>&larr;</span>
            <span>Anterior</span>
          </button>

          <h3>
            {['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'][mesSeleccionado]} {anioSeleccionado}
          </h3>

          <button 
            className="btn-secundario btn-siguiente"
            onClick={() => {
              if (mesSeleccionado === 11) { setMesSeleccionado(0); setAnioSeleccionado(anioSeleccionado + 1); } 
              else { setMesSeleccionado(mesSeleccionado + 1); }
            }}
          >
            <span>Siguiente</span>
            <span>&rarr;</span>
          </button>
        </div>

        {/* Botón verde de acción */}
        <button className="btn-primario" onClick={manejarGenerar}>
          Generar Rol
        </button>
      </div>

      {/* CUADRÍCULA DE TARJETAS DE MIÉRCOLES (Responsiva gracias a CSS Grid) */}
      <div className="calendario-grid">
        {rolesSemanales
          .filter(rol => {
            const fechaRol = new Date(rol.fecha_miercoles + 'T12:00:00'); 
            return fechaRol.getMonth() === mesSeleccionado && fechaRol.getFullYear() === anioSeleccionado;
          })
          .map((rol) => (
            <div key={rol.fecha_miercoles} className="tarjeta-rol">
              
              <h4>Miércoles, {new Date(rol.fecha_miercoles + 'T12:00:00').getDate()}</h4>
              
              {/* Etiqueta central */}
              <div className="etiqueta-asignados">
                <span>{rol.voluntarios_asignados.length} Asignados</span>
              </div>
              
              {/* Botones de la tarjeta */}
              <button className="btn-secundario" onClick={() => setRolEnEdicion(rol)}>
                Ver Detalles / Editar
              </button>

              <button 
                className="btn-primario btn-descarga" 
                onClick={() => manejarDescarga(rol)}
                disabled={descargandoFecha === rol.fecha_miercoles}
              >
                {descargandoFecha === rol.fecha_miercoles ? 'Generando... ⏳' : 'Descargar Imagen 📸'}
              </button>

            </div>
        ))}
      </div>

      {rolEnEdicion && (
        <ModalEditarRol 
          rolOriginal={rolEnEdicion}
          voluntarios={voluntarios}
          cerrarModal={() => setRolEnEdicion(null)} 
          guardarEdicion={guardarEdicionRol}
        />
      )}
    </div>
  );
}