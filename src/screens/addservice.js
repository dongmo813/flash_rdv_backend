import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView, ActivityIndicator } from 'react-native';
import apiClient from '../api/axiosConfig';
import { storage } from '../api/storage'; // Import indispensable

const AddServiceScreen = ({ route, navigation }) => {
    const existingService = route.params?.service;

    const [nom, setNom] = useState(existingService?.nom || '');
    const [description, setDescription] = useState(existingService?.description || '');
    const [prix, setPrix] = useState(existingService?.prix_base?.toString() || '');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async () => {
        if (!nom || !description || !prix) {
            Alert.alert("Erreur", "Tous les champs sont obligatoires");
            return;
        }

        try {
            setLoading(true);
            const data = {
                nom: nom,
                description: description,
                prix_base: parseFloat(prix)
            };

            if (existingService) {
                await apiClient.put(`/services/${existingService.id}`, data);
                Alert.alert(
                    "Succès",
                    "Service mis à jour !",
                    [{ text: "OK", onPress: () => navigation.navigate('PrestataireDashboard') }]
                );
            } else {
                await apiClient.post('/services', data);
                Alert.alert(
                    "Succès",
                    "Service ajouté !",
                    [{ text: "OK", onPress: () => navigation.navigate('PrestataireDashboard') }]
                );
            }

        } catch (error) {
            console.error("Erreur lors de l'enregistrement:", error.response?.data);
            if (error.response?.status === 401) {
                Alert.alert("Session expirée", "Veuillez vous reconnecter.");
                navigation.replace('Login');
            } else {
                Alert.alert("Erreur", error.response?.data?.message || "Impossible d'enregistrer le service");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <ScrollView contentContainerStyle={styles.container}>
            <Text style={styles.title}>{existingService ? "Modifier le service" : "Ajouter un service"}</Text>

            <Text style={styles.label}>Nom du service</Text>
            <TextInput
                style={styles.input}
                value={nom}
                onChangeText={setNom}
                placeholder="Ex: Coiffure Homme"
            />

            <Text style={styles.label}>Description</Text>
            <TextInput
                style={[styles.input, styles.textArea]}
                value={description}
                onChangeText={setDescription}
                placeholder="Décrivez votre service..."
                multiline
            />

            <Text style={styles.label}>Prix de base (FCFA)</Text>
            <TextInput
                style={styles.input}
                value={prix}
                onChangeText={setPrix}
                placeholder="Ex: 5000"
                keyboardType="numeric"
            />

            <TouchableOpacity
                style={[styles.button, loading && { backgroundColor: '#95a5a6' }]}
                onPress={handleSubmit}
                disabled={loading}
            >
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Enregistrer</Text>}
            </TouchableOpacity>
        </ScrollView>
    );
};

// ... Styles identiques à ton code précédent
const styles = StyleSheet.create({
    container: { padding: 20, backgroundColor: '#fff', flexGrow: 1 },
    title: { fontSize: 22, fontWeight: 'bold', marginBottom: 20, color: '#2c3e50' },
    label: { fontSize: 14, fontWeight: '600', color: '#7f8c8d', marginBottom: 5 },
    input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, marginBottom: 15 },
    textArea: { height: 100, textAlignVertical: 'top' },
    button: { backgroundColor: '#27ae60', padding: 15, borderRadius: 8, alignItems: 'center' },
    buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 }
});

export default AddServiceScreen;