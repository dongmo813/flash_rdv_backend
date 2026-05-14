const { DataTypes } = require('sequelize');
const sequelize = require('../config/db'); // Adapté selon ton fichier de config

const Utilisateur = sequelize.define('Utilisateur', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  nom: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  email: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true
  },
  mot_de_passe: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  role: {
    type: DataTypes.ENUM('client', 'prestataire'),
    defaultValue: 'client'
  },
  photo_url: {
    type: DataTypes.STRING(255),
    allowNull: true
  }
}, {
  tableName: 'utilisateurs',
  timestamps: true
});

module.exports = Utilisateur;