const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const { authenticateToken } = require('../middleware/auth');

const prisma = new PrismaClient();

// POST /api/enrollments/enroll - Inscribirse a un curso
router.post('/enroll', authenticateToken, async (req, res) => {
    try {
      const { courseCode } = req.body;
      const studentId = req.user.userId || req.user.id;
  
      if (!courseCode) {
        return res.status(400).json({
          success: false,
          message: 'Código del curso es obligatorio'
        });
      }
  
      // Buscar curso por código
      const course = await prisma.course.findUnique({
        where: { accessCode: courseCode.toUpperCase() }
      });
  
      if (!course) {
        return res.status(404).json({
          success: false,
          message: 'Curso no encontrado. Verifica el código'
        });
      }
  
      // 🔑 VALIDAR QUE EL CURSO ESTÉ ACTIVO
      if (!course.isActive) {
        return res.status(403).json({
          success: false,
          message: 'Este curso está archivado y no permite nuevas inscripciones'
        });
      }
  
      // Verificar si ya está inscrito
      const existingEnrollment = await prisma.courseEnrollment.findFirst({
        where: {
          studentId: studentId,
          courseId: course.id
        }
      });
  
      if (existingEnrollment) {
        return res.status(400).json({
          success: false,
          message: 'Ya estás inscrito en este curso'
        });
      }
  
      // Crear inscripción
      const enrollment = await prisma.courseEnrollment.create({
        data: {
          studentId: studentId,
          courseId: course.id
        },
        include: {
          course: {
            include: {
              professor: {
                select: { id: true, name: true, email: true }
              }
            }
          }
        }
      });
  
      res.status(201).json({
        success: true,
        message: 'Inscripción exitosa',
        data: enrollment
      });
  
    } catch (error) {
      console.error('Error inscribiéndose al curso:', error);
      res.status(500).json({
        success: false,
        message: 'Error al inscribirse al curso'
      });
    }
  });
  

// GET /api/enrollments/my-courses - Obtener cursos del estudiante
// GET /api/enrollments/my-courses - Obtener cursos del estudiante
router.get('/my-courses', authenticateToken, async (req, res) => {
  try {
    const studentId = req.user.userId || req.user.id;

    const enrollments = await prisma.courseEnrollment.findMany({
      where: { 
        studentId: studentId
      },
      include: {
        course: {
          include: {
            professor: {
              select: { id: true, name: true, email: true }
            },
            categories: {
              include: {
                _count: {
                  select: {
                    files: true,
                    externalLinks: true
                  }
                }
              }
            }
          }
        }
      }
    });

    // 🔑 Calcular total de archivos y enlaces por curso
    const enrichedEnrollments = enrollments.map(enrollment => {
      const totalFiles = enrollment.course.categories.reduce(
        (sum, cat) => sum + (cat._count?.files || 0), 0
      );
      const totalLinks = enrollment.course.categories.reduce(
        (sum, cat) => sum + (cat._count?.externalLinks || 0), 0
      );

      return {
        ...enrollment,
        course: {
          ...enrollment.course,
          _count: {
            categories: enrollment.course.categories.length,
            files: totalFiles,
            externalLinks: totalLinks
          }
        }
      };
    });

    res.json({
      success: true,
      data: { enrollments: enrichedEnrollments }
    });

  } catch (error) {
    console.error('Error obteniendo cursos:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener los cursos'
    });
  }
});

  

module.exports = router;
