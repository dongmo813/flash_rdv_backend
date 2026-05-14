const { RendezVous, Service, Utilisateur } = require('../models/index');

// 1. CRÉER un rendez-vous (Client)
exports.creerRDV = async (req, res) => {
    try {
        const { service_id, date_heure } = req.body;
        let photo_url = null;

        if (req.file) {
            // On construit l'URL complète pour que le mobile puisse l'afficher
            photo_url = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
        }

        const nouveauRDV = await RendezVous.create({
            client_id: req.user.id,
            service_id,
            date_heure,
            photo_reference_url: photo_url,
            statut: 'en_attente'
        });

        res.status(201).json({ message: "Demande de rendez-vous envoyée", rdv: nouveauRDV });
    } catch (error) {
        res.status(500).json({ message: "Erreur lors de la réservation", error: error.message });
    }
};

exports.mesRendezVous = async (req, res) => {
    try {
        let options = {
            include: [
                { 
                    model: Service, 
                    attributes: ['nom', 'prix_base'],
                },
                { 
                    model: Utilisateur, 
                    attributes: ['nom', 'photo_url'] 
                }
            ],
            where: {}, // Initialise le where
            order: [['date_heure', 'ASC']]
        };

        if (req.user.role === 'prestataire') {
            options.include[0].where = { prestataire_id: req.user.id };
        } else {
            options.where = { client_id: req.user.id };
        }

        const rdvs = await RendezVous.findAll(options);
        res.json(rdvs);
    } catch (error) {
        console.error("Erreur Backend RDV:", error); // Très important pour voir le vrai problème dans le terminal
        res.status(500).json({ message: "Erreur de récupération", error: error.message });
    }
};

// 3. MODIFIER LE STATUT (Prestataire uniquement : Valider/Refuser)
exports.modifierStatut = async (req, res) => {
    try {
        const { id } = req.params;
        const { statut } = req.body; // 'valide', 'annule', 'termine'

        const rdv = await RendezVous.findByPk(id, {
            include: [{ model: Service }]
        });

        if (!rdv) return res.status(404).json({ message: "Rendez-vous non trouvé" });

        // Vérifier que c'est bien le prestataire du service qui modifie
        if (rdv.Service.prestataire_id !== req.user.id) {
            return res.status(403).json({ message: "Non autorisé" });
        }

        await rdv.update({ statut });
        res.json({ message: `Rendez-vous passé au statut : ${statut}`, rdv });
    } catch (error) {
        res.status(500).json({ message: "Erreur", error: error.message });
    }
};

// 4. ANNULER un rendez-vous (Client)
exports.annulerRDV = async (req, res) => {
    try {
        // On cherche le RDV qui appartient bien au client connecté
        const rdv = await RendezVous.findOne({ 
            where: { id: req.params.id, client_id: req.user.id } 
        });
        
        if (!rdv) return res.status(404).json({ message: "Rendez-vous non trouvé" });

        await rdv.update({ statut: 'annule' });
        res.json({ message: "Rendez-vous annulé avec succès" });
    } catch (error) {
        res.status(500).json({ message: "Erreur", error: error.message });
    }
};