const express = require('express');
const router = express.Router();
const { authenticate, isProfessor } = require('../middleware/auth');
const {
  createExternalLink,
  getLinksByCategory,
  getLinkById,
  updateLink,
  deleteLink
} = require('../controllers/externalLinkController');

// Crear enlace externo (solo profesores)
router.post('/', authenticate, isProfessor, createExternalLink);

// Obtener enlaces de una categoría (profesores y estudiantes inscritos)
router.get('/category/:categoryId', authenticate, getLinksByCategory);

// Obtener detalles de un enlace específico
router.get('/:linkId', authenticate, getLinkById);

// Actualizar enlace (solo profesores)
router.put('/:linkId', authenticate, isProfessor, updateLink);

// Eliminar enlace (solo profesores)
router.delete('/:linkId', authenticate, isProfessor, deleteLink);

module.exports = router;