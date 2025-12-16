const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { authenticateToken } = require('../middleware/auth');  // 🔥 SOLO UNA VEZ
const {
  registerProfessor, 
  login, 
  registerStudent,
  requestPasswordReset,
  verifyResetToken,
  resetPassword,
  changePassword
} = require('../controllers/authController');



// POST /api/auth/register - Registro de profesor
router.post('/register', registerProfessor);

// POST /api/auth/login - Login para profesor y estudiante
router.post('/login', login);

// POST /api/auth/register-student - Registro de estudiante
router.post('/register-student', registerStudent);

// POST /api/auth/forgot-password - Solicitar código de recuperación
router.post('/forgot-password', requestPasswordReset);

// POST /api/auth/verify-reset-token - Verificar código de recuperación
router.post('/verify-reset-token', verifyResetToken);

// POST /api/auth/reset-password - Restablecer contraseña con código
router.post('/reset-password', resetPassword);

// ============================================
// 🔒 RUTAS PROTEGIDAS (requieren autenticación)
// ============================================

// POST /api/auth/change-password - Cambiar contraseña
router.post('/change-password', authenticateToken, changePassword);

// GET /api/auth/me - Obtener información del usuario autenticado
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id || req.userId;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true
      }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }

    res.json({
      success: true,
      data: {
        user
      }
    });

  } catch (error) {
    console.error('Error obteniendo usuario:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener usuario'
    });
  }
});

// PUT /api/auth/me - Actualizar perfil (nombre y email)
router.put('/me', authenticateToken, async (req, res) => {
  try {
    const { name, email } = req.body;
    const userId = req.user.id || req.userId;

    if (!name || !email) {
      return res.status(400).json({
        success: false,
        message: 'Nombre y email son obligatorios'
      });
    }

    // Verificar si el email ya existe (en otro usuario)
    const existingUser = await prisma.user.findFirst({
      where: {
        email: email,
        NOT: { id: userId }
      }
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'El email ya está en uso'
      });
    }

    // Actualizar usuario
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { name, email },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true
      }
    });

    res.json({
      success: true,
      message: 'Perfil actualizado exitosamente',
      data: {
        user: updatedUser
      }
    });

  } catch (error) {
    console.error('Error actualizando perfil:', error);
    res.status(500).json({
      success: false,
      message: 'Error al actualizar perfil'
    });
  }
});

module.exports = router;
