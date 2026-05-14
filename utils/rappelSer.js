const cron = require('node-cron');
const { Op } = require('sequelize');
const { RendezVous, Utilisateur } = require('../models');

// Cette tâche s'exécute toutes les heures (0 * * * *)
cron.schedule('0 * * * *', async () => {
    console.log('--- Vérification des rappels de rendez-vous ---');
    
    try {
        const maintenant = new Date();
        const dans24Heures = new Date(maintenant.getTime() + (24 * 60 * 60 * 1000));
        const dans25Heures = new Date(maintenant.getTime() + (25 * 60 * 60 * 1000));

        // On cherche les RDV qui ont lieu dans environ 24h et n'ont pas encore eu de rappel
        const rdvsProches = await RendezVous.findAll({
            where: {
                date_heure: {
                    [Op.between]: [dans24Heures, dans25Heures]
                },
                statut: 'valide',
                rappel_envoye: false
            },
            include: [{ model: Utilisateur, attributes: ['nom', 'email'] }]
        });

        for (const rdv of rdvsProches) {
            console.log(`Envoi du rappel à : ${rdv.Utilisateur.nom} pour son RDV le ${rdv.date_heure}`);
            
            // ICI : Tu simuleras l'envoi (ou tu utiliseras un service de push/email)
            // ex: sendPushNotification(rdv.client_id, "Rappel : Votre RDV est demain !");

            // On marque comme envoyé pour ne pas recommencer l'heure suivante
            await rdv.update({ rappel_envoye: true });
        }
    } catch (error) {
        console.error('Erreur lors du cron de rappel:', error);
    }
});