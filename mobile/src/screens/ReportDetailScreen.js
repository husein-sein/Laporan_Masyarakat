import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  Image, 
  TouchableOpacity, 
  ActivityIndicator,
  Dimensions,
  Platform,
  StatusBar
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  ChevronLeft, 
  MapPin, 
  Clock, 
  User, 
  ThumbsUp, 
  MessageSquare,
  ShieldAlert,
  CheckCircle2
} from 'lucide-react-native';

import MapView, { Marker } from 'react-native-maps';

export default function ReportDetailScreen({ route, navigation }) {
  const { id } = route.params;
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDetail();
  }, [id]);

  const fetchDetail = async () => {
    try {
      const res = await api.get(`/laporan/${id}`);
      setData(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (status) => {
    try {
      await api.put(`/laporan/${id}/status`, { status });
      fetchDetail();
      alert('Status berhasil diubah');
    } catch (err) {
      alert('Gagal mengubah status');
    }
  };

  if (loading) return <View style={styles.loading}><ActivityIndicator size="large" color="#2563eb" /></View>;
  if (!data) return <View style={styles.loading}><Text>Laporan tidak ditemukan</Text></View>;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ChevronLeft size={24} color="#0f172a" strokeWidth={3} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>DETAIL LAPORAN</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content}>
        {data.images && data.images.length > 0 && (
          <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} style={styles.imageGallery}>
            {data.images.map((img, i) => (
              <Image key={i} source={{ uri: `${api.defaults.baseURL.replace('/api', '')}/${img}` }} style={styles.galleryImage} />
            ))}
          </ScrollView>
        )}

        <View style={styles.infoContainer}>
          <View style={styles.badgeRow}>
            <View style={[styles.badge, { backgroundColor: getStatusColor(data.status) }]}>
              <Text style={styles.badgeText}>{data.status}</Text>
            </View>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryText}>{data.category_name}</Text>
            </View>
          </View>

          <Text style={styles.title}>{data.title}</Text>

          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <User size={14} color="#64748b" />
              <Text style={styles.metaText}>{data.user_name}</Text>
            </View>
            <View style={styles.metaItem}>
              <Clock size={14} color="#64748b" />
              <Text style={styles.metaText}>{new Date(data.created_at).toLocaleTimeString()}</Text>
            </View>
          </View>

          {data.location && (
            <View style={styles.locationRow}>
              <MapPin size={16} color="#2563eb" />
              <Text style={styles.locationText}>{data.location}</Text>
            </View>
          )}

          <View style={styles.divider} />

          <Text style={styles.description}>{data.description}</Text>

          {data.latitude && data.longitude && (
            <View style={styles.mapSection}>
              <Text style={styles.adminTitle}>LOKASI DI PETA</Text>
              <View style={styles.mapContainer}>
                <MapView 
                  style={styles.map}
                  initialRegion={{
                    latitude: data.latitude,
                    longitude: data.longitude,
                    latitudeDelta: 0.005,
                    longitudeDelta: 0.005,
                  }}
                >
                  <Marker coordinate={{ latitude: data.latitude, longitude: data.longitude }} />
                </MapView>
              </View>
            </View>
          )}

          {user.role !== 'user' && (
            <View style={styles.adminActions}>
              <View style={styles.adminHeader}>
                <ShieldAlert size={20} color="#0f172a" strokeWidth={3} />
                <Text style={styles.adminTitle}>MODERASI PETUGAS</Text>
              </View>
              {data.status === 'selesai' ? (
                <View style={styles.finalStatusContainer}>
                   <CheckCircle2 size={24} color="#10b981" />
                   <Text style={styles.finalStatusText}>Laporan ini telah dituntaskan.</Text>
                </View>
              ) : (
                <View style={styles.actionGrid}>
                  {['diproses', 'selesai', 'ditolak'].map(s => (
                    <TouchableOpacity 
                      key={s} 
                      style={[styles.actionBtn, data.status === s && styles.actionBtnActive]} 
                      onPress={() => handleUpdateStatus(s)}
                    >
                      <Text style={[styles.actionBtnText, data.status === s && styles.actionBtnTextActive]}>{s}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
          )}

        </View>

        <View style={styles.commentSection}>
          <Text style={styles.sectionTitle}>DISKUSI LAPORAN</Text>
          <View style={styles.emptyComments}>
            <MessageSquare size={40} color="#cbd5e1" />
            <Text style={styles.emptyText}>Belum ada tanggapan</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const getStatusColor = (status) => {
  switch (status) {
    case 'selesai': return '#10b981';
    case 'ditolak': return '#f43f5e';
    case 'diproses': return '#6366f1';
    default: return '#f59e0b';
  }
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { height: 60, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 10, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  backButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '900', fontStyle: 'italic', color: '#0f172a', letterSpacing: -0.5 },
  content: { flex: 1 },
  imageGallery: { height: 300, backgroundColor: '#f1f5f9' },
  galleryImage: { width, height: 300, resizeMode: 'cover' },
  infoContainer: { padding: 25 },
  badgeRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  badge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1 },
  categoryBadge: { backgroundColor: '#f1f5f9', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10, borderWidth: 1, borderColor: '#e2e8f0' },
  categoryText: { color: '#64748b', fontSize: 11, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1 },
  title: { fontSize: 26, fontWeight: '900', fontStyle: 'italic', color: '#0f172a', marginBottom: 15, lineHeight: 32, textTransform: 'uppercase', letterSpacing: -0.5 },
  metaRow: { flexDirection: 'row', gap: 20, marginBottom: 15 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaText: { fontSize: 13, fontWeight: '800', color: '#64748b', textTransform: 'uppercase' },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 5 },
  locationText: { fontSize: 14, fontWeight: '900', color: '#2563eb' },
  divider: { height: 2, backgroundColor: '#e2e8f0', marginVertical: 25 },
  description: { fontSize: 16, color: '#1e293b', lineHeight: 26, fontWeight: '600' },
  mapSection: { marginTop: 30 },
  mapContainer: { height: 200, width: '100%', borderRadius: 24, overflow: 'hidden', marginTop: 15, borderWidth: 2, borderColor: '#e2e8f0' },
  map: { width: '100%', height: '100%' },
  adminActions: { marginTop: 40, backgroundColor: '#f8fafc', padding: 20, borderRadius: 24, borderWidth: 2, borderStyle: 'dashed', borderColor: '#cbd5e1' },
  adminHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 20 },
  adminTitle: { fontSize: 15, fontWeight: '900', fontStyle: 'italic', color: '#0f172a', textTransform: 'uppercase', letterSpacing: 1 },
  actionGrid: { flexDirection: 'row', gap: 10 },
  actionBtn: { flex: 1, backgroundColor: '#fff', paddingVertical: 12, borderRadius: 12, alignItems: 'center', borderWidth: 2, borderColor: '#e2e8f0' },
  actionBtnActive: { backgroundColor: '#0f172a', borderColor: '#0f172a' },
  actionBtnText: { fontSize: 12, fontWeight: '900', color: '#64748b', textTransform: 'uppercase', letterSpacing: 1 },
  actionBtnTextActive: { color: '#fff' },
  finalStatusContainer: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 12, 
    padding: 10, 
    backgroundColor: '#ecfdf5', 
    borderRadius: 16,
    justifyContent: 'center'
  },
  finalStatusText: { 
    fontSize: 13, 
    fontWeight: '800', 
    color: '#059669',
    textTransform: 'uppercase',
    letterSpacing: 0.5
  },
  commentSection: { padding: 25, borderTopWidth: 8, borderTopColor: '#f8fafc' },

  sectionTitle: { fontSize: 20, fontWeight: '900', fontStyle: 'italic', color: '#0f172a', marginBottom: 30, letterSpacing: -0.5 },
  emptyComments: { alignItems: 'center', paddingVertical: 40 },
  emptyText: { marginTop: 15, color: '#94a3b8', fontWeight: '800', textTransform: 'uppercase' }
});
