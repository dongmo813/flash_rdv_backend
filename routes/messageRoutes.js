const express = require('express');
const router = express.Router();
const messageController = require('../controllers/messsageCont');
const { authMiddleware } = require('../middleware/authMiddleware');

// Créer un message
router.post('/', authMiddleware, messageController.envoyerMessage);

// Lire les messages d'un salon (RDV)
router.get('/salon/:rdvId', authMiddleware, messageController.listerMessagesParRDV);

// Modifier un message
router.put('/:id', authMiddleware, messageController.modifierMessage);

// Supprimer un message
router.delete('/:id', authMiddleware, messageController.supprimerMessage);

module.exports = router;