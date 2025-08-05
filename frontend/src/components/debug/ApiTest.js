import React, { useState } from 'react';
import { API_BASE_URL, ENDPOINTS } from '../../config/api';

const ApiTest = () => {
  const [testResults, setTestResults] = useState({});
  const [loading, setLoading] = useState(false);

  const testEndpoint = async (name, url, method = 'GET', data = null) => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}${url}`, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: data ? JSON.stringify(data) : null,
      });

      const result = {
        status: response.status,
        statusText: response.statusText,
        data: await response.text()
      };

      setTestResults(prev => ({
        ...prev,
        [name]: result
      }));
    } catch (error) {
      setTestResults(prev => ({
        ...prev,
        [name]: { error: error.message }
      }));
    } finally {
      setLoading(false);
    }
  };

  const testData = {
    nombre: 'Test',
    apellido: 'User',
    email: 'test@example.com',
    password: 'testpassword123',
    password2: 'testpassword123',  // Agregué password2
    telefono: '123456789',
    direccion: 'Test Address',
    rol: 'cliente'  // Agregué rol explícito
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'monospace' }}>
      <h2>🔧 Test de Conexión API</h2>
      
      <div style={{ marginBottom: '20px' }}>
        <h3>Configuración Actual:</h3>
        <p><strong>Base URL:</strong> {API_BASE_URL}</p>
        <p><strong>Endpoint Registro:</strong> {ENDPOINTS.REGISTER}</p>
        <p><strong>URL Completa:</strong> {API_BASE_URL + ENDPOINTS.REGISTER}</p>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <button 
          onClick={() => testEndpoint('backend_status', '/', 'GET')}
          disabled={loading}
          style={{ marginRight: '10px', padding: '10px' }}
        >
          🔍 Test Backend Status
        </button>
        
        <button 
          onClick={() => testEndpoint('register_endpoint', ENDPOINTS.REGISTER, 'POST', testData)}
          disabled={loading}
          style={{ marginRight: '10px', padding: '10px' }}
        >
          📝 Test Registro
        </button>
        
        <button 
          onClick={() => testEndpoint('register_validation', ENDPOINTS.REGISTER, 'POST', {email: 'invalid', password: '123'})}
          disabled={loading}
          style={{ marginRight: '10px', padding: '10px' }}
        >
          ❌ Test Validación
        </button>

        <button 
          onClick={() => testEndpoint('productos_endpoint', ENDPOINTS.PRODUCTOS, 'GET')}
          disabled={loading}
          style={{ padding: '10px' }}
        >
          🛍️ Test Productos
        </button>
      </div>

      {loading && <p>⏳ Probando...</p>}

      <div>
        <h3>Resultados:</h3>
        {Object.entries(testResults).map(([name, result]) => (
          <div key={name} style={{ 
            marginBottom: '15px', 
            padding: '10px', 
            border: '1px solid #ccc',
            borderRadius: '5px',
            backgroundColor: result.error ? '#ffebee' : '#e8f5e8'
          }}>
            <h4>{name}</h4>
            {result.error ? (
              <p style={{ color: 'red' }}>❌ Error: {result.error}</p>
            ) : (
              <div>
                <p>✅ Status: {result.status} {result.statusText}</p>
                <details>
                  <summary>Ver respuesta</summary>
                  <pre style={{ 
                    backgroundColor: '#f5f5f5', 
                    padding: '10px', 
                    overflow: 'auto',
                    maxHeight: '200px'
                  }}>
                    {result.data}
                  </pre>
                </details>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ApiTest;
