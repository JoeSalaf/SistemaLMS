import axiosInstance from '../api/axiosConfig';

const courseService = {
  // Obtener cursos del profesor
  getMyCourses: async () => {
    const response = await axiosInstance.get('/courses');
    return response.data;
  },

  // Obtener detalles de un curso
  getCourseById: async (courseId) => {
    const response = await axiosInstance.get(`/courses/${courseId}`);
    return response.data;
  },

  // Obtener estudiantes de un curso
  getCourseStudents: async (courseId) => {
    const response = await axiosInstance.get(`/courses/${courseId}/students`);
    return response.data;
  },

  // Crear curso
  createCourse: async (courseData) => {
    const response = await axiosInstance.post('/courses', courseData);
    return response.data;
  },

  // Actualizar curso
  updateCourse: async (courseId, courseData) => {
    const response = await axiosInstance.put(`/courses/${courseId}`, courseData);
    return response.data;
  },

  // Eliminar curso
  deleteCourse: async (courseId) => {
    const response = await axiosInstance.delete(`/courses/${courseId}`);
    return response.data;
  },


  regenerateAccessCode: async (courseId) => {
    const response = await axiosInstance.post(`/courses/${courseId}/regenerate-code`);
    return response.data;
  },

  searchStudentsToAdd: async (courseId, searchTerm) => {
    const response = await axiosInstance.get(
      `/courses/${courseId}/search-students?search=${searchTerm}`
    );
    return response.data;
  },

  // Agregar estudiante al curso
  addStudentToCourse: async (courseId, studentId) => {
    const response = await axiosInstance.post(
      `/courses/${courseId}/add-student`,
      { studentId }
    );
    return response.data;
  },
  removeStudentFromCourse: async (courseId, studentId) => {
    const response = await axiosInstance.delete(
      `/courses/${courseId}/students/${studentId}`
    );
    return response.data;
  },

// Obtener cursos inscritos del estudiante
getStudentEnrollments: async () => {
  const response = await axiosInstance.get('/enrollments/my-courses');
  return response.data;
},

// Inscribirse a un curso con código
enrollCourse: async (courseCode) => {
  const response = await axiosInstance.post('/enrollments/enroll', { courseCode });
  return response.data;
},


getCourseCategories: async (courseId) => {
  const response = await axiosInstance.get(`/courses/${courseId}/categories`);
  return response.data;
},

// Obtener un curso específico
getCourseById: async (courseId) => {
  const response = await axiosInstance.get(`/courses/${courseId}`);
  return response.data;
},


};



export default courseService;