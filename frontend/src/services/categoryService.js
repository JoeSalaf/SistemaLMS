import axiosInstance from '../api/axiosConfig';

const categoryService = {
  // Crear categoría en un curso
  createCategory: async (courseId, categoryData) => {
    const response = await axiosInstance.post(`/categories/${courseId}`, categoryData);
    return response.data;
  },

  // Obtener categorías de un curso
  getCategoriesByCourse: async (courseId) => {
    const response = await axiosInstance.get(`/categories/course/${courseId}`);
    return response.data;
  },

  // Obtener detalles de una categoría
  getCategoryById: async (categoryId) => {
    const response = await axiosInstance.get(`/categories/${categoryId}`);
    
    // El backend devuelve { success: true, data: { category: {...} } }
    // Extraemos solo la categoría para que el frontend funcione
    if (response.data.success && response.data.data && response.data.data.category) {
      return {
        success: true,
        data: response.data.data.category
      };
    }
    
    return response.data;
  },

  // Actualizar categoría
  updateCategory: async (categoryId, categoryData) => {
    const response = await axiosInstance.put(`/categories/${categoryId}`, categoryData);
    return response.data;
  },

  // Eliminar categoría
  deleteCategory: async (categoryId) => {
    const response = await axiosInstance.delete(`/categories/${categoryId}`);
    return response.data;
  },
};

export default categoryService;