import { useState } from 'react';

export default function ModalEditarVoluntario({ voluntario, voluntarios, cerrarModal, guardarEdicion }) {
  // Inicializamos los estados con los datos actuales del voluntario
  const [nombre, setNombre] = useState(voluntario.nombre);
  const [frecuencia, setFrecuencia] = useState(voluntario.frecuencia);
  const [alternarConId, setAlternarConId] = useState(voluntario.alternar_con_id || '');

  const manejarGuardar = async () => {
    const exito = await guardarEdicion(voluntario.id, nombre, frecuencia, alternarConId);
    if (exito) cerrarModal();
  };

  return (
    <div className="modal-fondo">
      <div className="modal-contenido">
        <h2>Editar Voluntario</h2>
        
        <div className="campo-formulario">
          <label>Nombre:</label>
          <input type="text" value={nombre} onChange={(e) => setNombre(e.target.value)} />
        </div>

        <div className="campo-formulario">
          <label>Frecuencia:</label>
          <select value={frecuencia} onChange={(e) => setFrecuencia(Number(e.target.value))}>
            <option value={1}>Cada semana</option>
            <option value={2}>Cada dos semanas</option>
            <option value={3}>Cada tres semanas</option>
            <option value={4}>Mensual</option>
          </select>
        </div>

        <div className="campo-formulario">
          <label>Intercalar turnos con (Opcional):</label>
          <select value={alternarConId} onChange={(e) => setAlternarConId(e.target.value)}>
            <option value="">Nadie (Rotación normal)</option>
            {voluntarios.filter(v => v.id !== voluntario.id).map(v => (
              <option key={v.id} value={v.id}>{v.nombre}</option>
            ))}
          </select>
        </div>

        <div className="acciones-modal">
          <button className="btn-cancelar" onClick={cerrarModal}>Cancelar</button>
          <button className="btn-guardar" onClick={manejarGuardar}>Guardar Cambios</button>
        </div>
      </div>
    </div>
  );
}