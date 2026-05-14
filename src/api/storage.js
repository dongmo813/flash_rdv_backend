// On crée un dictionnaire (objet) pour stocker les données en mémoire
const memoryStorage = {};

export const storage = {
    // MAINTENANT : On récupère la vraie valeur stockée dans l'objet
    getString: (key) => {
        const value = memoryStorage[key];
        return value ? value : null;
    },
    
    // MAINTENANT : On enregistre la valeur dans l'objet pour qu'elle soit réutilisable
    set: (key, value) => {
        memoryStorage[key] = value.toString();
        console.log(`[STORAGE SIMULÉ] ✅ ${key} enregistré :`, value);
    },

    delete: (key) => {
        delete memoryStorage[key];
        console.log(`[STORAGE SIMULÉ] 🗑️ ${key} supprimé`);
    },

    // Optionnel : pour vider tout le storage (utile pour le logout)
    clearAll: () => {
        Object.keys(memoryStorage).forEach(key => delete memoryStorage[key]);
        console.log(`[STORAGE SIMULÉ] 🧹 Tout a été vidé`);
    },

    getNumber: (key) => memoryStorage[key] ? Number(memoryStorage[key]) : 0,
    getBoolean: (key) => memoryStorage[key] === 'true',
};