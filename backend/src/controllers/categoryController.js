const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Crear nueva categoría
const createCategory = async (req, res) => {
  try {
    const { name, icon, color } = req.body;
    const { courseId } = req.params;
    const professorId = req.user.id;

    // Validaciones
    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'El nombre de la categoría es obligatorio'
      });
    }

    // Verificar que el curso pertenece al profesor
    const course = await prisma.course.findFirst({
      where: {
        id: courseId,
        professorId: professorId
      }
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Curso no encontrado o no tienes permisos'
      });
    }

    // Verificar que no exista una categoría con el mismo nombre en el curso
    const existingCategory = await prisma.category.findFirst({
      where: {
        courseId: courseId,
        name: name
      }
    });

    if (existingCategory) {
      return res.status(400).json({
        success: false,
        message: 'Ya existe una categoría con ese nombre en este curso'
      });
    }

    // Crear categoría
    const category = await prisma.category.create({
      data: {
        name,
        icon: icon || 'folder',
        color: color || '#3B82F6',
        courseId
      }
    });

    res.status(201).json({
      success: true,
      message: 'Categoría creada exitosamente',
      data: {
        category: {
          id: category.id,
          name: category.name,
          icon: category.icon,
          color: category.color,
          courseId: category.courseId
        }
      }
    });

  } catch (error) {
    console.error('Error creando categoría:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Obtener categorías de un curso
const getCourseCategories = async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;

    // Verificar acceso al curso
    let hasAccess = false;

    if (userRole === 'PROFESSOR') {
      const course = await prisma.course.findFirst({
        where: {
          id: courseId,
          professorId: userId
        }
      });
      hasAccess = !!course;
    } else {
      const enrollment = await prisma.courseEnrollment.findFirst({
        where: {
          courseId: courseId,
          studentId: userId
        }
      });
      hasAccess = !!enrollment;
    }

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: 'No tienes acceso a este curso'
      });
    }

    // 🔥 Obtener categorías con conteo de archivos Y enlaces
    const categories = await prisma.category.findMany({
      where: {
        courseId: courseId
      },
      include: {
        _count: {
          select: {
            files: true,
            externalLinks: true  // 🆕 Agregar contador de enlaces
          }
        }
      },
      orderBy: {
        name: 'asc'
      }
    });

    res.json({
      success: true,
      message: 'Categorías obtenidas exitosamente',
      data: {
        categories: categories.map(category => ({
          id: category.id,
          name: category.name,
          icon: category.icon,
          color: category.color,
          filesCount: category._count.files,
          linksCount: category._count.externalLinks  // 🆕 Agregar contador de enlaces
        }))
      }
    });

  } catch (error) {
    console.error('Error obteniendo categorías:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};
// Actualizar categoría
const updateCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;
    const { name, icon, color } = req.body;
    const professorId = req.user.id;

    // Verificar que la categoría pertenece a un curso del profesor
    const category = await prisma.category.findFirst({
      where: {
        id: categoryId,
        course: {
          professorId: professorId
        }
      },
      include: {
        course: true
      }
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Categoría no encontrada o no tienes permisos'
      });
    }

    // Si se cambia el nombre, verificar que no exista otra con el mismo nombre
    if (name && name !== category.name) {
      const existingCategory = await prisma.category.findFirst({
        where: {
          courseId: category.courseId,
          name: name,
          id: { not: categoryId }
        }
      });

      if (existingCategory) {
        return res.status(400).json({
          success: false,
          message: 'Ya existe una categoría con ese nombre en este curso'
        });
      }
    }

    // Actualizar categoría
    const updatedCategory = await prisma.category.update({
      where: { id: categoryId },
      data: {
        ...(name && { name }),
        ...(icon && { icon }),
        ...(color && { color })
      }
    });

    res.json({
      success: true,
      message: 'Categoría actualizada exitosamente',
      data: {
        category: {
          id: updatedCategory.id,
          name: updatedCategory.name,
          icon: updatedCategory.icon,
          color: updatedCategory.color
        }
      }
    });

  } catch (error) {
    console.error('Error actualizando categoría:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Eliminar categoría
const deleteCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;
    const professorId = req.user.id;

    // Verificar que la categoría pertenece a un curso del profesor
    const category = await prisma.category.findFirst({
      where: {
        id: categoryId,
        course: {
          professorId: professorId
        }
      },
      include: {
        _count: {
          select: {
            files: true
          }
        }
      }
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Categoría no encontrada o no tienes permisos'
      });
    }

    // Verificar si tiene archivos asociados
    if (category._count.files > 0) {
      return res.status(400).json({
        success: false,
        message: `No se puede eliminar la categoría porque tiene ${category._count.files} archivo(s) asociado(s)`
      });
    }

    // Eliminar categoría
    await prisma.category.delete({
      where: { id: categoryId }
    });

    res.json({
      success: true,
      message: 'Categoría eliminada exitosamente'
    });

  } catch (error) {
    console.error('Error eliminando categoría:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Obtener detalles de una categoría específica
const getCategoryDetails = async (req, res) => {
  try {
    const { categoryId } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;

    // Obtener categoría con archivos y enlaces
    const category = await prisma.category.findUnique({
      where: { id: categoryId },
      include: {
        course: {
          select: {
            id: true,
            name: true,
            professorId: true
          }
        },
        files: {
          select: {
            id: true,
            title: true,
            description: true,
            filename: true,
            fileType: true,
            fileUrl: true,
            fileSize: true,        // ← Nombre correcto
            mimeType: true,
            downloadCount: true,    // ← Nombre correcto
            createdAt: true
          },
          orderBy: {
            createdAt: 'desc'
          }
        },
        externalLinks: {
          select: {
            id: true,
            title: true,
            description: true,
            url: true,
            thumbnail: true,
            clicks: true,
            createdAt: true
          },
          orderBy: {
            createdAt: 'desc'
          }
        },
        _count: {
          select: {
            files: true,
            externalLinks: true
          }
        }
      }
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Categoría no encontrada'
      });
    }

    // Verificar acceso
    let hasAccess = false;

    if (userRole === 'PROFESSOR') {
      hasAccess = category.course.professorId === userId;
    } else if (userRole === 'STUDENT') {
      // Verificar inscripción del estudiante
      const enrollment = await prisma.courseEnrollment.findFirst({
        where: {
          courseId: category.course.id,
          studentId: userId
        }
      });
      hasAccess = !!enrollment;
    }

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: 'No tienes acceso a esta categoría'
      });
    }

    res.json({
      success: true,
      message: 'Detalles de categoría obtenidos exitosamente',
      data: {
        category: {
          id: category.id,
          name: category.name,
          icon: category.icon,
          color: category.color,
          courseId: category.course.id,
          course: category.course,
          files: category.files,
          externalLinks: category.externalLinks,
          _count: category._count
        }
      }
    });

  } catch (error) {
    console.error('Error obteniendo detalles de categoría:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error.message
    });
  }
};
module.exports = {
  createCategory,
  getCourseCategories,
  updateCategory,
  deleteCategory,
  getCategoryDetails
};