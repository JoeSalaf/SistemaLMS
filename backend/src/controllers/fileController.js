const { PrismaClient } = require('@prisma/client');
const { uploadToCloudinary, deleteFromCloudinary, getPreviewUrl } = require('../config/cloudinary');

const prisma = new PrismaClient();


// Subir múltiples archivos
const uploadMultipleFiles = async (req, res) => {
    try {
      const { categoryId, commonDescription } = req.body;
      const files = req.files; // Array de archivos
  
      // Validaciones
      if (!files || files.length === 0) {
        return res.status(400).json({ error: 'No se proporcionaron archivos' });
      }
  
      if (!categoryId) {
        return res.status(400).json({ error: 'El ID de categoría es requerido' });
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
        return res.status(403).json({ error: 'No tienes permiso para subir archivos a esta categoría' });
      }
  
      const folder = `lms/${category.course.id}/${categoryId}`;
      const uploadedFiles = [];
      const errors = [];
  
      // Procesar cada archivo
      for (const file of files) {
        try {
          // Determinar el tipo de recurso para Cloudinary
          let resourceType = 'auto';
          if (file.mimetype.startsWith('video/')) {
            resourceType = 'video';
          } else if (file.mimetype.startsWith('image/')) {
            resourceType = 'image';
          } else if (file.mimetype === 'application/pdf') {
            resourceType = 'raw';
          }
  
          // Subir archivo a Cloudinary
          const cloudinaryResult = await uploadToCloudinary(file.buffer, folder, resourceType);
  
          // Determinar el tipo de archivo para la BD
          let fileType = 'OTHER';
          if (file.mimetype === 'application/pdf') {
            fileType = 'PDF';
          } else if (file.mimetype.startsWith('image/')) {
            fileType = 'IMAGE';
          } else if (file.mimetype.startsWith('video/')) {
            fileType = 'VIDEO';
          }
  
          // Guardar información del archivo en la base de datos
          const newFile = await prisma.file.create({
            data: {
              title: file.originalname,
              description: commonDescription || null,
              filename: file.originalname,
              fileType: fileType,
              fileUrl: cloudinaryResult.secure_url,
              cloudinaryPublicId: cloudinaryResult.public_id,
              fileSize: file.size,
              mimeType: file.mimetype,
              categoryId: categoryId
            }
          });
  
          uploadedFiles.push(newFile);
  
        } catch (error) {
          console.error(`Error al subir archivo ${file.originalname}:`, error);
          errors.push({
            filename: file.originalname,
            error: error.message
          });
        }
      }
  
      res.status(201).json({
        message: `${uploadedFiles.length} archivo(s) subido(s) exitosamente`,
        uploadedFiles: uploadedFiles,
        totalUploaded: uploadedFiles.length,
        totalFailed: errors.length,
        ...(errors.length > 0 && { errors: errors })
      });
  
    } catch (error) {
      console.error('Error al subir archivos múltiples:', error);
      res.status(500).json({ error: 'Error al subir archivos', details: error.message });
    }
  };
// Subir archivo
// Subir archivo
const uploadFile = async (req, res) => {
  try {
    const { categoryId, title, description } = req.body;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ error: 'No se proporcionó ningún archivo' });
    }

    if (!categoryId) {
      return res.status(400).json({ error: 'El ID de categoría es requerido' });
    }

    const category = await prisma.category.findUnique({
      where: { id: categoryId },
      include: {
        course: true
      }
    });

    if (!category) {
      return res.status(404).json({ error: 'Categoría no encontrada' });
    }

    if (category.course.professorId !== req.userId) {
      return res.status(403).json({ error: 'No tienes permiso para subir archivos a esta categoría' });
    }

    let resourceType = 'auto';
    if (file.mimetype.startsWith('video/')) {
      resourceType = 'video';
    } else if (file.mimetype.startsWith('image/')) {
      resourceType = 'image';
    } else if (file.mimetype === 'application/pdf') {
      resourceType = 'raw';
    }

    const folder = `lms/${category.course.id}/${categoryId}`;
    const cloudinaryResult = await uploadToCloudinary(file.buffer, folder, resourceType);

    let fileType = 'OTHER';
    if (file.mimetype === 'application/pdf') {
      fileType = 'PDF';
    } else if (file.mimetype.startsWith('image/')) {
      fileType = 'IMAGE';
    } else if (file.mimetype.startsWith('video/')) {
      fileType = 'VIDEO';
    }

    // 🔥 DECODIFICAR CORRECTAMENTE EL NOMBRE DEL ARCHIVO
    let originalFilename = file.originalname;
    
    // Intentar corregir encoding si viene mal codificado
    try {
      // Si Multer lo recibió con encoding incorrecto, decodificar
      const buffer = Buffer.from(originalFilename, 'latin1');
      originalFilename = buffer.toString('utf8');
    } catch (e) {
      // Si falla, usar el original
      console.warn('No se pudo decodificar filename:', e);
    }

    const newFile = await prisma.file.create({
      data: {
        title: title || originalFilename,
        description: description || null,
        filename: originalFilename,  // 🔥 Usar nombre decodificado
        fileType: fileType,
        fileUrl: cloudinaryResult.secure_url,
        cloudinaryPublicId: cloudinaryResult.public_id,
        fileSize: file.size,
        mimeType: file.mimetype,
        categoryId: categoryId
      },
      include: {
        category: {
          include: {
            course: {
              select: {
                id: true,
                name: true,
                academicTerm: true
              }
            }
          }
        }
      }
    });

    res.status(201).json({
      message: 'Archivo subido exitosamente',
      file: newFile
    });

  } catch (error) {
    console.error('Error al subir archivo:', error);
    res.status(500).json({ error: 'Error al subir archivo', details: error.message });
  }
};

