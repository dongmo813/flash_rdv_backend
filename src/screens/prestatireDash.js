// screens/PrestataireDashboard.js
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  ActivityIndicator,
  Alert,
  RefreshControl,
  Modal,
  TextInput,
  FlatList,
} from 'react-native';
import * as ImagePicker from 'react-native-image-picker';
import apiClient from '../api/axiosConfig';
import authService from '../api/authService';

const PrestataireDashboard = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [prestataire, setPrestataire] = useState(null);
  const [stats, setStats] = useState({
    totalServices: 0,
    totalRendezVous: 0,
    enAttente: 0,
    valides: 0,
  });
  const [appointments, setAppointments] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      await Promise.all([
        fetchProfil(),
        fetchMesServices(),
        fetchMesRendezVous(),
      ]);
    } catch (error) {
      console.error('Erreur chargement dashboard:', error);
      Alert.alert('Erreur', 'Impossible de charger les données');
    } finally {
      setLoading(false);
    }
  };

  const fetchProfil = async () => {
    try {
      const user = await authService.getUser();
      const response = await apiClient.get('/profil');
      setPrestataire(response.data || user);
    } catch (error) {
      console.error('Erreur profil:', error);
    }
  };

  const fetchMesServices = async () => {
    try {
      const response = await apiClient.get('/services/mes-services');
      setStats(prev => ({ ...prev, totalServices: response.data?.length || 0 }));
    } catch (error) {
      console.error('Erreur services:', error);
    }
  };

  const fetchMesRendezVous = async () => {
    try {
      const response = await apiClient.get('/rdv');
      const rdvs = response.data || [];
      setAppointments(rdvs);
      setStats({
        totalServices: stats.totalServices,
        totalRendezVous: rdvs.length,
        enAttente: rdvs.filter(r => r.statut === 'en_attente').length,
        valides: rdvs.filter(r => r.statut === 'valide').length,
      });
    } catch (error) {
      console.error('Erreur rendez-vous:', error);
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadDashboardData().finally(() => setRefreshing(false));
  }, []);

  const handleUpdatePhoto = () => {
    ImagePicker.launchImageLibrary({ mediaType: 'photo', includeBase64: false }, async (response) => {
      if (response.didCancel) return;
      if (response.error) {
        Alert.alert('Erreur', response.errorMessage);
        return;
      }

      const formData = new FormData();
      formData.append('photo', {
        uri: response.assets[0].uri,
        type: response.assets[0].type,
        name: response.assets[0].fileName,
      });

      try {
        const res = await apiClient.put('/profil/photo', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        setPrestatinaire(prev => ({ ...prev, photo_url: res.data.photo_url }));
        Alert.alert('Succès', 'Photo mise à jour');
      } catch (error) {
        Alert.alert('Erreur', "Impossible de mettre à jour la photo");
      }
    });
  };

  const handleValiderRendezVous = async (rdvId) => {
    setUpdating(true);
    try {
      await apiClient.put(`/rdv/${rdvId}/statut`, { statut: 'valide' });
      Alert.alert('Succès', 'Rendez-vous validé');
      fetchMesRendezVous();
      setModalVisible(false);
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de valider le rendez-vous');
    } finally {
      setUpdating(false);
    }
  };

  const handleRefuserRendezVous = async (rdvId) => {
    setUpdating(true);
    try {
      await apiClient.put(`/rdv/${rdvId}/statut`, { statut: 'refuse' });
      Alert.alert('Succès', 'Rendez-vous refusé');
      fetchMesRendezVous();
      setModalVisible(false);
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de refuser le rendez-vous');
    } finally {
      setUpdating(false);
    }
  };

  const StatCard = ({ title, value, icon, color }) => (
    <View style={[styles.statCard, { borderLeftColor: color }]}>
      <Text style={styles.statIcon}>{icon}</Text>
      <View>
        <Text style={styles.statValue}>{value}</Text>
        <Text style={styles.statTitle}>{title}</Text>
      </View>
    </View>
  );

  const AppointmentCard = ({ item, onPress }) => (
    <TouchableOpacity style={styles.appointmentCard} onPress={() => onPress(item)}>
      <View style={styles.appointmentHeader}>
        <Text style={styles.clientName}>{item.Utilisateur?.nom || 'Client'}</Text>
        <View style={[
          styles.statusBadge,
          item.statut === 'valide' && styles.statusValid,
          item.statut === 'en_attente' && styles.statusPending,
          item.statut === 'refuse' && styles.statusRefused,
        ]}>
          <Text style={styles.statusText}>
            {item.statut === 'valide' ? '✓ Validé' : item.statut === 'en_attente' ? '⏳ En attente' : '✗ Refusé'}
          </Text>
        </View>
      </View>
      <Text style={styles.serviceName}>{item.Service?.nom}</Text>
      <Text style={styles.servicePrice}>{parseFloat(item.Service?.prix_base).toLocaleString()} FCFA</Text>
      <Text style={styles.appointmentDate}>
        📅 {new Date(item.date_heure).toLocaleString('fr-FR')}
      </Text>
      {item.photo_reference_url && (
        <Text style={styles.photoLink}>📸 Photo de référence disponible</Text>
      )}
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#0f172a" />
        <Text style={styles.loadingText}>Chargement du tableau de bord...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#0f172a']} />}
    >
      {/* Section Profil */}
      <View style={styles.profileSection}>
        <TouchableOpacity onPress={handleUpdatePhoto} style={styles.photoContainer}>
          {prestataire?.photo_url ? (
            <Image source={{ uri: prestataire.photo_url }} style={styles.profilePhoto} />
          ) : (
            <View style={styles.photoPlaceholder}>
              <Text style={styles.photoPlaceholderText}>📷</Text>
            </View>
          )}
          <View style={styles.cameraIcon}>
            <Text>📷</Text>
          </View>
        </TouchableOpacity>
        <View style={styles.profileInfo}>
          <Text style={styles.profileName}>{prestataire?.nom || 'Prestataire'}</Text>
          <Text style={styles.profileEmail}>{prestataire?.email}</Text>
          <TouchableOpacity style={styles.editProfileBtn} onPress={() => navigation.navigate('EditProfile')}>
            <Text style={styles.editProfileBtnText}>Modifier le profil</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Cartes Statistiques */}
      <View style={styles.statsGrid}>
        <StatCard title="Mes services" value={stats.totalServices} icon="📦" color="#3b82f6" />
        <StatCard title="Total RDV" value={stats.totalRendezVous} icon="📅" color="#8b5cf6" />
        <StatCard title="En attente" value={stats.enAttente} icon="⏳" color="#f59e0b" />
        <StatCard title="Validés" value={stats.valides} icon="✓" color="#10b981" />
      </View>

      {/* Actions Rapides */}
      <View style={styles.actionsSection}>
        <Text style={styles.sectionTitle}>Actions rapides</Text>
        <View style={styles.actionsGrid}>
          <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('AddService')}>
            <Text style={styles.actionIcon}>➕</Text>
            <Text style={styles.actionText}>Ajouter un service</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('MyServices')}>
            <Text style={styles.actionIcon}>📋</Text>
            <Text style={styles.actionText}>Mes services</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('CalendarView')}>
            <Text style={styles.actionIcon}>🗓️</Text>
            <Text style={styles.actionText}>Agenda</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionCard} onPress={() => authService.logout().then(() => navigation.replace('Login'))}>
            <Text style={styles.actionIcon}>🚪</Text>
            <Text style={styles.actionText}>Déconnexion</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Rendez-vous récents */}
      <View style={styles.appointmentsSection}>
        <Text style={styles.sectionTitle}>Rendez-vous récents</Text>
        {appointments.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>📭</Text>
            <Text style={styles.emptyText}>Aucun rendez-vous pour le moment</Text>
          </View>
        ) : (
          appointments.slice(0, 5).map(item => (
            <AppointmentCard key={item.id} item={item} onPress={setSelectedAppointment} />
          ))
        )}
        {appointments.length > 5 && (
          <TouchableOpacity style={styles.viewAllBtn} onPress={() => navigation.navigate('AllAppointments')}>
            <Text style={styles.viewAllBtnText}>Voir tous les rendez-vous →</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Modal Détails RDV */}
      <Modal animationType="slide" transparent visible={modalVisible} onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Détails du rendez-vous</Text>
            {selectedAppointment && (
              <>
                <Text style={styles.modalLabel}>Client :</Text>
                <Text style={styles.modalValue}>{selectedAppointment.Utilisateur?.nom}</Text>
                <Text style={styles.modalLabel}>Service :</Text>
                <Text style={styles.modalValue}>{selectedAppointment.Service?.nom}</Text>
                <Text style={styles.modalLabel}>Prix :</Text>
                <Text style={styles.modalValue}>{parseFloat(selectedAppointment.Service?.prix_base).toLocaleString()} FCFA</Text>
                <Text style={styles.modalLabel}>Date :</Text>
                <Text style={styles.modalValue}>{new Date(selectedAppointment.date_heure).toLocaleString('fr-FR')}</Text>
                <Text style={styles.modalLabel}>Statut :</Text>
                <Text style={styles.modalValue}>{selectedAppointment.statut}</Text>
                {selectedAppointment.statut === 'en_attente' && (
                  <View style={styles.modalActions}>
                    <TouchableOpacity style={styles.validateBtn} onPress={() => handleValiderRendezVous(selectedAppointment.id)} disabled={updating}>
                      <Text style={styles.btnText}>✓ Valider</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.refuseBtn} onPress={() => handleRefuserRendezVous(selectedAppointment.id)} disabled={updating}>
                      <Text style={styles.btnText}>✗ Refuser</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </>
            )}
            <TouchableOpacity style={styles.closeModalBtn} onPress={() => setModalVisible(false)}>
              <Text style={styles.closeModalBtnText}>Fermer</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f8fafc' },
  loadingText: { marginTop: 12, fontSize: 14, color: '#64748b' },
  
  profileSection: { flexDirection: 'row', backgroundColor: '#ffffff', padding: 20, marginBottom: 16, alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  photoContainer: { position: 'relative', marginRight: 16 },
  profilePhoto: { width: 80, height: 80, borderRadius: 40, borderWidth: 3, borderColor: '#0f172a' },
  photoPlaceholder: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#f1f5f9', justifyContent: 'center', alignItems: 'center' },
  photoPlaceholderText: { fontSize: 32 },
  cameraIcon: { position: 'absolute', bottom: 0, right: 0, backgroundColor: '#ffffff', borderRadius: 20, padding: 4, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 4 },
  profileInfo: { flex: 1 },
  profileName: { fontSize: 20, fontWeight: '700', color: '#0f172a', marginBottom: 4 },
  profileEmail: { fontSize: 14, color: '#64748b', marginBottom: 8 },
  editProfileBtn: { backgroundColor: '#f1f5f9', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 8, alignSelf: 'flex-start' },
  editProfileBtnText: { fontSize: 12, fontWeight: '500', color: '#0f172a' },
  
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16, gap: 12, marginBottom: 24 },
  statCard: { flex: 1, minWidth: '45%', backgroundColor: '#ffffff', padding: 16, borderRadius: 12, flexDirection: 'row', alignItems: 'center', gap: 12, borderLeftWidth: 4, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  statIcon: { fontSize: 28 },
  statValue: { fontSize: 24, fontWeight: '700', color: '#0f172a' },
  statTitle: { fontSize: 12, color: '#64748b' },
  
  actionsSection: { paddingHorizontal: 16, marginBottom: 24 },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: '#0f172a', marginBottom: 16 },
  actionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  actionCard: { flex: 1, minWidth: '45%', backgroundColor: '#ffffff', padding: 16, borderRadius: 12, alignItems: 'center', borderWidth: 1, borderColor: '#e2e8f0' },
  actionIcon: { fontSize: 28, marginBottom: 8 },
  actionText: { fontSize: 14, fontWeight: '500', color: '#0f172a', textAlign: 'center' },
  
  appointmentsSection: { paddingHorizontal: 16, marginBottom: 24 },
  appointmentCard: { backgroundColor: '#ffffff', padding: 16, borderRadius: 12, marginBottom: 12, borderWidth: 1, borderColor: '#e2e8f0' },
  appointmentHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  clientName: { fontSize: 16, fontWeight: '600', color: '#0f172a' },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  statusValid: { backgroundColor: '#d1fae5' },
  statusPending: { backgroundColor: '#fed7aa' },
  statusRefused: { backgroundColor: '#fee2e2' },
  statusText: { fontSize: 12, fontWeight: '500' },
  serviceName: { fontSize: 14, color: '#475569', marginBottom: 4 },
  servicePrice: { fontSize: 16, fontWeight: '700', color: '#10b981', marginBottom: 4 },
  appointmentDate: { fontSize: 12, color: '#64748b' },
  photoLink: { fontSize: 12, color: '#3b82f6', marginTop: 8 },
  
  emptyContainer: { backgroundColor: '#ffffff', padding: 32, borderRadius: 12, alignItems: 'center', borderWidth: 1, borderColor: '#e2e8f0' },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 14, color: '#64748b' },
  
  viewAllBtn: { alignItems: 'center', marginTop: 8 },
  viewAllBtnText: { fontSize: 14, fontWeight: '500', color: '#3b82f6' },
  
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { backgroundColor: '#ffffff', borderRadius: 20, padding: 24, width: '90%', maxHeight: '80%' },
  modalTitle: { fontSize: 20, fontWeight: '700', color: '#0f172a', marginBottom: 20, textAlign: 'center' },
  modalLabel: { fontSize: 14, fontWeight: '600', color: '#64748b', marginTop: 12, marginBottom: 4 },
  modalValue: { fontSize: 16, color: '#0f172a' },
  modalActions: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 20, gap: 12 },
  validateBtn: { flex: 1, backgroundColor: '#10b981', paddingVertical: 12, borderRadius: 8, alignItems: 'center' },
  refuseBtn: { flex: 1, backgroundColor: '#ef4444', paddingVertical: 12, borderRadius: 8, alignItems: 'center' },
  closeModalBtn: { marginTop: 16, paddingVertical: 12, backgroundColor: '#f1f5f9', borderRadius: 8, alignItems: 'center' },
  closeModalBtnText: { fontSize: 14, fontWeight: '500', color: '#0f172a' },
  btnText: { color: '#ffffff', fontWeight: '600' },
});

export default PrestataireDashboard;