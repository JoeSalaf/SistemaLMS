const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Obtener todos los cursos del profesor autenticado
const getMyCourses = async (req, res) => {
  try {
    const professorId = req.user.id;

    const courses = await prisma.course.findMany({
      where: {
        professorId: professorId
      },
      include: {
        _count: {
          select: {
            enrollments: true,
            categories: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

  
    res.json({
      success: true,
      message: 'Cursos obtenidos exitosamente',
      data: courses  // ← Directamente los cursos, sin .courses
    });

  } catch (error) {
    console.error('Error obteniendo cursos:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Obtener estudiantes inscritos en un curso específico

const getCourseStudents = async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user.id;

    // Verificar que el curso pertenece al profesor
    const course = await prisma.course.findFirst({
      where: {
        id: courseId,
        professorId: userId
      }
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Curso no encontrado'
      });
    }

    // Obtener estudiantes inscritos
    const enrollments = await prisma.courseEnrollment.findMany({
      where: { courseId: courseId },
      include: {
        student: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });

    // ✅ Extraer solo los datos del estudiante
    const students = enrollments.map(enrollment => enrollment.student);

    res.json({
      success: true,
      data: {
        course: {
          id: course.id,
          name: course.name
        },
        students: students,  // 🔑 Array de estudiantes
        totalStudents: students.length
      }
    });

  } catch (error) {
    console.error('Error obteniendo estudiantes:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Crear nuevo curso
const createCourse = async (req, res) => {
  try {
    const { name, description, academicTerm } = req.body;
    const professorId = req.user.id;

    // Validaciones
    if (!name || !academicTerm) {
      return res.status(400).json({
        success: false,
        message: 'Nombre y período académico son obligatorios'
      });
    }

    // Generar código de acceso único
    const { generateUniqueCourseCode } = require('../utils/generateCode');
    const accessCode = await generateUniqueCourseCode(prisma);

    // Crear curso
    const course = await prisma.course.create({
      data: {
        name,
        description: description || '',
        academicTerm,
        accessCode,
        professorId,
        isActive: true
      }
    });

    res.status(201).json({
      success: true,
      message: 'Curso creado exitosamente',
      data: {
        course: {
          id: course.id,
          name: course.name,
          description: course.description,
          academicTerm: course.academicTerm,
          accessCode: course.accessCode,
          isActive: course.isActive,
          createdAt: course.createdAt
        }
      }
    });

  } catch (error) {
    console.error('Error creando curso:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Obtener detalles de un curso específico
// Obtener detalles de un curso específico
const getCourseDetails = async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;

    let whereCondition = { id: courseId };

    // Si es profesor, solo puede ver sus propios cursos
    if (userRole === 'PROFESSOR') {
      whereCondition.professorId = userId;
    }

    const course = await prisma.course.findFirst({
      where: whereCondition,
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
            enrollments: true,
            categories: true
          }
        }
      }
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Curso no encontrado'
      });
    }

    // Si es estudiante, verificar que esté inscrito
    if (userRole === 'STUDENT') {
      const enrollment = await prisma.courseEnrollment.findFirst({
        where: {
          courseId: courseId,
          studentId: userId
        }
      });

      if (!enrollment) {
        return res.status(403).json({
          success: false,
          message: 'No tienes acceso a este curso'
        });
      }
    }

    // 🔑 ESTRUCTURA CORREGIDA - Devolver course directamente en data
    res.json({
      success: true,
      message: 'Detalles del curso obtenidos exitosamente',
      data: {
        course: {  // 🔑 Aquí está el problema - debe ser "course"
          id: course.id,
          name: course.name,
          description: course.description,
          academicTerm: course.academicTerm,
          accessCode: userRole === 'PROFESSOR' ? course.accessCode : undefined,
          isActive: course.isActive,
          createdAt: course.createdAt,
          professor: course.professor,
          _count: {
            enrollments: course._count.enrollments,
            categories: course._count.categories
          }
        }
      }
    });

  } catch (error) {
    console.error('Error obteniendo detalles del curso:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Actualizar curso
const updateCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { name, description, academicTerm, isActive } = req.body;
    const userId = req.user.id;

    // Validaciones
    if (!name || !academicTerm) {
      return res.status(400).json({
        success: false,
        message: 'Nombre y período académico son obligatorios'
      });
    }

    // Verificar que el curso existe y pertenece al profesor
    const course = await prisma.course.findFirst({
      where: {
        id: courseId,
        professorId: userId
      }
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Curso no encontrado o no tienes permiso para editarlo'
      });
    }

    // Actualizar curso
    const updatedCourse = await prisma.course.update({
      where: { id: courseId },
      data: {
        name,
        description: description || '',
        academicTerm,
        isActive: isActive !== undefined ? isActive : course.isActive
      }
    });

    res.json({
      success: true,
      message: 'Curso actualizado exitosamente',
      data: updatedCourse
    });

  } catch (error) {
    console.error('Error actualizando curso:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error.message
    });
  }
};

// Regenerar código de acceso
const regenerateAccessCode = async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user.id;

    // Verificar que el curso existe y pertenece al profesor
    const course = await prisma.course.findFirst({
      where: {
        id: courseId,
        professorId: userId
      }
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Curso no encontrado o no tienes permiso'
      });
    }

    // Generar nuevo código único
    const { generateUniqueCourseCode } = require('../utils/generateCode');
    const newAccessCode = await generateUniqueCourseCode(prisma);

    // Actualizar el curso con el nuevo código
    const updatedCourse = await prisma.course.update({
      where: { id: courseId },
      data: {
        accessCode: newAccessCode
      }
    });

    res.json({
      success: true,
      message: 'Código de acceso regenerado exitosamente',
      data: {
        accessCode: updatedCourse.accessCode,
        oldAccessCode: course.accessCode
      }
    });

  } catch (error) {
    console.error('Error regenerando código:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error.message
    });
  }
};

// Eliminar curso
const deleteCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user.id;

    // Verificar que el curso existe y pertenece al profesor
    const course = await prisma.course.findFirst({
      where: {
        id: courseId,
        professorId: userId
      }
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Curso no encontrado o no tienes permiso para eliminarlo'
      });
    }

    // Eliminar curso (Prisma eliminará automáticamente las relaciones en cascada)
    await prisma.course.delete({
      where: { id: courseId }
    });

    res.json({
      success: true,
      message: 'Curso eliminado exitosamente'
    });

  } catch (error) {
    console.error('Error eliminando curso:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error.message
    });
  }
};

