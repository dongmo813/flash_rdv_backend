const express = require('express');
const cors = require('cors'); 
const http = require('http'); // Requis pour Socket.io
const { Server } = require('socket.io');
const path = require('path');
require('dotenv').config();

const sequelize = require('./config/db');
const { Utilisateur, Service, RendezVous, Message } = require('./models/index');

const app = express();

// --- Middleware ---
app.use(cors()); 
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// --- Utilitaires ---
require('./utils/rappelSer');

// --- Initialisation du Serveur HTTP & Socket.io ---
const server = http.createServer(app);
const io = new Server(server, {
  cors: { 
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE"]
  } 
});

// Rendre 'io' global pour les contrôleurs
global.io = io;

// --- Gestion des connexions Socket.io ---
io.on('connection', (socket) => {
  console.log('🔌 Un utilisateur est connecté (ID Socket):', socket.id);

  // Rejoindre une salle spécifique au RDV
  socket.on('join_rdv', (rdvId) => {
    const roomName = `rdv_${rdvId}`;
    socket.join(roomName);
    console.log(`👤 Utilisateur a rejoint la salle : ${roomName}`);
  });

  socket.on('disconnect', () => {
    console.log('❌ Utilisateur déconnecté');
  });
});

// --- Routes ---
const authRoutes = require('./routes/authRoutes');
app.use('/flash_rdv/auth', authRoutes);
app.use('/flash_rdv/services', require('./routes/serviceRoutes'));
app.use('/flash_rdv/rdv', require('./routes/rdvRoutes'));
app.use('/flash_rdv/message', require('./routes/messageRoutes'));

// --- Lancement du serveur et Synchro BDD ---
const PORT = process.env.PORT || 3000;

sequelize.sync({ alter: true })
  .then(() => {
    console.log('Base de données synchronisée avec succès.');
    
    // IMPORTANT : Utiliser 'server.listen' et pas 'app.listen'
    server.listen(PORT, '0.0.0.0', () => {
      console.log(`Local: http://localhost:${PORT}`);
      console.log(`Réseau: http://192.168.1.150:${PORT}`);
    });
  })
  .catch(err => {
    console.error('❌ Erreur de synchronisation BDD :', err);
  });