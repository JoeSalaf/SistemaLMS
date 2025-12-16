import axiosInstance from '../api/axiosConfig';

const authService = {
  // Login
  login: async (email, password) => {
    const response = await axiosInstance.post('/auth/login', { email, password });
    return response.data;
  },

  // Registro Profesor
  registerProfessor: async (name, email, password) => {
    const response = await axiosInstance.post('/auth/register', { name, email, password });
    return response.data;
  },

  // Registro Estudiante
  registerStudent: async (name, email, password, courseCode) => {
    const response = await axiosInstance.post('/auth/register-student', { 
      name, email, password, courseCode 
    });
    return response.data;
  },

  // Solicitar código de recuperación
  forgotPassword: async (email) => {
    const response = await axiosInstance.post('/auth/forgot-password', { email });
    return response.data;
  },

  // Verificar código
  verifyResetToken: async (email, token) => {
    const response = await axiosInstance.post('/auth/verify-reset-token', { email, token });
    return response.data;
  },

  // Restablecer contraseña
  resetPassword: async (email, token, newPassword) => {
    const response = await axiosInstance.post('/auth/reset-password', { 
      email, token, newPassword 
    });
    return response.data;
  },

  // Cambiar contraseña
  changePassword: async (currentPassword, newPassword) => {
    const response = await axiosInstance.post('/auth/change-password', { 
      currentPassword, newPassword 
    });
    return response.data;
  },

  // Obtener usuario actual
  getMe: async () => {
    const response = await axiosInstance.get('/auth/me');
    return response.data;
  },

  // 🆕 Actualizar perfil (nombre y email)
  updateProfile: async (name, email) => {
    const response = await axiosInstance.put('/auth/me', { name, email });
    return response.data;
  },
};

export default authService;