// Buscar estudiantes disponibles para agregar al curso
// Buscar estudiantes disponibles para agregar al curso
const searchStudentsToAdd = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { search } = req.query;
    const userId = req.user.id;

    // Verificar que el curso pertenece al profesor
    const course = await prisma.course.findFirst({
      where: {
        id: courseId,
        professorId: userId
      }
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Curso no encontrado'
      });
    }

    // Obtener IDs de estudiantes ya inscritos
    const enrolledStudents = await prisma.courseEnrollment.findMany({
      where: { courseId: courseId },
      select: { studentId: true }
    });

    const enrolledIds = enrolledStudents.map(e => e.studentId);

    // Buscar estudiantes que NO estén inscritos
    // ← CAMBIO: Sin mode: 'insensitive' para compatibilidad con SQLite
    const searchTerm = search || '';
    
    const students = await prisma.user.findMany({
      where: {
        role: 'STUDENT',
        id: { notIn: enrolledIds },
        OR: [
          { name: { contains: searchTerm } },      // ← Sin mode
          { email: { contains: searchTerm } }      // ← Sin mode
        ]
      },
      select: {
        id: true,
        name: true,
        email: true
      },
      take: 10
    });

    // Filtro adicional en JavaScript para búsqueda case-insensitive
    const filteredStudents = students.filter(student => {
      const searchLower = searchTerm.toLowerCase();
      return (
        student.name.toLowerCase().includes(searchLower) ||
        student.email.toLowerCase().includes(searchLower)
      );
    });

    res.json({
      success: true,
      data: filteredStudents
    });

  } catch (error) {
    console.error('Error buscando estudiantes:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Agregar estudiante al curso
const addStudentToCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { studentId } = req.body;
    const userId = req.user.id;

    // Verificar que el curso pertenece al profesor
    const course = await prisma.course.findFirst({
      where: {
        id: courseId,
        professorId: userId
      }
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Curso no encontrado'
      });
    }

    // Verificar que el estudiante existe
    const student = await prisma.user.findFirst({
      where: {
        id: studentId,
        role: 'STUDENT'
      }
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Estudiante no encontrado'
      });
    }

    // Verificar que no esté ya inscrito
    const existingEnrollment = await prisma.courseEnrollment.findFirst({
      where: {
        courseId: courseId,
        studentId: studentId
      }
    });

    if (existingEnrollment) {
      return res.status(400).json({
        success: false,
        message: 'El estudiante ya está inscrito en este curso'
      });
    }

    // Crear inscripción
    await prisma.courseEnrollment.create({
      data: {
        courseId: courseId,
        studentId: studentId
      }
    });

    res.json({
      success: true,
      message: `${student.name} agregado exitosamente al curso`,
      data: {
        student: {
          id: student.id,
          name: student.name,
          email: student.email
        }
      }
    });

  } catch (error) {
    console.error('Error agregando estudiante:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Eliminar estudiante del curso
const removeStudentFromCourse = async (req, res) => {
  try {
    const { courseId, studentId } = req.params;
    const userId = req.user.id;

    // Verificar que el curso pertenece al profesor
    const course = await prisma.course.findFirst({
      where: {
        id: courseId,
        professorId: userId
      }
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Curso no encontrado o no tienes permiso'
      });
    }

    // Verificar que el estudiante está inscrito
    const enrollment = await prisma.courseEnrollment.findFirst({
      where: {
        courseId: courseId,
        studentId: studentId
      },
      include: {
        student: {
          select: {
            name: true,
            email: true
          }
        }
      }
    });

    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: 'El estudiante no está inscrito en este curso'
      });
    }

    // Eliminar inscripción
    await prisma.courseEnrollment.delete({
      where: {
        id: enrollment.id
      }
    });

    res.json({
      success: true,
      message: `${enrollment.student.name} ha sido removido del curso exitosamente`
    });

  } catch (error) {
    console.error('Error eliminando estudiante del curso:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error.message
    });
  }
};
module.exports = {
  getMyCourses,
  getCourseStudents,
  createCourse,
  getCourseDetails,
  updateCourse,    
  deleteCourse,
  regenerateAccessCode,
  searchStudentsToAdd,    // ← NUEVO
  addStudentToCourse,
  removeStudentFromCourse      
};