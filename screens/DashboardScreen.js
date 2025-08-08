import React, { useState, useCallback } from 'react';
import {
    View, Text, StyleSheet, TouchableOpacity, ActivityIndicator,
    RefreshControl, ScrollView, Animated, Easing, Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { themes, translations } from '../constants/AppConfig'; // <-- IMPORT FROM NEW FILE

export default function DashboardScreen({ navigation }) {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    
    // Get global state from context
    const { user, theme, language } = useAuth();
    
    // These lines will now work correctly because we are importing themes and translations
    const tStrings = translations[language];
    const tTheme = themes[theme];
    
    const username = user?.email ? user.email.split('@')[0].charAt(0).toUpperCase() + user.email.split('@')[0].slice(1) : tStrings.guest;
    
    // All other functions (spin, fetchDashboardStats, onRefresh) remain the same...
    const spinValue = new Animated.Value(0);
    const spin = () => {
        spinValue.setValue(0);
        Animated.timing(spinValue, { toValue: 1, duration: 800, easing: Easing.linear, useNativeDriver: true }).start();
    };
    const spinAnim = spinValue.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

    const fetchDashboardStats = async () => {
        const { data, error } = await supabase.rpc('get_dashboard_stats');
        if (error) {
            console.error('Error fetching dashboard stats:', error);
            Alert.alert('Error', 'Failed to fetch dashboard data.');
        } else {
            setStats(data[0]);
        }
        setLoading(false);
    };

    useFocusEffect(useCallback(() => {
        setLoading(true);
        fetchDashboardStats();
    }, []));

    const onRefresh = async () => {
        setRefreshing(true);
        spin();
        await fetchDashboardStats();
        setRefreshing(false);
    };


    if (loading) {
        return (
            <View style={[styles.centered, { backgroundColor: tTheme.background }]}>
                <ActivityIndicator size="large" color={tTheme.accent} />
            </View>
        );
    }

    // The JSX part of your component (return statement) was already correct.
    // It will now render properly with the fix above.
    return (
        <View style={{ flex: 1, backgroundColor: tTheme.background }}>
            <ScrollView
                contentContainerStyle={styles.container}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[tTheme.accent]} tintColor={tTheme.accent} />}
            >
                <View style={styles.header}>
                    <Text style={[styles.welcome, { color: tTheme.text }]} numberOfLines={1} ellipsizeMode="tail">
                        {tStrings.welcome}, {username}
                    </Text>
                </View>

                <View style={styles.grid}>
                   <View style={[styles.card, { backgroundColor: tTheme.card, shadowColor: tTheme.accent }]}>
                       <Animated.View style={{ transform: [{ rotate: spinAnim }] }}><Ionicons name="cash-outline" size={32} color={tTheme.icon} /></Animated.View>
                       <Text style={[styles.cardValue, { color: tTheme.accent }]}>${stats?.total_invoiced?.toLocaleString() || '0'}</Text>
                       <Text style={[styles.cardLabel, { color: tTheme.text }]}>{tStrings.totalInvoiced}</Text>
                   </View>
                   <View style={[styles.card, { backgroundColor: tTheme.card, shadowColor: tTheme.accent }]}>
                       <Animated.View style={{ transform: [{ rotate: spinAnim }] }}><Ionicons name="checkmark-circle-outline" size={32} color={tTheme.icon} /></Animated.View>
                       <Text style={[styles.cardValue, { color: tTheme.accent }]}>${stats?.total_paid?.toLocaleString() || '0'}</Text>
                       <Text style={[styles.cardLabel, { color: tTheme.text }]}>{tStrings.totalPaid}</Text>
                   </View>
                   <View style={[styles.card, { backgroundColor: tTheme.card, shadowColor: tTheme.accent }]}>
                       <Animated.View style={{ transform: [{ rotate: spinAnim }] }}><Ionicons name="timer-outline" size={32} color={tTheme.icon} /></Animated.View>
                       <Text style={[styles.cardValue, { color: tTheme.accent }]}>{stats?.awaiting_payment_count || '0'}</Text>
                       <Text style={[styles.cardLabel, { color: tTheme.text }]}>{tStrings.awaitingPayment}</Text>
                   </View>
                   <View style={[styles.card, { backgroundColor: tTheme.card, shadowColor: tTheme.accent }]}>
                       <Animated.View style={{ transform: [{ rotate: spinAnim }] }}><Ionicons name="people-outline" size={32} color={tTheme.icon} /></Animated.View>
                       <Text style={[styles.cardValue, { color: tTheme.accent }]}>{stats?.client_count || '0'}</Text>
                       <Text style={[styles.cardLabel, { color: tTheme.text }]}>{tStrings.totalClients}</Text>
                   </View>
                </View>

                <View style={styles.actions}>
                    <TouchableOpacity style={[styles.actionButton, { backgroundColor: tTheme.button }]} onPress={() => navigation.navigate('Invoices', { screen: 'CreateInvoice' })}>
                        <Ionicons name="add-circle-outline" size={22} color={tTheme.buttonText} />
                        <Text style={[styles.actionButtonText, { color: tTheme.buttonText }]}>{tStrings.createInvoice}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.actionButton, { backgroundColor: tTheme.button, marginTop: 12 }]} onPress={() => navigation.navigate('Clients', { screen: 'CreateClient' })}>
                        <Ionicons name="person-add-outline" size={22} color={tTheme.buttonText} />
                        <Text style={[styles.actionButtonText, { color: tTheme.buttonText }]}>{tStrings.createClient}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.actionButton, { backgroundColor: tTheme.button, marginTop: 12 }]} onPress={() => navigation.navigate('Quotes', { screen: 'CreateQuote' })}>
                        <Ionicons name="document-text-outline" size={22} color={tTheme.buttonText} />
                        <Text style={[styles.actionButtonText, { color: tTheme.buttonText }]}>{tStrings.createQuote}</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </View>
    );
}

// You need to copy the original styles here again.
const styles = StyleSheet.create({
    container: { flexGrow: 1, paddingHorizontal: 20, paddingTop: 10, paddingBottom: 40 },
    centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    header: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
        position: 'relative',
        height: 40,
    },
    welcome: {
        fontSize: 22,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
    card: {
        padding: 20, borderRadius: 16, width: '48%', marginBottom: 18, alignItems: 'center',
        shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 6, elevation: 4,
    },
    cardValue: { fontSize: 24, fontWeight: 'bold', marginTop: 8 },
    cardLabel: { fontSize: 15, marginTop: 6 },
    actions: { marginTop: 32 },
    actionButton: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        paddingVertical: 14, borderRadius: 30, elevation: 2,
    },
    actionButtonText: { fontSize: 17, fontWeight: 'bold', marginLeft: 8 },
});