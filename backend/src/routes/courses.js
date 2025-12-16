const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const {
  getMyCourses,
  getCourseStudents,
  createCourse,
  getCourseDetails,
  updateCourse,    
  deleteCourse,
  regenerateAccessCode,     
  searchStudentsToAdd,
  addStudentToCourse,
  removeStudentFromCourse
} = require('../controllers/courseController');

const { 
  authenticateToken, 
  requireProfessor,
  requireAuthenticated 
} = require('../middleware/auth');

// Test route
router.get('/test', (req, res) => {
  res.json({ message: 'Ruta de courses funciona correctamente' });
});

// Todas las rutas requieren autenticación
router.use(authenticateToken);

// GET /api/courses - Obtener cursos del profesor
router.get('/', requireProfessor, getMyCourses);

// POST /api/courses - Crear nuevo curso
router.post('/', requireProfessor, createCourse);

// PUT /api/courses/:courseId - Actualizar curso
router.put('/:courseId', requireProfessor, updateCourse);

// DELETE /api/courses/:courseId - Eliminar curso
router.delete('/:courseId', requireProfessor, deleteCourse);

// POST /api/courses/:courseId/regenerate-code - Regenerar código
router.post('/:courseId/regenerate-code', requireProfessor, regenerateAccessCode);

// GET /api/courses/:courseId/students - Obtener estudiantes del curso
router.get('/:courseId/students', requireProfessor, getCourseStudents);

// GET /api/courses/:courseId/search-students - Buscar estudiantes
router.get('/:courseId/search-students', requireProfessor, searchStudentsToAdd);

// POST /api/courses/:courseId/add-student - Agregar estudiante
router.post('/:courseId/add-student', requireProfessor, addStudentToCourse);

// DELETE /api/courses/:courseId/students/:studentId - Eliminar estudiante
router.delete('/:courseId/students/:studentId', requireProfessor, removeStudentFromCourse);

// GET /api/courses/:courseId - Obtener detalles del curso (AL FINAL)
router.get('/:courseId', requireAuthenticated, async (req, res) => {
  try {
    const { courseId } = req.params;

    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: {
        professor: {
          select: { id: true, name: true, email: true }
        }
      }
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Curso no encontrado'
      });
    }

    res.json({
      success: true,
      data: { course }
    });

  } catch (error) {
    console.error('Error obteniendo curso:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener el curso'
    });
  }
});

// GET /api/courses/:courseId/categories - Obtener categorías del curso
router.get('/:courseId/categories', async (req, res) => {
  try {
    const { courseId } = req.params;

    // 🔑 OBTENER CURSO Y VERIFICAR SI ESTÁ ACTIVO
    const course = await prisma.course.findUnique({
      where: { id: courseId }
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Curso no encontrado'
      });
    }

    // 🔑 VALIDAR QUE EL CURSO ESTÉ ACTIVO
    if (!course.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Este curso está archivado y no disponible para estudiantes'
      });
    }

    const categories = await prisma.category.findMany({
      where: { courseId: courseId },
      include: {
        files: true,
        externalLinks: true
      },
      orderBy: { id: 'asc' }
    });

    res.json({
      success: true,
      data: { categories }
    });

  } catch (error) {
    console.error('Error obteniendo categorías:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener las categorías'
    });
  }
});


module.exports = router;
