import React, { useState, useEffect } from 'react';
import './App.css';

// URL del backend
const API_URL = 'http://localhost:3002/api';

function App() {
  const [pacientes, setPacientes] = useState([]);
  const [formData, setFormData] = useState({
    nombreCompleto: '',
    telefono: '',
    tratamiento: '',
    observaciones: ''
  });
  const [editando, setEditando] = useState(null);
  const [error, setError] = useState('');

  // Cargar pacientes al montar el componente
  useEffect(() => {
    cargarPacientes();
  }, []);

  const cargarPacientes = async () => {
    try {
      const response = await fetch(`${API_URL}/pacientes`);
      if (response.ok) {
        const data = await response.json();
        setPacientes(data);
      }
    } catch (error) {
      console.error('Error al cargar pacientes:', error);
      setError('Error al cargar los pacientes');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.nombreCompleto || !formData.telefono || !formData.tratamiento) {
      setError('Nombre completo, teléfono y tratamiento son requeridos');
      return;
    }

    try {
      let response;
      if (editando) {
        // Actualizar paciente existente
        response = await fetch(`${API_URL}/pacientes/${editando.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(formData)
        });
      } else {
        // Crear nuevo paciente
        response = await fetch(`${API_URL}/pacientes`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(formData)
        });
      }

      if (response.ok) {
        cargarPacientes();
        setFormData({
          nombreCompleto: '',
          telefono: '',
          tratamiento: '',
          observaciones: ''
        });
        setEditando(null);
        setError('');
      } else {
        const data = await response.json();
        setError(data.error || 'Error al guardar el paciente');
      }
    } catch (error) {
      console.error('Error al guardar paciente:', error);
      setError('Error al conectar con el servidor');
    }
  };

  const handleEditar = (paciente) => {
    setFormData({
      nombreCompleto: paciente.nombreCompleto,
      telefono: paciente.telefono,
      tratamiento: paciente.tratamiento,
      observaciones: paciente.observaciones || ''
    });
    setEditando(paciente);
  };

  const handleCancelarEdicion = () => {
    setFormData({
      nombreCompleto: '',
      telefono: '',
      tratamiento: '',
      observaciones: ''
    });
    setEditando(null);
    setError('');
  };

  const handleEliminar = async (id) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar este paciente?')) {
      try {
        const response = await fetch(`${API_URL}/pacientes/${id}`, {
          method: 'DELETE'
        });

        if (response.ok) {
          cargarPacientes();
        } else {
          setError('Error al eliminar el paciente');
        }
      } catch (error) {
        console.error('Error al eliminar paciente:', error);
        setError('Error al conectar con el servidor');
      }
    }
  };

  const formatearFecha = (fecha) => {
    return new Date(fecha).toLocaleString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="App">
      <div className="container">
        <header className="header">
          <h1>🦷 Sonrisa Perfecta</h1>
          <p>Sistema de Gestión de Pacientes</p>
        </header>

        <div className="main-content">
          {/* Formulario de registro/edición */}
          <section className="form-section">
            <h2>{editando ? 'Editar Paciente' : 'Registrar Nuevo Paciente'}</h2>
            
            {error && <div className="error-message">{error}</div>}

            <form onSubmit={handleSubmit} className="paciente-form">
              <div className="form-group">
                <label htmlFor="nombreCompleto">Nombre Completo</label>
                <input
                  type="text"
                  id="nombreCompleto"
                  name="nombreCompleto"
                  value={formData.nombreCompleto}
                  onChange={handleInputChange}
                  placeholder="Ej: María González"
                />
              </div>

              <div className="form-group">
                <label htmlFor="telefono">Teléfono de Contacto</label>
                <input
                  type="tel"
                  id="telefono"
                  name="telefono"
                  value={formData.telefono}
                  onChange={handleInputChange}
                  placeholder="Ej: +52 123 456 7890"
                />
              </div>

              <div className="form-group">
                <label htmlFor="tratamiento">Tratamiento Requerido</label>
                <select
                  id="tratamiento"
                  name="tratamiento"
                  value={formData.tratamiento}
                  onChange={handleInputChange}
                >
                  <option value="">Seleccione un tratamiento</option>
                  <option value="Limpieza dental">Limpieza dental</option>
                  <option value="Endodoncia">Endodoncia</option>
                  <option value="Ortodoncia">Ortodoncia</option>
                  <option value="Implante dental">Implante dental</option>
                  <option value="Caries">Tratamiento de caries</option>
                  <option value="Blanqueamiento">Blanqueamiento dental</option>
                  <option value="Extracción">Extracción dental</option>
                  <option value="Consulta general">Consulta general</option>
                  <option value="Otro">Otro</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="observaciones">Observaciones Adicionales</label>
                <textarea
                  id="observaciones"
                  name="observaciones"
                  value={formData.observaciones}
                  onChange={handleInputChange}
                  placeholder="Notas adicionales sobre el paciente..."
                  rows="4"
                ></textarea>
              </div>

              <div className="form-actions">
                <button type="submit" className="btn btn-primary">
                  {editando ? 'Actualizar Paciente' : 'Registrar Paciente'}
                </button>
                {editando && (
                  <button
                    type="button"
                    onClick={handleCancelarEdicion}
                    className="btn btn-secondary"
                  >
                    Cancelar
                  </button>
                )}
              </div>
            </form>
          </section>

          {/* Lista de pacientes */}
          <section className="list-section">
            <h2>Pacientes Registrados ({pacientes.length})</h2>

            {pacientes.length === 0 ? (
              <div className="empty-state">
                <p>No hay pacientes registrados</p>
                <span className="emoji">📋</span>
              </div>
            ) : (
              <div className="pacientes-grid">
                {pacientes.map((paciente) => (
                  <div key={paciente.id} className="paciente-card">
                    <div className="paciente-header">
                      <h3>{paciente.nombreCompleto}</h3>
                      <span className="paciente-id">#{paciente.id.slice(-4)}</span>
                    </div>
                    
                    <div className="paciente-details">
                      <div className="detail-item">
                        <span className="label">📞 Teléfono:</span>
                        <span className="value">{paciente.telefono}</span>
                      </div>
                      <div className="detail-item">
                        <span className="label">🦷 Tratamiento:</span>
                        <span className="value">{paciente.tratamiento}</span>
                      </div>
                      {paciente.observaciones && (
                        <div className="detail-item">
                          <span className="label">📝 Observaciones:</span>
                          <span className="value">{paciente.observaciones}</span>
                        </div>
                      )}
                      <div className="detail-item">
                        <span className="label">📅 Registrado:</span>
                        <span className="value">{formatearFecha(paciente.createdAt)}</span>
                      </div>
                    </div>

                    <div className="paciente-actions">
                      <button
                        onClick={() => handleEditar(paciente)}
                        className="btn btn-edit"
                      >
                        ✏️ Editar
                      </button>
                      <button
                        onClick={() => handleEliminar(paciente.id)}
                        className="btn btn-delete"
                      >
                        🗑️ Eliminar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

export default App;
