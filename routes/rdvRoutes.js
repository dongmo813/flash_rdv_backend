const express = require('express');
const router = express.Router();
const rdvController = require('../controllers/rdvCont');
const { authMiddleware, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMidlleware');

// Route pour créer un RDV (avec upload de photo)
router.post('/', authMiddleware, authorize('client'), upload.single('photo_url'), rdvController.creerRDV);

// Route pour voir ses RDV (Client ou Prestataire)
router.get('/', authMiddleware, rdvController.mesRendezVous);

// Route pour que le prestataire change le statut
router.patch('/:id/statut', authMiddleware, authorize('prestataire'), rdvController.modifierStatut);

// Route pour que le client annule
router.delete('/:id', authMiddleware, authorize('client'), rdvController.annulerRDV);

module.exports = router;