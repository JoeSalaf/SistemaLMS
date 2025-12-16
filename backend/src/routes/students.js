const express = require('express');
const router = express.Router();
const { authenticate, isStudent } = require('../middleware/auth');
const {
  getStudentDashboard,
  getMyCourses,
  getCourseContent,
  getCategoryMaterials
} = require('../controllers/studentController');

// Todas las rutas requieren autenticación de estudiante

// Dashboard general del estudiante
router.get('/dashboard', authenticate, isStudent, getStudentDashboard);

// Ver mis cursos inscritos
router.get('/my-courses', authenticate, isStudent, getMyCourses);

// Ver contenido completo de un curso
router.get('/courses/:courseId/content', authenticate, isStudent, getCourseContent);

// Ver materiales de una categoría específica
router.get('/courses/:courseId/categories/:categoryId', authenticate, isStudent, getCategoryMaterials);

module.exports = router;