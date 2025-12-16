const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    // 🔑 MODIFICACIÓN: Aceptar token desde header O query params
    const token = authHeader?.split(' ')[1] || req.query.token;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Token de acceso requerido'
      });
    }

    // Verificar token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'tu-clave-secreta-super-segura');

    // Buscar usuario en la base de datos
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true
      }
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Token inválido - Usuario no encontrado'
      });
    }

    // Adjuntar información del usuario a la request
    req.user = user;
    req.userId = user.id;
    req.userRole = user.role;
    next();

  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expirado'
      });
    }
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Token inválido'
      });
    }

    console.error('Error en middleware de autenticación:', error);
    return res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Middleware para verificar rol de profesor
const requireProfessor = (req, res, next) => {
  if (req.user.role !== 'PROFESSOR') {
    return res.status(403).json({
      success: false,
      message: 'Acceso denegado - Se requieren privilegios de profesor'
    });
  }
  next();
};

// Middleware para verificar rol de estudiante
const requireStudent = (req, res, next) => {
  if (req.user.role !== 'STUDENT') {
    return res.status(403).json({
      success: false,
      message: 'Acceso denegado - Se requieren privilegios de estudiante'
    });
  }
  next();
};

const requireAuthenticated = (req, res, next) => {
  if (!['PROFESSOR', 'STUDENT'].includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: 'Rol de usuario inválido'
    });
  }
  next();
};

// Alias para mantener compatibilidad
const authenticate = authenticateToken;
const isProfessor = requireProfessor;
const isStudent = requireStudent;

module.exports = {
  authenticateToken,
  requireProfessor,
  requireStudent,
  requireAuthenticated,
  // Exportar alias
  authenticate,
  isProfessor,
  isStudent
};
