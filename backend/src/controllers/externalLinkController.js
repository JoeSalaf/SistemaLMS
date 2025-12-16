const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Función auxiliar para extraer video ID de URL de YouTube
const extractYouTubeVideoId = (url) => {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
    /^([a-zA-Z0-9_-]{11})$/ // ID directo
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) {
      return match[1];
    }
  }
  return null;
};

// Función para generar URL de thumbnail de YouTube
const getYouTubeThumbnail = (videoId) => {
  return `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
};

// Crear enlace externo
const createExternalLink = async (req, res) => {
  try {
    const { categoryId, title, description, url } = req.body;

    // Validaciones
    if (!categoryId) {
      return res.status(400).json({ error: 'El ID de categoría es requerido' });
    }

    if (!url) {
      return res.status(400).json({ error: 'La URL es requerida' });
    }

    if (!title) {
      return res.status(400).json({ error: 'El título es requerido' });
    }

    // Verificar que la categoría existe y pertenece a un curso del profesor
    const category = await prisma.category.findUnique({
      where: { id: categoryId },
      include: {
        course: true
      }
    });

    if (!category) {
      return res.status(404).json({ error: 'Categoría no encontrada' });
    }

    // Verificar que el profesor es dueño del curso
    if (category.course.professorId !== req.userId) {
      return res.status(403).json({ error: 'No tienes permiso para agregar enlaces a esta categoría' });
    }

    // Extraer video ID y generar thumbnail
    const videoId = extractYouTubeVideoId(url);
    let thumbnail = null;
    
    if (videoId) {
      thumbnail = getYouTubeThumbnail(videoId);
    }

    // Crear el enlace externo
    const newLink = await prisma.externalLink.create({
      data: {
        title: title,
        description: description || null,
        url: url,
        thumbnail: thumbnail,
        categoryId: categoryId,
        courseId: category.courseId
      },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            courseId: true
          }
        }
      }
    });

    res.status(201).json({
      message: 'Enlace externo creado exitosamente',
      link: newLink
    });

  } catch (error) {
    console.error('Error al crear enlace externo:', error);
    res.status(500).json({ error: 'Error al crear enlace externo', details: error.message });
  }
};

// Obtener enlaces de una categoría
const getLinksByCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;

    // Verificar que la categoría existe
    const category = await prisma.category.findUnique({
      where: { id: categoryId },
      include: {
        course: true
      }
    });

    if (!category) {
      return res.status(404).json({ error: 'Categoría no encontrada' });
    }

    // Verificar permisos
    if (req.userRole === 'PROFESSOR') {
      if (category.course.professorId !== req.userId) {
        return res.status(403).json({ error: 'No tienes permiso para ver estos enlaces' });
      }
    } else if (req.userRole === 'STUDENT') {
      const enrollment = await prisma.courseEnrollment.findFirst({
        where: {
          studentId: req.userId,
          courseId: category.courseId
        }
      });

      if (!enrollment) {
        return res.status(403).json({ error: 'No estás inscrito en este curso' });
      }
    }

    // Obtener enlaces
    const links = await prisma.externalLink.findMany({
      where: { categoryId: categoryId },
      orderBy: { createdAt: 'desc' }
    });

    res.json({
      message: 'Enlaces obtenidos exitosamente',
      links: links
    });

  } catch (error) {
    console.error('Error al obtener enlaces:', error);
    res.status(500).json({ error: 'Error al obtener enlaces', details: error.message });
  }
};

// Obtener detalles de un enlace
const getLinkById = async (req, res) => {
  try {
    const { linkId } = req.params;

    const link = await prisma.externalLink.findUnique({
      where: { id: linkId },
      include: {
        category: {
          include: {
            course: true
          }
        }
      }
    });

    if (!link) {
      return res.status(404).json({ error: 'Enlace no encontrado' });
    }

    // Verificar permisos
    if (req.userRole === 'PROFESSOR') {
      if (link.category.course.professorId !== req.userId) {
        return res.status(403).json({ error: 'No tienes permiso para ver este enlace' });
      }
    } else if (req.userRole === 'STUDENT') {
      const enrollment = await prisma.courseEnrollment.findFirst({
        where: {
          studentId: req.userId,
          courseId: link.courseId
        }
      });

      if (!enrollment) {
        return res.status(403).json({ error: 'No estás inscrito en este curso' });
      }

      // Incrementar contador de clicks solo para estudiantes
      await prisma.externalLink.update({
        where: { id: linkId },
        data: {
          clicks: {
            increment: 1
          }
        }
      });
    }

    res.json({
      message: 'Enlace obtenido exitosamente',
      link: link
    });

  } catch (error) {
    console.error('Error al obtener enlace:', error);
    res.status(500).json({ error: 'Error al obtener enlace', details: error.message });
  }
};

// Actualizar enlace
const updateLink = async (req, res) => {
  try {
    const { linkId } = req.params;
    const { title, description, url } = req.body;

    // Buscar el enlace
    const link = await prisma.externalLink.findUnique({
      where: { id: linkId },
      include: {
        category: {
          include: {
            course: true
          }
        }
      }
    });

    if (!link) {
      return res.status(404).json({ error: 'Enlace no encontrado' });
    }

    // Verificar permisos
    if (link.category.course.professorId !== req.userId) {
      return res.status(403).json({ error: 'No tienes permiso para actualizar este enlace' });
    }

    // Si se actualiza la URL, regenerar thumbnail
    let thumbnail = link.thumbnail;
    if (url && url !== link.url) {
      const videoId = extractYouTubeVideoId(url);
      if (videoId) {
        thumbnail = getYouTubeThumbnail(videoId);
      }
    }

    // Actualizar
    const updatedLink = await prisma.externalLink.update({
      where: { id: linkId },
      data: {
        title: title || link.title,
        description: description !== undefined ? description : link.description,
        url: url || link.url,
        thumbnail: thumbnail
      }
    });

    res.json({
      message: 'Enlace actualizado exitosamente',
      link: updatedLink
    });

  } catch (error) {
    console.error('Error al actualizar enlace:', error);
    res.status(500).json({ error: 'Error al actualizar enlace', details: error.message });
  }
};

// Eliminar enlace
const deleteLink = async (req, res) => {
  try {
    const { linkId } = req.params;

    // Buscar el enlace
    const link = await prisma.externalLink.findUnique({
      where: { id: linkId },
      include: {
        category: {
          include: {
            course: true
          }
        }
      }
    });

    if (!link) {
      return res.status(404).json({ error: 'Enlace no encontrado' });
    }

    // Verificar permisos
    if (link.category.course.professorId !== req.userId) {
      return res.status(403).json({ error: 'No tienes permiso para eliminar este enlace' });
    }

    // Eliminar
    await prisma.externalLink.delete({
      where: { id: linkId }
    });

    res.json({
      message: 'Enlace eliminado exitosamente'
    });

  } catch (error) {
    console.error('Error al eliminar enlace:', error);
    res.status(500).json({ error: 'Error al eliminar enlace', details: error.message });
  }
};

module.exports = {
  createExternalLink,
  getLinksByCategory,
  getLinkById,
  updateLink,
  deleteLink
};