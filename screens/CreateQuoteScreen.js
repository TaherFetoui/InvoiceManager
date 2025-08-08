import React, { useState, useEffect } from 'react';
import { View, TextInput, Button, StyleSheet, Alert, ScrollView, Text } from 'react-native';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

// In a real app, you would use a Picker component.
// For simplicity, we'll use TextInput and the user will enter the client ID.

export default function CreateInvoiceScreen({ navigation }) {
  const [clients, setClients] = useState([]);
  const [selectedClientId, setSelectedClientId] = useState('');
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [totalAmount, setTotalAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    const fetchClients = async () => {
      const { data, error } = await supabase.from('clients').select('id, name');
      if (error) Alert.alert('Error fetching clients', error.message);
      else setClients(data);
    };
    fetchClients();
  }, []);

  const handleSaveInvoice = async () => {
    if (!selectedClientId || !invoiceNumber || !totalAmount) {
      Alert.alert('Error', 'Please fill all required fields.');
      return;
    }
    setLoading(true);
    const { error } = await supabase.from('invoices').insert([
      {
        user_id: user.id,
        client_id: selectedClientId,
        invoice_number: invoiceNumber,
        total_amount: parseFloat(totalAmount),
        issue_date: new Date().toISOString(),
        due_date: new Date(new Date().setDate(new Date().getDate() + 30)).toISOString(), // Due in 30 days
        status: 'awaiting_payment',
        items: [{ description: 'Service', quantity: 1, price: parseFloat(totalAmount) }], // Simplified item
      },
    ]);

    if (error) {
      Alert.alert('Error', error.message);
    } else {
      Alert.alert('Success', 'Invoice created!');
      navigation.goBack();
    }
    setLoading(false);
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.label}>Invoice Number*</Text>
      <TextInput style={styles.input} placeholder="e.g., INV-001" value={invoiceNumber} onChangeText={setInvoiceNumber} />
      
      <Text style={styles.label}>Total Amount*</Text>
      <TextInput style={styles.input} placeholder="e.g., 1500.00" value={totalAmount} onChangeText={setTotalAmount} keyboardType="numeric" />

      <Text style={styles.label}>Select Client*</Text>
      <Text style={styles.pickerInfo}>Enter Client ID below. In a real app, this would be a dropdown picker.</Text>
      {clients.map(c => <Text key={c.id}>{c.name} (ID: {c.id})</Text>)}
      <TextInput style={styles.input} placeholder="Paste Client ID here" value={selectedClientId} onChangeText={setSelectedClientId} />

      <Button title={loading ? "Saving..." : "Save Invoice"} onPress={handleSaveInvoice} disabled={loading} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  label: { fontSize: 16, marginBottom: 5, fontWeight: 'bold' },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 10, marginBottom: 15, borderRadius: 5 },
  pickerInfo: { fontStyle: 'italic', color: '#666', marginBottom: 10 },
});