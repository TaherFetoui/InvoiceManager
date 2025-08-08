import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Button, ActivityIndicator, Alert, ScrollView } from 'react-native';
import { supabase } from '../lib/supabase';
import { generateInvoiceHtml } from '../services/pdfGenerator';
import RNHTMLtoPDF from 'react-native-html-to-pdf';
import RNPrint from 'react-native-print';
import Share from 'react-native-share';

export default function InvoiceDetailScreen({ route }) {
    const { invoice_id } = route.params;
    const [invoice, setInvoice] = useState(null);
    const [client, setClient] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchInvoiceDetails = async () => {
            const { data, error } = await supabase
                .from('invoices')
                .select(`
                    *,
                    clients ( * )
                `)
                .eq('id', invoice_id)
                .single();

            if (error) {
                Alert.alert('Error', 'Failed to fetch invoice details.');
                console.error(error);
            } else {
                setInvoice(data);
                setClient(data.clients);
            }
            setLoading(false);
        };

        fetchInvoiceDetails();
    }, [invoice_id]);

    const createPDF = async () => {
        if (!invoice || !client) return;
        const html = generateInvoiceHtml(invoice, client);
        try {
            const { filePath } = await RNHTMLtoPDF.convert({
                html,
                fileName: `Invoice_${invoice.invoice_number}`,
                directory: 'Documents',
            });
            return filePath;
        } catch (error) {
            Alert.alert('Error', 'Failed to create PDF.');
            console.error(error);
            return null;
        }
    };

    const handlePrint = async () => {
        const filePath = await createPDF();
        if (filePath) {
            await RNPrint.print({ filePath });
        }
    };

    const handleDownload = async () => {
        const filePath = await createPDF();
        if (filePath) {
            try {
                await Share.open({
                    url: `file://${filePath}`,
                    type: 'application/pdf',
                    title: 'Download Invoice'
                });
            } catch (error) {
                if (error.message !== "User did not share") {
                    Alert.alert('Error', 'Could not share the file.');
                }
            }
        }
    };

    if (loading) {
        return <View style={styles.centered}><ActivityIndicator size="large" /></View>;
    }

    if (!invoice) {
        return <View style={styles.centered}><Text>Invoice not found.</Text></View>;
    }

    return (
        <ScrollView style={styles.container}>
            <Text style={styles.title}>Invoice: {invoice.invoice_number}</Text>
            <Text>Client: {client?.name}</Text>
            <Text>Total Amount: {invoice.total_amount.toFixed(3)} TND</Text>
            <Text>Status: {invoice.status}</Text>
            
            <View style={styles.buttonContainer}>
                <Button title="Print Invoice" onPress={handlePrint} />
                <View style={{ marginVertical: 5 }}/>
                <Button title="Download / Share" onPress={handleDownload} />
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    container: { flex: 1, padding: 20 },
    title: { fontSize: 22, fontWeight: 'bold', marginBottom: 10 },
    buttonContainer: { marginTop: 30 }
});