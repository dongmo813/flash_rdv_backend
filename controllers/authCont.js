const { Utilisateur } = require('../models/index');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const redisClient = require('../config/redis');

// Inscription (Register)
exports.inscription = async (req, res) => {
    try {
        const { nom, email, mot_de_passe, role } = req.body;

        const userExists = await Utilisateur.findOne({ where: { email } });
        if (userExists) {
            return res.status(400).json({ message: "Cet email est déjà utilisé." });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(mot_de_passe, salt);

        const nouvelUtilisateur = await Utilisateur.create({
            nom,
            email,
            mot_de_passe: hashedPassword,
            role: role || 'client' 
        });

        res.status(201).json({ 
            message: "Utilisateur créé avec succès !",
            utilisateur: { id: nouvelUtilisateur.id, nom: nouvelUtilisateur.nom, email: nouvelUtilisateur.email }
        });

    } catch (error) {
        res.status(500).json({ message: "Erreur lors de l'inscription", error: error.message });
    }
};

// Connexion (Login)
exports.connexion = async (req, res) => {
    try {
        const { email, mot_de_passe } = req.body;
        const utilisateur = await Utilisateur.findOne({ where: { email } });

        if (!utilisateur || !(await bcrypt.compare(mot_de_passe, utilisateur.mot_de_passe))) {
            return res.status(401).json({ message: "Identifiants invalides." });
        }

        const token = jwt.sign(
            { id: utilisateur.id, role: utilisateur.role },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        await redisClient.set(`token:${utilisateur.id}`, token, {
            EX: 604800 
        });

        res.json({ token, utilisateur: { id: utilisateur.id, nom: utilisateur.nom, role: utilisateur.role } });
    } catch (error) {
        res.status(500).json({ message: "Erreur connexion", error: error.message });
    }
};

// controllers/authCont.js
exports.modifierProfil = async (req, res) => {
  try {
    const { nom } = req.body;
    
    if (!nom || nom.trim() === '') {
      return res.status(400).json({ message: 'Le nom est requis' });
    }

    const updates = { nom: nom.trim() };
    
    if (req.file) {
      const photoUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
      updates.photo_url = photoUrl;
      console.log('Nouvelle URL photo:', photoUrl);
    }

    const [updated] = await Utilisateur.update(updates, {
      where: { id: req.user.id }
    });

    if (!updated) {
      return res.status(404).json({ message: 'Utilisateur non trouvé' });
    }

    const utilisateurMisAJour = await Utilisateur.findByPk(req.user.id, {
      attributes: { exclude: ['mot_de_passe'] }
    });

    console.log('Profil mis à jour avec succès');
    return res.status(200).json(utilisateurMisAJour);

  } catch (error) {
    console.error('❌ Erreur modification profil:', error);
    
    if (error.message.includes('Type de fichier')) {
      return res.status(400).json({ message: error.message });
    }
    
    res.status(500).json({ 
      message: 'Erreur lors de la modification du profil',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Récupérer le profil de l'utilisateur connecté
exports.getProfil = async (req, res) => {
    try {
        const utilisateur = await Utilisateur.findByPk(req.user.id, {
            attributes: { exclude: ['mot_de_passe'] }
        });
        res.status(200).json(utilisateur);
    } catch (error) {
        res.status(500).json({ message: "Erreur récupération profil", error: error.message });
    }
};

exports.deconnexion = async (req, res) => {
    try {
        await redisClient.del(`token:${req.user.id}`);
        res.status(200).json({ message: "Déconnexion réussie (Session Redis supprimée)." });
    } catch (error) {
        res.status(500).json({ message: "Erreur déconnexion", error: error.message });
    }
};