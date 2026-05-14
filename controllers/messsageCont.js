const { Message, Utilisateur, RendezVous, Service } = require('../models/index');
const { Op } = require('sequelize');

// 1. ENVOYER un message (Temps Réel)
exports.envoyerMessage = async (req, res) => {
    try {
        const { rdv_id, contenu } = req.body;

        // Vérifier si le RDV existe ET inclure le service pour connaître le prestataire
        const rdv = await RendezVous.findByPk(rdv_id, {
            include: [{ model: Service }]
        });

        if (!rdv) return res.status(404).json({ message: "Rendez-vous inexistant" });

        // Vérification de sécurité : l'utilisateur est-il acteur de ce RDV ?
        const estLeClient = rdv.client_id === req.user.id;
        const estLePrestataire = rdv.Service.prestataire_id === req.user.id;

        if (!estLeClient && !estLePrestataire) {
            return res.status(403).json({ message: "Vous ne participez pas à ce rendez-vous" });
        }

        // Création du message en base de données
        const nouveauMessage = await Message.create({
            rdv_id,
            expediteur_id: req.user.id,
            contenu,
            est_lu: false
        });

        // Récupérer le message avec les infos de l'expéditeur pour le socket
        const messageComplet = await Message.findByPk(nouveauMessage.id, {
            include: [{ 
                model: Utilisateur, 
                attributes: ['nom', 'photo_url', 'role'] 
            }]
        });

        // --- EMISSION SOCKET.IO (Temps Réel) ---
        // On envoie le message uniquement dans la "room" spécifique à ce RDV
        if (global.io) {
            global.io.to(`rdv_${rdv_id}`).emit('recevoir_message', messageComplet);
        }

        res.status(201).json(messageComplet);
    } catch (error) {
        res.status(500).json({ message: "Erreur d'envoi", error: error.message });
    }
};

// 2. LISTER les messages d'un RDV
exports.listerMessagesParRDV = async (req, res) => {
    try {
        const { rdvId } = req.params;

        const rdv = await RendezVous.findByPk(rdvId, {
            include: [{ model: Service }]
        });

        if (!rdv) return res.status(404).json({ message: "Rendez-vous introuvable" });

        // Vérification d'accès
        const estLeClient = rdv.client_id === req.user.id;
        const estLePrestataire = rdv.Service.prestataire_id === req.user.id;

        if (!estLeClient && !estLePrestataire) {
            return res.status(403).json({ message: "Accès refusé" });
        }

        const messages = await Message.findAll({
            where: { rdv_id: rdvId },
            include: [{ 
                model: Utilisateur, 
                attributes: ['nom', 'photo_url', 'role'] 
            }],
            order: [['createdAt', 'ASC']]
        });

        // Optionnel : Marquer les messages reçus comme lus
        await Message.update({ est_lu: true }, { 
            where: { 
                rdv_id: rdvId, 
                expediteur_id: { [Op.ne]: req.user.id },
                est_lu: false
            } 
        });

        res.json(messages);
    } catch (error) {
        res.status(500).json({ message: "Erreur", error: error.message });
    }
};

// 3. MODIFIER un message
exports.modifierMessage = async (req, res) => {
    try {
        const { id } = req.params;
        const { contenu } = req.body;

        const message = await Message.findByPk(id);
        if (!message) return res.status(404).json({ message: "Message non trouvé" });

        if (message.expediteur_id !== req.user.id) {
            return res.status(403).json({ message: "Action non autorisée" });
        }

        await message.update({ contenu });

        // Notification temps réel de la modification
        if (global.io) {
            global.io.to(`rdv_${message.rdv_id}`).emit('message_modifie', { id, contenu });
        }

        res.json({ message: "Message modifié", data: message });
    } catch (error) {
        res.status(500).json({ message: "Erreur de modification", error: error.message });
    }
};

// 4. SUPPRIMER un message
exports.supprimerMessage = async (req, res) => {
    try {
        const { id } = req.params;
        const message = await Message.findByPk(id);

        if (!message) return res.status(404).json({ message: "Message non trouvé" });

        if (message.expediteur_id !== req.user.id) {
            return res.status(403).json({ message: "Action non autorisée" });
        }

        const rdv_id = message.rdv_id;
        await message.destroy();

        // Notification temps réel de la suppression
        if (global.io) {
            global.io.to(`rdv_${rdv_id}`).emit('message_supprime', id);
        }

        res.json({ message: "Message supprimé" });
    } catch (error) {
        res.status(500).json({ message: "Erreur de suppression", error: error.message });
    }
};