// Obtener archivos de una categoría
const getFilesByCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;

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
        return res.status(403).json({ error: 'No tienes permiso para ver estos archivos' });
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

    const files = await prisma.file.findMany({
      where: { categoryId: categoryId },
      orderBy: { createdAt: 'desc' }
    });

    // 🆕 Agregar previewUrl a cada archivo
    const filesWithUrls = files.map(file => {
      let resourceType = 'image';
      if (file.fileType === 'VIDEO') resourceType = 'video';
      if (file.fileType === 'PDF') resourceType = 'raw';
      
      return {
        ...file,
        previewUrl: getPreviewUrl(file.cloudinaryPublicId, resourceType), // 🆕 URL para VER
        // fileUrl se mantiene igual para DESCARGAR
      };
    });

    res.json({
      message: 'Archivos obtenidos exitosamente',
      files: filesWithUrls
    });

  } catch (error) {
    console.error('Error al obtener archivos:', error);
    res.status(500).json({ error: 'Error al obtener archivos', details: error.message });
  }
};
// Obtener detalles de un archivo
const getFileById = async (req, res) => {
  try {
    const { fileId } = req.params;

    const file = await prisma.file.findUnique({
      where: { id: fileId },
      include: {
        category: {
          include: {
            course: true
          }
        }
      }
    });

    if (!file) {
      return res.status(404).json({ error: 'Archivo no encontrado' });
    }

    // Verificar permisos
    if (req.userRole === 'PROFESSOR') {
      if (file.category.course.professorId !== req.userId) {
        return res.status(403).json({ error: 'No tienes permiso para ver este archivo' });
      }
    } else if (req.userRole === 'STUDENT') {
      const enrollment = await prisma.courseEnrollment.findFirst({
        where: {
          studentId: req.userId,
          courseId: file.category.courseId
        }
      });

      if (!enrollment) {
        return res.status(403).json({ error: 'No estás inscrito en este curso' });
      }
    }

    // Incrementar contador de descargas
    await prisma.file.update({
      where: { id: fileId },
      data: {
        downloadCount: {
          increment: 1
        }
      }
    });

    res.json({
      message: 'Archivo obtenido exitosamente',
      file: file
    });

  } catch (error) {
    console.error('Error al obtener archivo:', error);
    res.status(500).json({ error: 'Error al obtener archivo', details: error.message });
  }
};

// Eliminar archivo
const deleteFile = async (req, res) => {
  try {
    const { fileId } = req.params;

    // Buscar el archivo
    const file = await prisma.file.findUnique({
      where: { id: fileId },
      include: {
        category: {
          include: {
            course: true
          }
        }
      }
    });

    if (!file) {
      return res.status(404).json({ error: 'Archivo no encontrado' });
    }

    // Verificar que el profesor es dueño del curso
    if (file.category.course.professorId !== req.userId) {
      return res.status(403).json({ error: 'No tienes permiso para eliminar este archivo' });
    }

    // Determinar el tipo de recurso para Cloudinary
    let resourceType = 'image';
    if (file.fileType === 'VIDEO') {
      resourceType = 'video';
    } else if (file.fileType === 'PDF') {
      resourceType = 'raw';
    }

    // Eliminar de Cloudinary
    await deleteFromCloudinary(file.cloudinaryPublicId, resourceType);

    // Eliminar de la base de datos
    await prisma.file.delete({
      where: { id: fileId }
    });

    res.json({
      message: 'Archivo eliminado exitosamente'
    });

  } catch (error) {
    console.error('Error al eliminar archivo:', error);
    res.status(500).json({ error: 'Error al eliminar archivo', details: error.message });
  }
};

// Actualizar información del archivo (sin cambiar el archivo físico)
const updateFile = async (req, res) => {
  try {
    const { fileId } = req.params;
    const { title, description } = req.body;

    // Buscar el archivo
    const file = await prisma.file.findUnique({
      where: { id: fileId },
      include: {
        category: {
          include: {
            course: true
          }
        }
      }
    });

    if (!file) {
      return res.status(404).json({ error: 'Archivo no encontrado' });
    }

    // Verificar permisos
    if (file.category.course.professorId !== req.userId) {
      return res.status(403).json({ error: 'No tienes permiso para actualizar este archivo' });
    }

    // Actualizar
    const updatedFile = await prisma.file.update({
      where: { id: fileId },
      data: {
        title: title || file.title,
        description: description !== undefined ? description : file.description
      },
      include: {
        category: true
      }
    });

    res.json({
      message: 'Archivo actualizado exitosamente',
      file: updatedFile
    });

  } catch (error) {
    console.error('Error al actualizar archivo:', error);
    res.status(500).json({ error: 'Error al actualizar archivo', details: error.message });
  }
};

module.exports = {
  uploadFile,
  uploadMultipleFiles,
  getFilesByCategory,
  getFileById,
  deleteFile,
  updateFile
};