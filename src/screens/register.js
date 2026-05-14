import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import apiClient from '../api/axiosConfig';

const RegisterScreen = ({ navigation }) => {
    const [nom, setNom] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('client'); // État pour le rôle (par défaut client)
    const [loading, setLoading] = useState(false);

    const handleRegister = async () => {
        if (!nom || !email || !password) {
            Alert.alert("Erreur", "Veuillez remplir tous les champs");
            return;
        }

        try {
            setLoading(true);
            const response = await apiClient.post('/auth/inscription', {
                nom: nom,
                email: email,
                mot_de_passe: password,
                role: role // Utilise la valeur sélectionnée
            });

            if (response.status === 201 || response.status === 200) {
                Alert.alert(
                    "Succès",
                    "Compte créé avec succès ! Connectez-vous maintenant.",
                    [{ text: "OK", onPress: () => navigation.navigate('Login') }] // Redirection ici
                );
            }
        } catch (error) {
            console.error(error);
            Alert.alert("Erreur", error.response?.data?.message || "Une erreur est survenue");
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Créer un compte</Text>

            <TextInput
                style={styles.input}
                placeholder="Nom complet"
                value={nom}
                onChangeText={setNom}
            />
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

            {/* Sélecteur de rôle */}
            <Text style={styles.label}>Je souhaite m'inscrire en tant que :</Text>
            <View style={styles.roleContainer}>
                <TouchableOpacity
                    style={[styles.roleButton, role === 'client' && styles.roleActive]}
                    onPress={() => setRole('client')}
                >
                    <Text style={[styles.roleText, role === 'client' && styles.roleTextActive]}>Client</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.roleButton, role === 'prestataire' && styles.roleActive]}
                    onPress={() => setRole('prestataire')}
                >
                    <Text style={[styles.roleText, role === 'prestataire' && styles.roleTextActive]}>Prestataire</Text>
                </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.button} onPress={handleRegister} disabled={loading}>
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>S'inscrire</Text>}
            </TouchableOpacity>

            <TouchableOpacity onPress={() => navigation.navigate('Home')}>
                <Text style={styles.link}>Retour à l'accueil</Text>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: '#fff' },
    title: { fontSize: 28, fontWeight: 'bold', marginBottom: 30, textAlign: 'center', color: '#2c3e50' },
    input: { borderWidth: 1, borderColor: '#ddd', padding: 15, borderRadius: 10, marginBottom: 15 },
    label: { fontSize: 16, marginBottom: 10, color: '#7f8c8d', textAlign: 'center' },
    roleContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 25 },
    roleButton: {
        flex: 1,
        paddingVertical: 12,
        borderWidth: 1,
        borderColor: '#2c3e50',
        borderRadius: 10,
        marginHorizontal: 5,
        alignItems: 'center'
    },
    roleActive: { backgroundColor: '#2c3e50' },
    roleText: { color: '#2c3e50', fontWeight: 'bold' },
    roleTextActive: { color: '#fff' },
    button: { backgroundColor: '#2c3e50', padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 10 },
    buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
    link: { marginTop: 20, textAlign: 'center', color: '#3498db' }
});

export default RegisterScreen;