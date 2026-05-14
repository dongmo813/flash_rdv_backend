const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const RendezVous = sequelize.define('RendezVous', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    client_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    service_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    date_heure: {
        type: DataTypes.DATE,
        allowNull: false
    },
    photo_reference_url: {
        type: DataTypes.STRING(255),
        allowNull: true
    },
    rappel_envoye: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    statut: {
        type: DataTypes.ENUM('en_attente', 'valide', 'annule', 'termine'),
        defaultValue: 'en_attente'
    }
}, {
    tableName: 'rendez_vous',
    timestamps: true
});

module.exports = RendezVous;