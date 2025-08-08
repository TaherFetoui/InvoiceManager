import React, { useState } from 'react';
import {
    View,
    TextInput,
    StyleSheet,
    Alert,
    ScrollView,
    Text,
    TouchableOpacity
} from 'react-native';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { themes, translations } from '../constants/AppConfig';
import { Picker } from '@react-native-picker/picker';
import { Ionicons } from '@expo/vector-icons';

export default function CreateClientScreen({ navigation }) {
    // --- State for all new fields ---
    const [raisonSociale, setRaisonSociale] = useState('');
    const [matriculeFiscale, setMatriculeFiscale] = useState('');
    const [adresse, setAdresse] = useState('');
    const [pays, setPays] = useState('Tunisie'); // Default value
    const [ville, setVille] = useState('');
    const [codePostale, setCodePostale] = useState('');
    const [numeroTelephone, setNumeroTelephone] = useState('');
    const [typeClient, setTypeClient] = useState('Passager'); // Default value

    const [loading, setLoading] = useState(false);
    const { user, theme, language } = useAuth();

    // Get themed styles and translated strings
    const tTheme = themes[theme];
    const tStrings = translations[language];

    const handleSaveClient = async () => {
        if (!raisonSociale || !matriculeFiscale) {
            Alert.alert('Error', 'Raison Sociale and Matricule Fiscale are required.');
            return;
        }
        setLoading(true);

        // --- Insert all new fields into the database ---
        const { error } = await supabase
            .from('clients')
            .insert([{
                user_id: user.id,
                raison_sociale: raisonSociale,
                matricule_fiscale: matriculeFiscale,
                address: adresse,
                pays: pays,
                ville: ville,
                code_postale: codePostale,
                phone: numeroTelephone, // The column in the db is 'phone'
                type_client: typeClient,
                // We map raisonSociale to the 'name' column for compatibility
                name: raisonSociale,
            }]);

        if (error) {
            Alert.alert('Error', error.message);
        } else {
            Alert.alert('Success', 'Client added successfully!');
            navigation.goBack();
        }
        setLoading(false);
    };

    return (
        <ScrollView style={[styles.container, { backgroundColor: tTheme.background }]}>
            <Text style={[styles.label, { color: tTheme.text }]}>Raison Sociale*</Text>
            <TextInput
                style={[styles.input, { backgroundColor: tTheme.card, color: tTheme.text }]}
                placeholder="Company Name"
                placeholderTextColor={tTheme.text === '#FFFFFF' ? '#ccc' : '#888'}
                value={raisonSociale}
                onChangeText={setRaisonSociale}
            />

            <Text style={[styles.label, { color: tTheme.text }]}>Matricule Fiscale*</Text>
            <TextInput
                style={[styles.input, { backgroundColor: tTheme.card, color: tTheme.text }]}
                placeholder="Tax ID"
                placeholderTextColor={tTheme.text === '#FFFFFF' ? '#ccc' : '#888'}
                value={matriculeFiscale}
                onChangeText={setMatriculeFiscale}
            />

            <Text style={[styles.label, { color: tTheme.text }]}>Adresse</Text>
            <TextInput
                style={[styles.input, { backgroundColor: tTheme.card, color: tTheme.text, height: 80 }]}
                placeholder="Full Address"
                placeholderTextColor={tTheme.text === '#FFFFFF' ? '#ccc' : '#888'}
                value={adresse}
                onChangeText={setAdresse}
                multiline
            />

            <Text style={[styles.label, { color: tTheme.text }]}>Pays</Text>
            <TextInput
                style={[styles.input, { backgroundColor: tTheme.card, color: tTheme.text }]}
                placeholder="Country"
                placeholderTextColor={tTheme.text === '#FFFFFF' ? '#ccc' : '#888'}
                value={pays}
                onChangeText={setPays}
            />

            <Text style={[styles.label, { color: tTheme.text }]}>Ville</Text>
            <TextInput
                style={[styles.input, { backgroundColor: tTheme.card, color: tTheme.text }]}
                placeholder="City"
                placeholderTextColor={tTheme.text === '#FFFFFF' ? '#ccc' : '#888'}
                value={ville}
                onChangeText={setVille}
            />

            <Text style={[styles.label, { color: tTheme.text }]}>Code Postale</Text>
            <TextInput
                style={[styles.input, { backgroundColor: tTheme.card, color: tTheme.text }]}
                placeholder="Postal Code"
                placeholderTextColor={tTheme.text === '#FFFFFF' ? '#ccc' : '#888'}
                value={codePostale}
                onChangeText={setCodePostale}
                keyboardType="numeric"
            />

            <Text style={[styles.label, { color: tTheme.text }]}>Numéro de Téléphone</Text>
            <TextInput
                style={[styles.input, { backgroundColor: tTheme.card, color: tTheme.text }]}
                placeholder="Phone Number"
                placeholderTextColor={tTheme.text === '#FFFFFF' ? '#ccc' : '#888'}
                value={numeroTelephone}
                onChangeText={setNumeroTelephone}
                keyboardType="phone-pad"
            />

            <Text style={[styles.label, { color: tTheme.text }]}>Type de Client</Text>
            <View style={[styles.pickerContainer, { backgroundColor: tTheme.card }]}>
                <Picker
                    selectedValue={typeClient}
                    onValueChange={(itemValue) => setTypeClient(itemValue)}
                    style={{ color: tTheme.text }}
                    dropdownIconColor={tTheme.text}
                >
                    <Picker.Item label="Passager" value="Passager" />
                    <Picker.Item label="Super Client" value="Super Client" />
                </Picker>
            </View>

            <TouchableOpacity
                style={[styles.saveButton, { backgroundColor: tTheme.accent }]}
                onPress={handleSaveClient}
                disabled={loading}
            >
                <Ionicons name="save-outline" size={22} color="#fff" />
                <Text style={styles.saveButtonText}>
                    {loading ? "Saving..." : "Save Client"}
                </Text>
            </TouchableOpacity>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
    },
    label: {
        fontSize: 16,
        marginBottom: 8,
        fontWeight: 'bold',
    },
    input: {
        borderWidth: 1,
        borderColor: '#ccc',
        padding: 12,
        marginBottom: 18,
        borderRadius: 8,
        fontSize: 16,
    },
    pickerContainer: {
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 8,
        marginBottom: 20,
    },
    saveButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 15,
        borderRadius: 30,
        elevation: 3,
        marginTop: 10,
        marginBottom: 40,
    },
    saveButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
        marginLeft: 10,
    },
});