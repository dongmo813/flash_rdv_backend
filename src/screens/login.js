import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import apiClient from '../api/axiosConfig';
import { storage } from '../api/storage'; // Import de l'instance centralisée

const LoginScreen = ({ navigation }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        if (!email || !password) {
            Alert.alert("Erreur", "Veuillez remplir tous les champs");
            return;
        }

        try {
            setLoading(true);
            const response = await apiClient.post('/auth/connexion', {
                email: email,
                mot_de_passe: password
            });

            // Supposons que ton API renvoie : { token, utilisateur: { role: 'prestataire', id: 1 } }
            if (response.data && response.data.token) {
                const { token, utilisateur } = response.data;

                // 1. Stockage du Token
                storage.set('token', token);

                // 2. Stockage de l'ID (Bien aller dans l'objet 'utilisateur')
                if (utilisateur && utilisateur.id) {
                    const userIdString = utilisateur.id.toString();
                    storage.set('userId', userIdString);
                    storage.set('userRole', utilisateur.role);

                    console.log("✅ Connexion réussie ! ID stocké :", userIdString);
                } else {
                    console.error("❌ Structure utilisateur manquante dans la réponse");
                }

                // 3. Redirection
                if (utilisateur.role === 'prestataire') {
                    navigation.replace('PrestataireDashboard');
                } else {
                    navigation.replace('Home');
                }
            }
        } catch (error) {
            Alert.alert("Erreur", error.response?.data?.message || "Identifiants incorrects");
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Connexion</Text>

            <TextInput
                style={styles.input}
                placeholder="Email"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
            />
            <TextInput
                style={styles.input}
                placeholder="Mot de passe"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
            />

            <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={loading}>
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Se connecter</Text>}
            </TouchableOpacity>

            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
                <Text style={styles.link}>Pas encore de compte ? S'inscrire</Text>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: '#fff' },
    title: { fontSize: 28, fontWeight: 'bold', marginBottom: 30, textAlign: 'center', color: '#2c3e50' },
    input: { borderWidth: 1, borderColor: '#ddd', padding: 15, borderRadius: 10, marginBottom: 15 },
    button: { backgroundColor: '#2c3e50', padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 10 },
    buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
    link: { marginTop: 20, textAlign: 'center', color: '#3498db' }
});

export default LoginScreen;