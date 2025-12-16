const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Dashboard del estudiante - Resumen general
const getStudentDashboard = async (req, res) => {
  try {
    const studentId = req.userId;

    // Obtener todos los cursos donde está inscrito
    const enrollments = await prisma.courseEnrollment.findMany({
      where: { studentId: studentId },
      include: {
        course: {
          include: {
            professor: {
              select: {
                id: true,
                name: true,
                email: true
              }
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
      },
      orderBy: {
        enrolledAt: 'desc'
      }
    });

    // Calcular estadísticas
    const totalCourses = enrollments.length;
    let totalMaterials = 0;
    let totalFiles = 0;
    let totalLinks = 0;

    enrollments.forEach(enrollment => {
      enrollment.course.categories.forEach(category => {
        totalFiles += category._count.files;
        totalLinks += category._count.externalLinks;
      });
    });

    totalMaterials = totalFiles + totalLinks;

    // Formatear cursos para la respuesta
    const courses = enrollments.map(enrollment => ({
      enrollmentId: enrollment.id,
      enrolledAt: enrollment.enrolledAt,
      course: {
        id: enrollment.course.id,
        name: enrollment.course.name,
        description: enrollment.course.description,
        academicTerm: enrollment.course.academicTerm,
        professor: enrollment.course.professor,
        totalCategories: enrollment.course.categories.length,
        totalFiles: enrollment.course.categories.reduce((sum, cat) => sum + cat._count.files, 0),
        totalLinks: enrollment.course.categories.reduce((sum, cat) => sum + cat._count.externalLinks, 0)
      }
    }));

    res.json({
      message: 'Dashboard obtenido exitosamente',
      dashboard: {
        student: {
          id: req.user.id,
          name: req.user.name,
          email: req.user.email
        },
        statistics: {
          totalCourses: totalCourses,
          totalMaterials: totalMaterials,
          totalFiles: totalFiles,
          totalLinks: totalLinks
        },
        courses: courses
      }
    });

  } catch (error) {
    console.error('Error al obtener dashboard:', error);
    res.status(500).json({ error: 'Error al obtener dashboard', details: error.message });
  }
};

// Ver cursos inscritos del estudiante
const getMyCourses = async (req, res) => {
  try {
    const studentId = req.userId;

    const enrollments = await prisma.courseEnrollment.findMany({
      where: { studentId: studentId },
      include: {
        course: {
          include: {
            professor: {
              select: {
                id: true,
                name: true,
                email: true
              }
            },
            _count: {
              select: {
                categories: true,
                enrollments: true
              }
            }
          }
        }
      },
      orderBy: {
        enrolledAt: 'desc'
      }
    });

    const courses = enrollments.map(enrollment => ({
      enrollmentId: enrollment.id,
      enrolledAt: enrollment.enrolledAt,
      course: {
        id: enrollment.course.id,
        name: enrollment.course.name,
        description: enrollment.course.description,
        academicTerm: enrollment.course.academicTerm,
        isActive: enrollment.course.isActive,
        professor: enrollment.course.professor,
        totalCategories: enrollment.course._count.categories,
        totalStudents: enrollment.course._count.enrollments
      }
    }));

    res.json({
      message: 'Cursos obtenidos exitosamente',
      totalCourses: courses.length,
      courses: courses
    });

  } catch (error) {
    console.error('Error al obtener cursos:', error);
    res.status(500).json({ error: 'Error al obtener cursos', details: error.message });
  }
};

// Ver contenido completo de un curso (categorías, archivos, enlaces)
const getCourseContent = async (req, res) => {
  try {
    const { courseId } = req.params;
    const studentId = req.userId;

    // Verificar que el estudiante está inscrito en el curso
    const enrollment = await prisma.courseEnrollment.findFirst({
      where: {
        studentId: studentId,
        courseId: courseId
      }
    });

    if (!enrollment) {
      return res.status(403).json({ error: 'No estás inscrito en este curso' });
    }

    // Obtener información del curso con todo su contenido
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: {
        professor: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        categories: {
          include: {
            files: {
              orderBy: { createdAt: 'desc' }
            },
            externalLinks: {
              orderBy: { createdAt: 'desc' }
            }
          },
          orderBy: { name: 'asc' }
        }
      }
    });

    if (!course) {
      return res.status(404).json({ error: 'Curso no encontrado' });
    }

    // Calcular estadísticas del curso
    const stats = {
      totalCategories: course.categories.length,
      totalFiles: course.categories.reduce((sum, cat) => sum + cat.files.length, 0),
      totalLinks: course.categories.reduce((sum, cat) => sum + cat.externalLinks.length, 0),
      totalMaterials: 0
    };
    stats.totalMaterials = stats.totalFiles + stats.totalLinks;

    res.json({
      message: 'Contenido del curso obtenido exitosamente',
      course: {
        id: course.id,
        name: course.name,
        description: course.description,
        academicTerm: course.academicTerm,
        professor: course.professor,
        statistics: stats,
        categories: course.categories.map(category => ({
          id: category.id,
          name: category.name,
          icon: category.icon,
          color: category.color,
          totalFiles: category.files.length,
          totalLinks: category.externalLinks.length,
          files: category.files,
          links: category.externalLinks
        }))
      }
    });

  } catch (error) {
    console.error('Error al obtener contenido del curso:', error);
    res.status(500).json({ error: 'Error al obtener contenido', details: error.message });
  }
};

// Ver materiales de una categoría específica
const getCategoryMaterials = async (req, res) => {
  try {
    const { courseId, categoryId } = req.params;
    const studentId = req.userId;

    // Verificar que el estudiante está inscrito en el curso
    const enrollment = await prisma.courseEnrollment.findFirst({
      where: {
        studentId: studentId,
        courseId: courseId
      }
    });

    if (!enrollment) {
      return res.status(403).json({ error: 'No estás inscrito en este curso' });
    }

    // Verificar que la categoría pertenece al curso
    const category = await prisma.category.findFirst({
      where: {
        id: categoryId,
        courseId: courseId
      },
      include: {
        files: {
          orderBy: { createdAt: 'desc' }
        },
        externalLinks: {
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    if (!category) {
      return res.status(404).json({ error: 'Categoría no encontrada en este curso' });
    }

    res.json({
      message: 'Materiales de la categoría obtenidos exitosamente',
      category: {
        id: category.id,
        name: category.name,
        icon: category.icon,
        color: category.color,
        totalFiles: category.files.length,
        totalLinks: category.externalLinks.length,
        files: category.files,
        links: category.externalLinks
      }
    });

  } catch (error) {
    console.error('Error al obtener materiales:', error);
    res.status(500).json({ error: 'Error al obtener materiales', details: error.message });
  }
};

module.exports = {
  getStudentDashboard,
  getMyCourses,
  getCourseContent,
  getCategoryMaterials
};