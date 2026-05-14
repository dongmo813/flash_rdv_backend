const express = require('express');
const router = express.Router();
const serviceController = require('../controllers/serviceCont');
const { authMiddleware, authorize } = require('../middleware/authMiddleware');

// Routes publiques (le client doit pouvoir voir les services pour réserver)
router.get('/', serviceController.getAllServices);

// Routes protégées (Connexion obligatoire)
router.get('/mes-services', authMiddleware, authorize('prestataire'), serviceController.listerMesServices);

// CRUD réservé aux prestataires
router.post('/', authMiddleware, authorize('prestataire'), serviceController.creerService);
router.put('/:id', authMiddleware, authorize('prestataire'), serviceController.modifierService);
router.delete('/:id', authMiddleware, authorize('prestataire'), serviceController.supprimerService);

module.exports = router;