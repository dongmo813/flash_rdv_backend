const express = require('express');
const router = express.Router();
const authController = require('../controllers/authCont');
const { authMiddleware } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMidlleware'); 

router.post('/inscription', authController.inscription);

router.post('/connexion', authController.connexion);

router.post('/deconnexion', authMiddleware, authController.deconnexion);

router.put('/modifier-profil', authMiddleware, upload.single('photo'), authController.modifierProfil);

// Route pour récupérer les infos du profil
router.get('/profil', authMiddleware, authController.getProfil);

module.exports = router;