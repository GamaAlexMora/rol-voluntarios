// ============================================================================
// ARCHIVO: src/components/Navegacion.jsx
// PROPÓSITO: Barra superior con los dos botones para cambiar de pantalla.
// Recibe como 'props' la vista actual y la función para cambiarla.
// ============================================================================

export default function Navegacion({ vistaActual, setVistaActual }) {
  return (
    <div className="navegacion-contenedor">
      <button 
        onClick={() => setVistaActual('voluntarios')}
        style={{ 
          padding: '10px 20px', 
          backgroundColor: vistaActual === 'voluntarios' ? '#0F766E' : '#FAF9F6', 
          color: vistaActual === 'voluntarios' ? '#FFFFFF' : '#334155', 
          border: vistaActual === 'voluntarios' ? 'none' : '1px solid #D6D3D1', 
          borderRadius: '8px', 
          cursor: 'pointer',
          fontWeight: '600',
          transition: 'all 0.2s ease'
        }}
      >
        Configuración de Voluntarios
      </button>
      <button 
        onClick={() => setVistaActual('roles')}
        style={{ 
          padding: '10px 20px', 
          backgroundColor: vistaActual === 'roles' ? '#0F766E' : '#FAF9F6', 
          color: vistaActual === 'roles' ? '#FFFFFF' : '#334155', 
          border: vistaActual === 'roles' ? 'none' : '1px solid #D6D3D1', 
          borderRadius: '8px', 
          cursor: 'pointer',
          fontWeight: '600',
          transition: 'all 0.2s ease'
        }}
      >
        Calendario de Roles
      </button>
    </div>
  );
}