const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { authenticate, isProfessor } = require('../middleware/auth');
const upload = require('../middleware/upload');
const {
  uploadFile,
  uploadMultipleFiles,
  getFilesByCategory,
  getFileById,
  deleteFile,
  updateFile
} = require('../controllers/fileController');

// Subir archivo (solo profesores)
router.post('/upload', authenticate, isProfessor, upload.single('file'), uploadFile);

router.post('/upload-multiple', authenticate, isProfessor, upload.array('files', 10), uploadMultipleFiles);

// Obtener archivos de una categoría (profesores y estudiantes inscritos)
router.get('/category/:categoryId', authenticate, getFilesByCategory);

// Obtener detalles de un archivo específico
router.get('/:fileId', authenticate, getFileById);

// Actualizar información del archivo (solo profesores)
router.put('/:fileId', authenticate, isProfessor, updateFile);

// Eliminar archivo (solo profesores)
router.delete('/:fileId', authenticate, isProfessor, deleteFile);


router.get('/:fileId/download', authenticate, async (req, res) => {
  try {
    const { fileId } = req.params;
    const userId = req.user.id || req.user.userId;
    const userRole = req.user.role;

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
      return res.status(404).json({
        success: false,
        message: 'Archivo no encontrado'
      });
    }

    // Verificar permisos
    if (userRole === 'STUDENT') {
      const enrollment = await prisma.courseEnrollment.findFirst({
        where: {
          courseId: file.category.courseId,
          studentId: userId
        }
      });

      if (!enrollment) {
        return res.status(403).json({
          success: false,
          message: 'No tienes acceso a este archivo'
        });
      }
    } else if (userRole === 'PROFESSOR') {
      if (file.category.course.professorId !== userId) {
        return res.status(403).json({
          success: false,
          message: 'No tienes acceso a este archivo'
        });
      }
    }

    let downloadUrl = file.fileUrl;
    
    console.log('📥 URL original:', downloadUrl);
    
    // 🔑 MANEJO CORRECTO PARA TODAS LAS VARIANTES DE CLOUDINARY
    if (downloadUrl.includes('cloudinary.com')) {
      // Buscar el patrón /upload/ (puede ser /raw/upload/ o /image/upload/ o /video/upload/)
      const uploadIndex = downloadUrl.indexOf('/upload/');
      
      if (uploadIndex !== -1) {
        // Extraer la parte antes y después de /upload/
        const beforeUpload = downloadUrl.substring(0, uploadIndex);
        const afterUpload = downloadUrl.substring(uploadIndex + 8); // +8 para saltar '/upload/'
        
        // Reconstruir con fl_attachment
        downloadUrl = `${beforeUpload}/upload/fl_attachment/${afterUpload}`;
        
        console.log('📥 URL modificada:', downloadUrl);
      }
    }

    // Incrementar contador
    await prisma.file.update({
      where: { id: fileId },
      data: {
        downloadCount: { increment: 1 }
      }
    });

    console.log('📥 Redirigiendo a:', downloadUrl);
    
    // Redirigir directamente a Cloudinary
    res.redirect(downloadUrl);

  } catch (error) {
    console.error('❌ Error en descarga:', error);
    res.status(500).json({
      success: false,
      message: 'Error al descargar el archivo'
    });
  }
});


module.exports = router;
