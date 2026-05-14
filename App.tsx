import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

// Import de tes écrans
import HomeScreen from './src/screens/accueil';
import RegisterScreen from './src/screens/register';
import LoginScreen from './src/screens/login'; // Import ici
import AddServiceScreen from './src/screens/addservice';
import PrestataireDashboard from './src/screens/prestatireDash';

const Stack = createStackNavigator();

const App = () => {
  return (
    <NavigationContainer>
      {/* Un seul Navigator qui contient TOUS les écrans */}
      <Stack.Navigator
        initialRouteName="Register" // On commence par l'inscription pour tester
        screenOptions={{
          headerStyle: {
            backgroundColor: '#2c3e50',
          },
          headerTintColor: '#fff',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        }}
      >
        {/* Écran d'inscription */}
        <Stack.Screen
          name="Register"
          component={RegisterScreen}
          options={{ title: 'Inscription' }}
        />

        {/* Écran d'accueil */}
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{ title: 'Flash RDV - Services' }}
        />

        <Stack.Screen
          name="Login"
          component={LoginScreen}
          options={{ title: 'Connexion' }}
        />

        <Stack.Screen
          name="AddService"
          component={AddServiceScreen}
          options={{ title: 'Gestion Service' }}
        />

        <Stack.Screen
          name="PrestataireDashboard"
          component={PrestataireDashboard}
          options={{ title : 'prestataireDash'}}
        />
        {/* Tu ajouteras les suivants ici (Login, Details, etc.) */}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default App;