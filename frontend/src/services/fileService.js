import axiosInstance from '../api/axiosConfig';

const fileService = {
  // Subir archivo único

uploadFile: async (categoryId, fileData) => {
    const formData = new FormData();
    formData.append('file', fileData.file);
    formData.append('categoryId', categoryId);  // ← ENVIAR EN EL BODY
    formData.append('title', fileData.title);
    if (fileData.description) {
      formData.append('description', fileData.description);
    }
  
    const response = await axiosInstance.post(
      `/files/upload`,  // ← SIN query string
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          if (fileData.onProgress) {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            fileData.onProgress(percentCompleted);
          }
        },
      }
    );
    return response.data;
  },

  // Subir múltiples archivos
// Subir múltiples archivos
uploadMultipleFiles: async (categoryId, files, onProgress) => {
    const formData = new FormData();
    
    formData.append('categoryId', categoryId);  // ← AGREGAR ESTO
    
    files.forEach((fileData, index) => {
      formData.append('files', fileData.file);
      formData.append(`titles[${index}]`, fileData.title);
      if (fileData.description) {
        formData.append(`descriptions[${index}]`, fileData.description);
      }
    });
  
    const response = await axiosInstance.post(
      `/files/upload-multiple`,  // ← SIN query string
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          if (onProgress) {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            onProgress(percentCompleted);
          }
        },
      }
    );
    return response.data;
  },
  // Obtener archivos de una categoría
  getFilesByCategory: async (categoryId) => {
    const response = await axiosInstance.get(`/files/category/${categoryId}`);
    return response.data;
  },

  // Eliminar archivo
  deleteFile: async (fileId) => {
    const response = await axiosInstance.delete(`/files/${fileId}`);
    return response.data;
  },
};

export default fileService;