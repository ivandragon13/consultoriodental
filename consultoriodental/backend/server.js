const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3002;

// Middlewares
app.use(cors());
app.use(express.json());

// Almacenamiento en memoria (simulando base de datos)
let pacientes = [];

// Endpoint para obtener todos los pacientes
app.get('/api/pacientes', (req, res) => {
    res.json(pacientes);
});

// Endpoint para crear un nuevo paciente
app.post('/api/pacientes', (req, res) => {
    const { nombreCompleto, telefono, tratamiento, observaciones } = req.body;
    
    // Validación básica
    if (!nombreCompleto || !telefono || !tratamiento) {
        return res.status(400).json({ 
            error: 'Nombre completo, teléfono y tratamiento son requeridos' 
        });
    }

    // Validar formato de teléfono (opcional, solo numérico)
    if (!/^[\d\s\-\+()]+$/.test(telefono)) {
        return res.status(400).json({ 
            error: 'Formato de teléfono inválido' 
        });
    }

    // Crear nuevo paciente
    const nuevoPaciente = {
        id: Date.now().toString(),
        nombreCompleto,
        telefono,
        tratamiento,
        observaciones: observaciones || '',
        createdAt: new Date().toISOString()
    };

    pacientes.push(nuevoPaciente);
    res.status(201).json(nuevoPaciente);
});

// Endpoint para actualizar un paciente existente
app.put('/api/pacientes/:id', (req, res) => {
    const { id } = req.params;
    const { nombreCompleto, telefono, tratamiento, observaciones } = req.body;
    
    const index = pacientes.findIndex(paciente => paciente.id === id);
    
    if (index === -1) {
        return res.status(404).json({ error: 'Paciente no encontrado' });
    }

    if (!nombreCompleto || !telefono || !tratamiento) {
        return res.status(400).json({ 
            error: 'Nombre completo, teléfono y tratamiento son requeridos' 
        });
    }

    if (!/^[\d\s\-\+()]+$/.test(telefono)) {
        return res.status(400).json({ 
            error: 'Formato de teléfono inválido' 
        });
    }

    pacientes[index] = {
        ...pacientes[index],
        nombreCompleto,
        telefono,
        tratamiento,
        observaciones: observaciones || '',
        updatedAt: new Date().toISOString()
    };

    res.json(pacientes[index]);
});

// Endpoint para eliminar un paciente
app.delete('/api/pacientes/:id', (req, res) => {
    const { id } = req.params;
    
    const index = pacientes.findIndex(paciente => paciente.id === id);
    
    if (index === -1) {
        return res.status(404).json({ error: 'Paciente no encontrado' });
    }

    const pacienteEliminado = pacientes.splice(index, 1)[0];
    res.json({ 
        message: 'Paciente eliminado correctamente', 
        paciente: pacienteEliminado 
    });
});

// Endpoint para obtener un paciente por ID
app.get('/api/pacientes/:id', (req, res) => {
    const { id } = req.params;
    const paciente = pacientes.find(p => p.id === id);
    
    if (!paciente) {
        return res.status(404).json({ error: 'Paciente no encontrado' });
    }
    
    res.json(paciente);
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`🦷 Servidor backend corriendo en http://localhost:${PORT}`);
    console.log(`📋 Sistema de Gestión de Pacientes para Consultorio Dental`);
});

