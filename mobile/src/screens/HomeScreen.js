import React, { useState, useEffect, useCallback } from 'react';
import { 
  View, 
  Text, 
  FlatList, 
  StyleSheet, 
  TouchableOpacity, 
  RefreshControl,
  StatusBar,
  Dimensions,
  ScrollView,
  Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { io } from 'socket.io-client';
import { 
  FileText, 
  PlusCircle,
  Search,
  Clock, 
  CheckCircle2, 
  XCircle,
  AlertCircle,
  ShieldCheck,
  Activity,
  ChevronRight,
  Zap,
  Bell,
  User,
  LogOut
} from 'lucide-react-native';

const { width } = Dimensions.get('window');

export default function HomeScreen({ navigation }) {
  const { user, logout } = useAuth();
  const [stats, setStats] = useState({ 
    counts: { total_reports: 0, pending_reports: 0, process_reports: 0, completed_reports: 0, rejected_reports: 0, total_users: 0 },
    recentActivity: [] 
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchDashboardData = async () => {
    try {
      const res = await api.get('/laporan/stats');
      setStats(res.data.data);
    } catch (err) {
      console.error(err);
      if (err.response?.status === 401) {
        alert('Sesi Anda telah habis. Silakan login kembali.');
        logout();
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();

    // Connect to Socket.IO server
    const serverUrl = api.defaults.baseURL.replace('/api', '');
    const socket = io(serverUrl);

    socket.on('connect', () => {
      console.log('✅ Connected to real-time server');
    });

    socket.on('status_updated', (data) => {
      console.log('🔄 Report status updated:', data);
      // Re-fetch data automatically
      fetchDashboardData();
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchDashboardData().finally(() => setRefreshing(false));
  }, []);

  const statCards = [
    { name: 'TOTAL LAPORAN', value: stats.counts.total_reports, icon: <FileText size={24} color="#fff" />, bg: '#2563eb' },
    { name: 'MENUNGGU', value: stats.counts.pending_reports, icon: <Clock size={24} color="#fff" />, bg: '#f59e0b' },
    { name: 'DIPROSES', value: stats.counts.process_reports, icon: <Zap size={24} color="#fff" />, bg: '#06b6d4' },
    { name: 'SELESAI', value: stats.counts.completed_reports, icon: <CheckCircle2 size={24} color="#fff" />, bg: '#10b981' },
    { name: 'DITOLAK', value: stats.counts.rejected_reports, icon: <XCircle size={24} color="#fff" />, bg: '#f43f5e' },
  ];

  const getStatusStyle = (status) => {
    switch (status) {
      case 'selesai': return { color: '#10b981', bg: '#ecfdf5', icon: <CheckCircle2 size={20} color="#10b981" /> };
      case 'ditolak': return { color: '#f43f5e', bg: '#fff1f2', icon: <XCircle size={20} color="#f43f5e" /> };
      case 'diproses': return { color: '#3b82f6', bg: '#eff6ff', icon: <FileText size={20} color="#3b82f6" /> };
      default: return { color: '#f59e0b', bg: '#fffbeb', icon: <Clock size={20} color="#f59e0b" /> };
    }
  };

  const renderItem = ({ item }) => {
    const s = getStatusStyle(item.status);
    return (
      <TouchableOpacity 
        style={styles.listItem}
        onPress={() => item.id && navigation.navigate('ReportDetail', { id: item.id })}
      >
        <View style={[styles.listIconBox, { backgroundColor: s.bg }]}>
          {s.icon}
        </View>
        <View style={styles.listContent}>
          <View style={styles.listHeaderRow}>
            <Text style={styles.listTitle} numberOfLines={1}>{item.title || item.activity}</Text>
            <View style={[styles.listBadge, { backgroundColor: s.bg }]}>
              <Text style={[styles.listBadgeText, { color: s.color }]}>{item.status || 'system'}</Text>
            </View>
          </View>
          <Text style={styles.listMeta}>
            <Text style={{ color: '#2563eb', fontWeight: '900' }}>{item.user_name || 'System'}</Text> • {item.category_name} • {new Date(item.created_at || item.timestamp).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
          </Text>
        </View>
        <ChevronRight size={20} color="#cbd5e1" />
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.topNav}>
        <View>
          <Text style={styles.navLogoText}>PENGADUAN<Text style={{ color: '#2563eb' }}>MASYARAKAT</Text></Text>
        </View>
        <View style={styles.navActions}>
          <TouchableOpacity onPress={() => navigation.navigate('Notifications')} style={styles.navIcon}>
            <Bell size={24} color="#0f172a" />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.navigate('Profile')} style={styles.navIcon}>
            <User size={24} color="#0f172a" />
          </TouchableOpacity>
          <TouchableOpacity onPress={logout} style={styles.navIcon}>
            <LogOut size={24} color="#f43f5e" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Hero Card */}
        <View style={styles.heroCardWrapper}>
          <View style={styles.heroCardShadow} />
          <View style={styles.heroCard}>
            <View style={styles.heroContent}>
              <Text style={styles.heroTitle}>
                HALO, <Text style={styles.heroTitleHighlight}>{user?.name?.toUpperCase()}</Text>
              </Text>
              <Text style={styles.heroSubtitle}>
                SELAMAT DATANG DI DASHBOARD PENGADUAN
              </Text>
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <TouchableOpacity 
                  style={[styles.heroButton, { flex: 1 }]}
                  onPress={() => navigation.navigate('CreateReport')}
                >
                  <PlusCircle size={18} color="#fff" strokeWidth={3} />
                  <Text style={styles.heroButtonText}>BUAT LAPORAN</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={[styles.heroButton, { flex: 1, backgroundColor: '#0f172a', shadowColor: '#0f172a' }]}
                  onPress={() => navigation.navigate('Explore')}
                >
                  <Search size={18} color="#fff" strokeWidth={3} />
                  <Text style={styles.heroButtonText}>EXPLORE</Text>
                </TouchableOpacity>
              </View>
            </View>
            <Activity size={100} color="rgba(37,99,235,0.1)" style={styles.heroBgIcon} />
          </View>
        </View>

        {/* Admin Stats */}
        {user?.role !== 'user' && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.statsScroll} contentContainerStyle={styles.statsContent}>
            {statCards.map((s, i) => (
              <View key={i} style={styles.statCard}>
                <View style={[styles.statIconBox, { backgroundColor: s.bg }]}>
                  {s.icon}
                </View>
                <Text style={styles.statLabel}>{s.name}</Text>
                <Text style={styles.statValue}>{s.value}</Text>
              </View>
            ))}
          </ScrollView>
        )}

        {/* Recent Reports Section */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <FileText size={24} color="#2563eb" strokeWidth={3} />
              <Text style={styles.sectionTitle}>{user?.role === 'user' ? 'STATUS LAPORAN SAYA' : 'AKTIVITAS TERBARU'}</Text>
            </View>
            <View style={styles.yellowLine} />
          </View>
          
          <View style={styles.listContainer}>
            {stats.recentActivity.length === 0 ? (
              <View style={styles.emptyState}>
                <View style={styles.emptyIconBox}>
                  <AlertCircle size={32} color="#94a3b8" />
                </View>
                <Text style={styles.emptyText}>BELUM ADA LAPORAN TERCATAT</Text>
              </View>
            ) : (
              stats.recentActivity.map((item, idx) => (
                <View key={idx}>
                  {renderItem({ item })}
                  {idx !== stats.recentActivity.length - 1 && <View style={styles.listDivider} />}
                </View>
              ))
            )}
          </View>
        </View>

        {/* Security Panel */}
        <View style={styles.securityPanel}>
          <View style={styles.securityIconBox}>
            <ShieldCheck size={28} color="#fff" />
          </View>
          <Text style={styles.securityTitle}>SISTEM TERVERIFIKASI</Text>
          <Text style={styles.securityDesc}>Setiap laporan Anda diproses melalui sistem yang aman dan terenkripsi.</Text>
          <ShieldCheck size={150} color="rgba(255,255,255,0.05)" style={styles.securityBgIcon} />
        </View>

        {/* Operational Status */}
        <View style={styles.statusPanel}>
          <View style={styles.statusHeaderRow}>
            <Text style={styles.statusTitle}>STATUS OPERASIONAL</Text>
            <View style={styles.pulseDot} />
          </View>
          <View style={styles.statusBarBg}>
            <View style={styles.statusBarFill} />
          </View>
          <View style={styles.statusTextRow}>
            <Text style={styles.statusLabel}>SISTEM NORMAL</Text>
            <Text style={styles.statusUptime}>99.9% UPTIME</Text>
          </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc', paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
  topNav: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9'
  },
  navLogoText: { fontSize: 16, fontWeight: '900', color: '#0f172a', fontStyle: 'italic', letterSpacing: -0.5 },
  navActions: { flexDirection: 'row', gap: 15 },
  scrollContent: { padding: 20, paddingBottom: 50 },
  
  heroCardWrapper: { position: 'relative', marginBottom: 24 },
  heroCardShadow: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: '#2563eb',
    opacity: 0.2,
    borderRadius: 30,
    transform: [{ rotate: '-2deg' }]
  },
  heroCard: {
    backgroundColor: '#fff',
    borderRadius: 30,
    padding: 24,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    overflow: 'hidden',
    position: 'relative'
  },
  heroContent: { zIndex: 10 },
  heroTitle: { fontSize: 32, fontWeight: '900', fontStyle: 'italic', color: '#0f172a', textTransform: 'uppercase', letterSpacing: -1, lineHeight: 36 },
  heroTitleHighlight: { color: '#2563eb', textDecorationLine: 'underline', textDecorationColor: '#facc15' },
  heroSubtitle: { fontSize: 12, fontWeight: '900', color: '#94a3b8', marginTop: 10, marginBottom: 20, letterSpacing: 1 },
  heroButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2563eb',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 16,
    gap: 10,
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
    alignSelf: 'flex-start'
  },
  heroButtonText: { color: '#fff', fontSize: 14, fontWeight: '900', fontStyle: 'italic', letterSpacing: -0.5 },
  heroBgIcon: { position: 'absolute', right: -20, top: 10, transform: [{ rotate: '-12deg' }] },

  statsScroll: { marginBottom: 24 },
  statsContent: { gap: 12 },
  statCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    width: 140
  },
  statIconBox: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  statLabel: { fontSize: 10, fontWeight: '900', color: '#64748b', letterSpacing: 1, marginBottom: 5 },
  statValue: { fontSize: 28, fontWeight: '900', fontStyle: 'italic', color: '#0f172a', letterSpacing: -1 },

  sectionContainer: {
    backgroundColor: '#fff',
    borderRadius: 30,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 24,
    overflow: 'hidden'
  },
  sectionHeader: { padding: 24, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  sectionTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  sectionTitle: { fontSize: 18, fontWeight: '900', fontStyle: 'italic', color: '#0f172a', letterSpacing: -0.5 },
  yellowLine: { width: 40, height: 4, backgroundColor: '#facc15', borderRadius: 2, marginTop: 10 },
  
  listContainer: { paddingBottom: 10 },
  listItem: { flexDirection: 'row', alignItems: 'center', padding: 20 },
  listIconBox: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginRight: 16 },
  listContent: { flex: 1 },
  listHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  listTitle: { fontSize: 16, fontWeight: '900', color: '#0f172a', flex: 1, marginRight: 10 },
  listBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  listBadgeText: { fontSize: 9, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1 },
  listMeta: { fontSize: 11, fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 0.5 },
  listDivider: { height: 1, backgroundColor: '#f1f5f9', marginHorizontal: 20 },

  emptyState: { padding: 40, alignItems: 'center' },
  emptyIconBox: { width: 64, height: 64, borderRadius: 20, backgroundColor: '#f1f5f9', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  emptyText: { fontSize: 12, fontWeight: '900', color: '#94a3b8', letterSpacing: 1 },

  securityPanel: {
    backgroundColor: '#2563eb',
    borderRadius: 30,
    padding: 30,
    position: 'relative',
    overflow: 'hidden',
    marginBottom: 24
  },
  securityIconBox: { width: 56, height: 56, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center', marginBottom: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  securityTitle: { fontSize: 24, fontWeight: '900', fontStyle: 'italic', color: '#fff', letterSpacing: -0.5, marginBottom: 10 },
  securityDesc: { fontSize: 14, fontWeight: '600', color: '#bfdbfe', lineHeight: 22 },
  securityBgIcon: { position: 'absolute', bottom: -20, right: -20, transform: [{ rotate: '12deg' }] },

  statusPanel: {
    backgroundColor: '#fff',
    borderRadius: 30,
    padding: 24,
    borderWidth: 1,
    borderColor: '#e2e8f0'
  },
  statusHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  statusTitle: { fontSize: 10, fontWeight: '900', color: '#0f172a', letterSpacing: 2 },
  pulseDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#10b981' },
  statusBarBg: { height: 12, backgroundColor: '#f1f5f9', borderRadius: 6, overflow: 'hidden', marginBottom: 10 },
  statusBarFill: { width: '100%', height: '100%', backgroundColor: '#10b981' },
  statusTextRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  statusLabel: { fontSize: 10, fontWeight: '900', color: '#64748b', letterSpacing: 1 },
  statusUptime: { fontSize: 10, fontWeight: '900', color: '#10b981', letterSpacing: 1 }
});
