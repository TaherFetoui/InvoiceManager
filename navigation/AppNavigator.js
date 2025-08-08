import React, { useState } from 'react';
import { Modal, View, Text, TouchableOpacity, Pressable, StyleSheet } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAuth } from '../context/AuthContext';
import Ionicons from '@expo/vector-icons/Ionicons';
import { themes, translations } from '../constants/AppConfig';

// Import Screens
import LoginScreen from '../screens/LoginScreen';
import DashboardScreen from '../screens/DashboardScreen';
import InvoicesListScreen from '../screens/InvoicesListScreen';
import CreateInvoiceScreen from '../screens/CreateInvoiceScreen';
import ClientsListScreen from '../screens/ClientsListScreen';
import CreateClientScreen from '../screens/CreateClientScreen';
import QuotesListScreen from '../screens/QuotesListScreen';
import CreateQuoteScreen from '../screens/CreateQuoteScreen';
import InvoiceDetailScreen from '../screens/InvoiceDetailsScreen'; // <-- Import the new screen

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// --- UPDATED INVOICE STACK ---
function InvoiceStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: '#3498db' },
        headerTintColor: '#fff',
      }}
    >
      <Stack.Screen 
        name="InvoicesList" 
        component={InvoicesListScreen} 
        options={{ headerShown: false }} // The header is provided by the Tab Navigator
      />
      <Stack.Screen 
        name="CreateInvoice" 
        component={CreateInvoiceScreen}
        options={{ title: 'Create New Invoice' }} 
      />
      <Stack.Screen 
        name="InvoiceDetail" 
        component={InvoiceDetailScreen} 
        options={{ title: 'Invoice Details' }}
      />
    </Stack.Navigator>
  );
}

// Stack navigator for the Quotes tab
function QuoteStack() {
  // ... (no changes in this function)
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="QuotesList" component={QuotesListScreen} />
      <Stack.Screen name="CreateQuote" component={CreateQuoteScreen} />
    </Stack.Navigator>
  );
}

// Stack navigator for the Clients tab
function ClientStack() {
  // ... (no changes in this function)
    return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ClientsList" component={ClientsListScreen} />
      <Stack.Screen name="CreateClient" component={CreateClientScreen} />
    </Stack.Navigator>
  );
}

// Main app navigation after login
function AppTabs() {
  const [isMenuVisible, setMenuVisible] = useState(false);
  const { theme, toggleTheme, language, toggleLanguage, signOut } = useAuth();
  
  const tTheme = themes[theme];
  const tStrings = translations[language];
  
  const handleLogout = async () => {
    setMenuVisible(false);
    await signOut();
  };

  return (
    <>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerStyle: { backgroundColor: '#3498db' },
          headerTintColor: '#fff',
          headerRight: () => (
            <TouchableOpacity style={{ marginRight: 15 }} onPress={() => setMenuVisible(true)}>
              <Ionicons name="settings-outline" size={26} color="#fff" />
            </TouchableOpacity>
          ),
          tabBarStyle: {
            backgroundColor: tTheme.card,
            borderTopColor: tTheme.card,
          },
          tabBarActiveTintColor: tTheme.accent,
          tabBarInactiveTintColor: 'gray',
          tabBarIcon: ({ focused, color, size }) => {
            let iconName;
            if (route.name === 'Dashboard') iconName = focused ? 'apps' : 'apps-outline';
            else if (route.name === 'Invoices') iconName = focused ? 'document-text' : 'document-text-outline';
            else if (route.name === 'Quotes') iconName = focused ? 'chatbubble-ellipses' : 'chatbubble-ellipses-outline';
            else if (route.name === 'Clients') iconName = focused ? 'people' : 'people-outline';
            return <Ionicons name={iconName} size={size} color={color} />;
          },
        })}
      >
        <Tab.Screen 
          name="Dashboard" 
          component={DashboardScreen} 
          options={{ tabBarLabel: tStrings.dashboard }}
        />
        <Tab.Screen 
          name="Invoices" 
          component={InvoiceStack} 
          options={{ tabBarLabel: tStrings.invoices }}
        />
        <Tab.Screen 
          name="Quotes" 
          component={QuoteStack} 
          options={{ tabBarLabel: tStrings.quotes }}
        />
        <Tab.Screen 
          name="Clients" 
          component={ClientStack} 
          options={{ tabBarLabel: tStrings.clients }}
        />
      </Tab.Navigator>

      <Modal
          animationType="fade"
          transparent={true}
          visible={isMenuVisible}
          onRequestClose={() => setMenuVisible(false)}
      >
          <Pressable style={styles.modalContainer} onPress={() => setMenuVisible(false)}>
              <Pressable>
                  <View style={[styles.modalView, { backgroundColor: tTheme.card }]}>
                      <Text style={[styles.modalTitle, { color: tTheme.text }]}>{tStrings.settings}</Text>

                      <TouchableOpacity style={[styles.modalButton, { backgroundColor: tTheme.button }]} onPress={toggleTheme}>
                          <Ionicons name={theme === 'light' ? 'moon-outline' : 'sunny-outline'} size={22} color={tTheme.buttonText} />
                          <Text style={styles.modalButtonText}>{tStrings.switchTheme}</Text>
                      </TouchableOpacity>

                      <TouchableOpacity style={[styles.modalButton, { backgroundColor: tTheme.button }]} onPress={toggleLanguage}>
                          <Ionicons name="language-outline" size={22} color={tTheme.buttonText} />
                          <Text style={styles.modalButtonText}>{tStrings.switchLanguage}</Text>
                      </TouchableOpacity>
                      
                      <TouchableOpacity style={[styles.modalButton, { backgroundColor: '#dc3545' }]} onPress={handleLogout}>
                          <Ionicons name="log-out-outline" size={22} color="#FFFFFF" />
                          <Text style={styles.modalButtonText}>{tStrings.logout}</Text>
                      </TouchableOpacity>
                  </View>
              </Pressable>
          </Pressable>
      </Modal>
    </>
  );
}

// Top-level navigator remains the same
export default function AppNavigator() {
  const { user } = useAuth();

  return (
    <Stack.Navigator>
      {user ? (
        <Stack.Screen name="App" component={AppTabs} options={{ headerShown: false }} />
      ) : (
        <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
      )}
    </Stack.Navigator>
  );
}

// Styles for the Modal
const styles = StyleSheet.create({
  modalContainer: { flex: 1, justifyContent: 'flex-start', backgroundColor: 'rgba(0,0,0,0.5)' },
  modalView: {
    width: '100%', paddingHorizontal: 20, paddingBottom: 20, paddingTop: 50,
    alignItems: 'center', borderBottomRightRadius: 20, borderBottomLeftRadius: 20, elevation: 5,
  },
  modalTitle: { fontSize: 22, fontWeight: 'bold', marginBottom: 20 },
  modalButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    borderRadius: 20, padding: 12, elevation: 2, width: '100%', marginBottom: 15,
  },
  modalButtonText: { color: 'white', fontWeight: 'bold', textAlign: 'center', marginLeft: 10, fontSize: 16 },
});