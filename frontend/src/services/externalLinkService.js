import axiosInstance from '../api/axiosConfig';

const externalLinkService = {
  // Crear enlace externo
  createLink: async (linkData) => {
    try {
      const response = await axiosInstance.post('/links', linkData);
      return response.data;
    } catch (error) {
      console.error('Error creando enlace:', error);
      throw error;
    }
  },

  // Obtener enlaces de una categoría
  getLinksByCategory: async (categoryId) => {
    try {
      const response = await axiosInstance.get(`/links/category/${categoryId}`);
      return response.data;
    } catch (error) {
      console.error('Error obteniendo enlaces:', error);
      throw error;
    }
  },

  // Obtener detalle de un enlace (incrementa clicks)
  getLinkById: async (linkId) => {
    try {
      const response = await axiosInstance.get(`/links/${linkId}`);
      return response.data;
    } catch (error) {
      console.error('Error obteniendo enlace:', error);
      throw error;
    }
  },

  // Actualizar enlace
  updateLink: async (linkId, linkData) => {
    try {
      const response = await axiosInstance.put(`/links/${linkId}`, linkData);
      return response.data;
    } catch (error) {
      console.error('Error actualizando enlace:', error);
      throw error;
    }
  },

  // Eliminar enlace
  deleteLink: async (linkId) => {
    try {
      const response = await axiosInstance.delete(`/links/${linkId}`);
      return response.data;
    } catch (error) {
      console.error('Error eliminando enlace:', error);
      throw error;
    }
  },
};

export default externalLinkService;
