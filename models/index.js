const Utilisateur = require('./User');
const Service = require('./Service');
const RendezVous = require('./Rendez-vous');
const Message = require('./Message');

// Relations Utilisateur - Service
Utilisateur.hasMany(Service, { foreignKey: 'prestataire_id', as: 'Services' });
Service.belongsTo(Utilisateur, { foreignKey: 'prestataire_id', as: 'Prestataire' }); 

// Relations Rendez-vous
Utilisateur.hasMany(RendezVous, { foreignKey: 'client_id' });
RendezVous.belongsTo(Utilisateur, { foreignKey: 'client_id'});

Service.hasMany(RendezVous, { foreignKey: 'service_id'});
RendezVous.belongsTo(Service, { foreignKey: 'service_id' });

// Relations Chat
RendezVous.hasMany(Message, { foreignKey: 'rdv_id', as: 'Messages' });
Message.belongsTo(RendezVous, { foreignKey: 'rdv_id', as: 'RendezVous' });

Utilisateur.hasMany(Message, { foreignKey: 'expediteur_id', as: 'Messages' });
Message.belongsTo(Utilisateur, { foreignKey: 'expediteur_id', as: 'Expediteur' });

module.exports = { Utilisateur, Service, RendezVous, Message };