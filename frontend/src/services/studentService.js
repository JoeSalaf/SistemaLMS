import axiosInstance from '../api/axiosConfig';

const studentService = {
  // Dashboard del estudiante
  getDashboard: async () => {
    const response = await axiosInstance.get('/students/dashboard');
    return response.data;
  },

  // Obtener mis cursos
  getMyCourses: async () => {
    const response = await axiosInstance.get('/students/my-courses');
    return response.data;
  },

  // Obtener contenido de un curso
  getCourseContent: async (courseId) => {
    const response = await axiosInstance.get(`/students/courses/${courseId}/content`);
    return response.data;
  },

  // Obtener materiales de una categoría
  getCategoryMaterials: async (courseId, categoryId) => {
    const response = await axiosInstance.get(`/students/courses/${courseId}/categories/${categoryId}`);
    return response.data;
  },
};

export default studentService;