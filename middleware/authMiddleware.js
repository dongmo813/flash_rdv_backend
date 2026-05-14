const jwt = require('jsonwebtoken');
const redisClient = require('../config/redis');

const authMiddleware = async (req, res, next) => {
    const authHeader = req.header('Authorization');
    if (!authHeader) return res.status(401).json({ message: "Accès refusé." });

    const token = authHeader.split(' ')[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // --- VÉRIFICATION DANS REDIS ---
        const tokenInRedis = await redisClient.get(`token:${decoded.id}`);
        
        if (!tokenInRedis || tokenInRedis !== token) {
            return res.status(403).json({ message: "Session expirée ou déconnexion effectuée." });
        }

        req.user = decoded;
        next();
    } catch (error) {
        res.status(403).json({ message: "Token invalide." });
    }
};

const authorize = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ 
                message: `Accès interdit : votre rôle (${req.user.role}) ne vous permet pas de faire cette action.` 
            });
        }
        next();
    };
};

module.exports = { authMiddleware, authorize };