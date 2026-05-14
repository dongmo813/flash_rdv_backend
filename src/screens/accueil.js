import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  StatusBar,
  RefreshControl,
  Alert,
} from 'react-native';

import apiClient from '../api/axiosConfig';

// Composant de carte service réutilisable
const ServiceCard = ({ service, onPress }) => (
  <TouchableOpacity
    style={styles.card}
    onPress={onPress}
    activeOpacity={0.7}
    accessibilityRole="button"
    accessibilityLabel={`Voir les détails de ${service.nom}`}
  >
    <View style={styles.cardContent}>
      <View style={styles.cardIcon}>
        <Text style={styles.cardIconText} aria-hidden="true">
          {service.icone || '📦'}
        </Text>
      </View>
      <View style={styles.cardInfo}>
        <View style={styles.cardHeader}>
          <Text style={styles.serviceNom} numberOfLines={1}>
            {service.nom}
          </Text>
          <View style={styles.prixBadge}>
            <Text style={styles.servicePrix}>
              {service.prix_base.toLocaleString()} FCFA
            </Text>
          </View>
        </View>
        <Text style={styles.serviceDescription} numberOfLines={2}>
          {service.description || 'Aucune description disponible'}
        </Text>
        <View style={styles.cardFooter}>
          <Text style={styles.detailLink}>Détails</Text>
          <Text style={styles.arrowIcon}>→</Text>
        </View>
      </View>
    </View>
  </TouchableOpacity>
);

// Composant d'en-tête réutilisable
const HomeHeader = ({ isAuthenticated, onLogin, onRegister, onProfile }) => (
  <View style={styles.header}>
    <View>
      <Text style={styles.welcomeText}>
        {isAuthenticated ? 'Bon retour' : 'Bienvenue'}
      </Text>
      <Text style={styles.appName}>ServiceHub</Text>
    </View>
    <View style={styles.headerActions}>
      {!isAuthenticated ? (
        <>
          <TouchableOpacity
            style={styles.loginButton}
            onPress={onLogin}
            accessibilityLabel="Se connecter"
          >
            <Text style={styles.loginButtonText}>Connexion</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.registerButton}
            onPress={onRegister}
            accessibilityLabel="Créer un compte"
          >
            <Text style={styles.registerButtonText}>Inscription</Text>
          </TouchableOpacity>
        </>
      ) : (
        <TouchableOpacity
          style={styles.profileButton}
          onPress={onProfile}
          accessibilityLabel="Mon profil"
        >
          <Text style={styles.profileButtonText}>👤 Profil</Text>
        </TouchableOpacity>
      )}
    </View>
  </View>
);

const HomeScreen = ({ navigation }) => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const fetchServices = useCallback(async () => {
    try {
      setError(null);
      const response = await apiClient.get('/services');
      
      if (response.data && Array.isArray(response.data)) {
        setServices(response.data);
      } else {
        setServices([]);
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Une erreur est survenue';
      setError(errorMessage);
      console.error('Erreur fetchServices:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchServices();
  }, [fetchServices]);

  const handleServicePress = useCallback((service) => {
    navigation.navigate('DetailsChat', { service });
  }, [navigation]);

  const handleLogin = useCallback(() => {
    navigation.navigate('Login');
  }, [navigation]);

  const handleRegister = useCallback(() => {
    navigation.navigate('Register');
  }, [navigation]);

  const handleProfile = useCallback(() => {
    navigation.navigate('Profile');
  }, [navigation]);

  const renderEmptyComponent = useCallback(() => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyIcon}>📭</Text>
      <Text style={styles.emptyTitle}>Aucun service disponible</Text>
      <Text style={styles.emptyMessage}>
        Veuillez réessayer plus tard ou contacter l'administrateur.
      </Text>
      <TouchableOpacity style={styles.retryButton} onPress={fetchServices}>
        <Text style={styles.retryButtonText}>Actualiser</Text>
      </TouchableOpacity>
    </View>
  ), [fetchServices]);

  const renderErrorComponent = useCallback(() => (
    <View style={styles.errorContainer}>
      <Text style={styles.errorIcon}>⚠️</Text>
      <Text style={styles.errorTitle}>Erreur de chargement</Text>
      <Text style={styles.errorMessage}>{error}</Text>
      <TouchableOpacity style={styles.retryButton} onPress={fetchServices}>
        <Text style={styles.retryButtonText}>Réessayer</Text>
      </TouchableOpacity>
    </View>
  ), [error, fetchServices]);

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#2c3e50" />
        <Text style={styles.loadingText}>Chargement des services...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />

      <HomeHeader
        isAuthenticated={isAuthenticated}
        onLogin={handleLogin}
        onRegister={handleRegister}
        onProfile={handleProfile}
      />

      <View style={styles.servicesSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Services disponibles</Text>
          {services.length > 0 && (
            <Text style={styles.sectionCount}>{services.length} service{services.length > 1 ? 's' : ''}</Text>
          )}
        </View>

        {error ? (
          renderErrorComponent()
        ) : (
          <FlatList
            data={services}
            keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
            renderItem={({ item }) => (
              <ServiceCard
                service={item}
                onPress={() => handleServicePress(item)}
              />
            )}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={['#2c3e50']}
                tintColor="#2c3e50"
              />
            }
            ListEmptyComponent={renderEmptyComponent}
          />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 14,
    color: '#64748b',
    fontWeight: '500',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  welcomeText: {
    fontSize: 13,
    color: '#64748b',
    fontWeight: '500',
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  appName: {
    fontSize: 26,
    fontWeight: '700',
    color: '#0f172a',
    letterSpacing: -0.5,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 12,
  },
  loginButton: {
    paddingVertical: 8,
    paddingHorizontal: 18,
    borderRadius: 8,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  loginButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0f172a',
  },
  registerButton: {
    paddingVertical: 8,
    paddingHorizontal: 18,
    borderRadius: 8,
    backgroundColor: '#0f172a',
  },
  registerButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#ffffff',
  },
  profileButton: {
    paddingVertical: 8,
    paddingHorizontal: 18,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
  },
  profileButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0f172a',
  },
  servicesSection: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0f172a',
  },
  sectionCount: {
    fontSize: 13,
    color: '#64748b',
    fontWeight: '500',
  },
  list: {
    paddingBottom: 24,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    overflow: 'hidden',
  },
  cardContent: {
    flexDirection: 'row',
    padding: 16,
  },
  cardIcon: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  cardIconText: {
    fontSize: 28,
  },
  cardInfo: {
    flex: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  serviceNom: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0f172a',
    flex: 1,
  },
  prixBadge: {
    backgroundColor: '#f0fdf4',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  servicePrix: {
    fontSize: 13,
    fontWeight: '600',
    color: '#16a34a',
  },
  serviceDescription: {
    fontSize: 13,
    color: '#475569',
    lineHeight: 18,
    marginBottom: 10,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  detailLink: {
    fontSize: 13,
    fontWeight: '500',
    color: '#3b82f6',
  },
  arrowIcon: {
    fontSize: 13,
    color: '#3b82f6',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0f172a',
    marginBottom: 8,
  },
  emptyMessage: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    marginBottom: 20,
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
  },
  errorIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#dc2626',
    marginBottom: 8,
  },
  errorMessage: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    paddingVertical: 10,
    paddingHorizontal: 24,
    backgroundColor: '#0f172a',
    borderRadius: 8,
  },
  retryButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#ffffff',
  },
});

export default HomeScreen;