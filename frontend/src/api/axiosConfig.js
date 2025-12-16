import axios from 'axios';

const axiosInstance = axios.create({
  baseURL: 'http://localhost:3001/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para agregar token a cada petición
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);


axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const { config, response } = error;
    

    if (response?.status === 401) {
      const token = localStorage.getItem('token');
      
      if (token && config.url !== '/auth/login') {
        console.warn('⚠️ Token inválido o expirado. Cerrando sesión...');
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        
        // Solo redirigir si NO estamos ya en login
        if (!window.location.pathname.includes('/login')) {
          window.location.href = '/login';
        }
      }
    }

    if (response?.status === 403) {
      console.warn('⚠️ Permisos insuficientes.');

    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
