// ============================================================================
// ARCHIVO: src/App.jsx
// PROPÓSITO: "El Director de Orquesta". Coordina la autenticación y las vistas.
// ESTILOS: Se ajustó el botón de "Cerrar Sesión" para que no sea rojo fosforescente,
// reemplazándolo por un estilo sutil de borde gris y texto rojo elegante.
// ============================================================================

import { useState, useEffect } from 'react';
import { supabase } from './supabase';
import Login from './login'; // Tu componente de Login original
import './App.css';

// Componentes visuales
import Navegacion from './components/Navegacion';
import GestionVoluntarios from './components/GestionVoluntarios';
import CalendarioRoles from './components/CalendarioRoles';

// Hooks personalizados
import { useVoluntarios } from './hooks/useVoluntarios';
import { useRoles } from './hooks/useRoles';

function App() {
  const [vistaActual, setVistaActual] = useState('voluntarios');
  
  // Controles de Sesión
  const [sesion, setSesion] = useState(null);
  const [cargandoSesion, setCargandoSesion] = useState(true);

  // Funciones y datos de nuestros Hooks
  const { voluntarios, obtenerVoluntarios, agregarVoluntario, eliminarVoluntario, editarVoluntario } = useVoluntarios();
  const { rolesSemanales, obtenerRolesSemanales, generarYGuardarRol, guardarEdicionRol } = useRoles(voluntarios);

  // --- 1. MANEJO DE LA AUTENTICACIÓN ---
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSesion(session);
      setCargandoSesion(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSesion(session);
      setCargandoSesion(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  // --- 2. CARGA DE DATOS CONDICIONAL ---
  useEffect(() => {
    if (sesion) {
      obtenerVoluntarios();
      obtenerRolesSemanales();
    }
  }, [sesion, obtenerVoluntarios, obtenerRolesSemanales]);

  // Función para matar sesión
  const cerrarSesion = async () => {
    await supabase.auth.signOut();
  };

  // --- 3. REGLAS DE DIBUJADO (RENDER) ---

  // A: Pantalla de Carga
  if (cargandoSesion) {
    return <div style={{ padding: '50px', textAlign: 'center', color: '#334155' }}>Cargando aplicación...</div>;
  }

  // B: Pantalla de Seguridad (Login)
  if (!sesion) {
    return <Login />;
  }

  // C: Panel Principal
  return (
    // Usamos la nueva clase app-contenedor
    <div className="app-contenedor">
      
      {/* Cabecera Principal con más espacio */}
      <div className="cabecera-principal">
        <h1 className="titulo-principal">Panel de Administración de Voluntarios</h1>
        
        {/* Botón Cerrar Sesión: Ahora usa la clase CSS para el efecto Hover */}
        <button 
          onClick={cerrarSesion} 
          className="btn-cerrar-sesion"
        >
          Cerrar Sesión
        </button>
      </div>

      <Navegacion vistaActual={vistaActual} setVistaActual={setVistaActual} />

      {vistaActual === 'voluntarios' && (
        <GestionVoluntarios 
          voluntarios={voluntarios} 
          agregarVoluntario={agregarVoluntario} 
          eliminarVoluntario={eliminarVoluntario}
          editarVoluntario={editarVoluntario}
        />
      )}

      {vistaActual === 'roles' && (
        <CalendarioRoles 
          voluntarios={voluntarios}
          rolesSemanales={rolesSemanales}
          generarYGuardarRol={generarYGuardarRol}
          guardarEdicionRol={guardarEdicionRol}
          setVistaActual={setVistaActual}
        />
      )}

    </div>
  );
}

export default App;