const redis = require('redis');

const client = redis.createClient({
    url: `redis://${process.env.REDIS_HOST}:${process.env.REDIS_PORT}`
});

client.on('error', (err) => console.error('Erreur Redis:', err));
client.on('connect', () => console.log('✅ Connecté à Redis'));

client.connect();

module.exports = client;