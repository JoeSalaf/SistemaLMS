const multer = require('multer');

// Configurar almacenamiento en memoria (para después subir a Cloudinary)
const storage = multer.memoryStorage();

// Validación de archivos
const fileFilter = (req, file, cb) => {
  // Tipos de archivo permitidos
  const allowedMimeTypes = [
    'application/pdf',
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/gif',
    'video/mp4',
    'video/avi',
    'video/quicktime'
  ];

  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Tipo de archivo no permitido. Solo se permiten: PDF, imágenes (JPG, PNG, GIF) y videos (MP4, AVI, MOV)'), false);
  }
};

// Configurar multer
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024 // Límite de 50MB
  }
});

module.exports = upload;