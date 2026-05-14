const { Service, Utilisateur } = require('../models/index');

// 1. CRÉER un service (Seul le prestataire)
exports.creerService = async (req, res) => {
    try {
        const { nom, description, prix_base } = req.body;
        
        // req.user.id est récupéré via le authMiddleware
        const nouveauService = await Service.create({
            nom,
            description,
            prix_base,
            prestataire_id: req.user.id 
        });

        res.status(201).json({ message: "Service créé avec succès", service: nouveauService });
    } catch (error) {
        res.status(500).json({ message: "Erreur lors de la création", error: error.message });
    }
};

// 2. LIRE tous les services (Accessible à tous, clients et prestataires)
exports.getAllServices = async (req, res) => {
    try {
        const services = await Service.findAll({
            include: [
                {
                    model: Utilisateur,
                    as: 'Prestataire', // Cet alias doit être IDENTIQUE à celui de index.js
                    attributes: ['id', 'nom', 'email'] 
                }
            ]
        });
        res.json(services);
    } catch (error) {
        console.error("Erreur:", error);
        res.status(500).json({ 
            message: "Erreur lors de la récupération des services",
            error: error.message 
        });
    }
};

// 3. LIRE les services d'un prestataire spécifique (utile pour le profil du salon)
exports.listerMesServices = async (req, res) => {
    try {
        const services = await Service.findAll({ where: { prestataire_id: req.user.id } });
        res.json(services);
    } catch (error) {
        res.status(500).json({ message: "Erreur", error: error.message });
    }
};

// 4. MODIFIER un service (Seul le propriétaire du service)
exports.modifierService = async (req, res) => {
    try {
        const { id } = req.params;
        const service = await Service.findByPk(id);

        if (!service) return res.status(404).json({ message: "Service non trouvé" });
        
        // Vérification de sécurité : est-ce bien le service de ce prestataire ?
        if (service.prestataire_id !== req.user.id) {
            return res.status(403).json({ message: "Vous n'êtes pas autorisé à modifier ce service" });
        }

        await service.update(req.body);
        res.json({ message: "Service mis à jour", service });
    } catch (error) {
        res.status(500).json({ message: "Erreur lors de la modification", error: error.message });
    }
};

// 5. SUPPRIMER un service
exports.supprimerService = async (req, res) => {
    try {
        const { id } = req.params;
        const service = await Service.findByPk(id);

        if (!service) return res.status(404).json({ message: "Service non trouvé" });

        if (service.prestataire_id !== req.user.id) {
            return res.status(403).json({ message: "Action interdite" });
        }

        await service.destroy();
        res.json({ message: "Service supprimé avec succès" });
    } catch (error) {
        res.status(500).json({ message: "Erreur lors de la suppression", error: error.message });
    }
};