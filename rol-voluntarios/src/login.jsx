// ============================================================================
// ARCHIVO: src/Login.jsx
// PROPÓSITO: Pantalla inicial de autenticación.
// ESTILOS: Integrado con la paleta "Minimalismo cálido" usando las clases
// globales de App.css para mantener coherencia visual con el resto de la app.
// ============================================================================

import { useState } from 'react';
import { supabase } from './supabase';

function Login() {
  // --------------------------------------------------------------------------
  // 1. ESTADOS DE LA INTERFAZ
  // Guardan en tiempo real lo que el usuario escribe en los campos de texto.
  // --------------------------------------------------------------------------
  const [emailLogin, setEmailLogin] = useState('');
  const [passwordLogin, setPasswordLogin] = useState('');

  // --------------------------------------------------------------------------
  // 2. FUNCIÓN DE AUTENTICACIÓN
  // Se ejecuta al hacer clic en "Entrar al Panel" o al presionar la tecla Enter.
  // --------------------------------------------------------------------------
  const iniciarSesion = async (e) => {
    e.preventDefault(); // Evita que la página intente recargarse al enviar el formulario
    
    // Llamada a la base de datos (Supabase) para verificar las credenciales
    const { error } = await supabase.auth.signInWithPassword({
      email: emailLogin,
      password: passwordLogin,
    });

    // Manejo del resultado de la conexión
    if (error) {
      alert("Error al iniciar sesión: " + error.message);
    } else {
      // Si el acceso es correcto, limpiamos los campos por seguridad.
      // (En este punto, App.jsx detectará automáticamente la sesión y ocultará este Login)
      setEmailLogin('');
      setPasswordLogin('');
    }
  };

  // --------------------------------------------------------------------------
  // 3. ESTRUCTURA VISUAL (RENDER)
  // --------------------------------------------------------------------------
  return (
    // Contenedor principal: Ocupa toda la altura de la pantalla (minHeight: 100vh)
    // y usa Flexbox para centrar la tarjeta exactamente en el medio.
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', padding: '20px' }}>
      
      {/* Tarjeta Blanca de Login: Usa los mismos bordes, fondo y sombra sutil que los modales */}
      <div style={{ 
        backgroundColor: '#FFFFFF', 
        padding: '40px 32px', 
        borderRadius: '16px', 
        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.05)', 
        border: '1px solid #D6D3D1', 
        width: '100%', 
        maxWidth: '380px' // Responsivo: no crecerá más de esto en PC, pero se achicará en celular
      }}>
        
        {/* Título principal de la tarjeta */}
        <h2 style={{ textAlign: 'center', marginBottom: '32px', color: '#334155', fontSize: '24px' }}>
          Iniciar Sesión
        </h2>
        
        {/* Formulario que agrupa los campos y el botón */}
        <form onSubmit={iniciarSesion}>
          
          {/* CAMPO 1: Correo Electrónico (Usa la clase .campo-formulario para los bordes luminosos) */}
          <div className="campo-formulario">
            <label>Correo Electrónico:</label>
            <input 
              type="email" 
              value={emailLogin} 
              onChange={(e) => setEmailLogin(e.target.value)} 
              required
              placeholder="ejemplo@correo.com"
            />
          </div>
          
          {/* CAMPO 2: Contraseña (Usa la clase .campo-formulario para los bordes luminosos) */}
          <div className="campo-formulario">
            <label>Contraseña:</label>
            <input 
              type="password" 
              value={passwordLogin} 
              onChange={(e) => setPasswordLogin(e.target.value)} 
              required
              placeholder="••••••••"
            />
          </div>
          
          {/* BOTÓN DE ACCESO: Usa la clase .btn-primario para heredar el verde corporativo y la animación al pasar el mouse */}
          <button 
            type="submit" 
            className="btn-primario"
            style={{ width: '100%', marginTop: '12px', padding: '12px', fontSize: '16px' }}
          >
            Entrar al Panel
          </button>

        </form>
      </div>
    </div>
  );
}

// Exportamos el componente para que el "Director de Orquesta" (App.jsx) lo invoque si no hay sesión
export default Login;