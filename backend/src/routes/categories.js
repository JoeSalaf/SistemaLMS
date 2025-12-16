const express = require('express');
const router = express.Router();
const {
  createCategory,
  getCourseCategories,
  updateCategory,
  deleteCategory,
  getCategoryDetails
} = require('../controllers/categoryController');
const {
  authenticateToken,
  requireProfessor,
  requireAuthenticated
} = require('../middleware/auth');

// Todas las rutas requieren autenticación
router.use(authenticateToken);

// POST /api/categories/:courseId - Crear nueva categoría en un curso (solo profesores)
router.post('/:courseId', requireProfessor, createCategory);

// GET /api/categories/course/:courseId - Obtener todas las categorías de un curso
router.get('/course/:courseId', requireAuthenticated, getCourseCategories);

// GET /api/categories/:categoryId - Obtener detalles de una categoría específica
router.get('/:categoryId', requireAuthenticated, getCategoryDetails);

// PUT /api/categories/:categoryId - Actualizar categoría (solo profesores)
router.put('/:categoryId', requireProfessor, updateCategory);

// DELETE /api/categories/:categoryId - Eliminar categoría (solo profesores)
router.delete('/:categoryId', requireProfessor, deleteCategory);

module.exports = router;