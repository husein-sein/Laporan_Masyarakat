import React, { useState, useEffect, useCallback } from 'react';
import { 
  View, 
  Text, 
  FlatList, 
  StyleSheet, 
  TouchableOpacity, 
  RefreshControl,
  StatusBar,
  Platform,
  ImageBackground,
  Dimensions
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import api from '../services/api';
import { 
  ChevronLeft,
  Image as ImageIcon,
  Search
} from 'lucide-react-native';

const { width } = Dimensions.get('window');

export default function ExploreScreen({ navigation }) {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchReports = async () => {
    try {
      const res = await api.get('/laporan');
      if (res.data && res.data.success) {
        setReports(res.data.data);
      }
    } catch (err) {
      console.error(err);
      alert('Gagal mengambil data laporan');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchReports().finally(() => setRefreshing(false));
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'selesai': return '#10b981';
      case 'ditolak': return '#f43f5e';
      case 'diproses': return '#3b82f6';
      default: return '#f59e0b';
    }
  };

  const renderItem = ({ item, index }) => {
    // Generate full URL for image if it exists
    const hasImage = item.images && item.images.length > 0;
    const imageUrl = hasImage ? `${api.defaults.baseURL.replace('/api', '')}/${item.images[0]}` : null;
    const statusColor = getStatusColor(item.status);

    // Make some items slightly taller for a pseudo-masonry look if desired, 
    // or keep them uniform for a clean grid. We'll use uniform for better FlatList support.
    const height = 200;

    return (
      <TouchableOpacity 
        style={[styles.card, { height }]}
        onPress={() => item.id && navigation.navigate('ReportDetail', { id: item.id })}
        activeOpacity={0.8}
      >
        {hasImage ? (
          <ImageBackground source={{ uri: imageUrl }} style={styles.cardImage} imageStyle={styles.cardImageInner}>
            <View style={styles.overlay} />
            <View style={styles.cardContent}>
              <View style={[styles.statusBadge, { backgroundColor: statusColor }]}>
                <Text style={styles.statusText}>{item.status || 'PENDING'}</Text>
              </View>
              <View>
                <Text style={styles.cardTitle} numberOfLines={2}>{item.title}</Text>
                <Text style={styles.cardSubtitle} numberOfLines={1}>{item.category_name}</Text>
              </View>
            </View>
          </ImageBackground>
        ) : (
          <View style={[styles.cardImage, styles.noImageBox]}>
            <ImageIcon size={32} color="#cbd5e1" />
            <View style={styles.cardContent}>
              <View style={[styles.statusBadge, { backgroundColor: statusColor }]}>
                <Text style={styles.statusText}>{item.status || 'PENDING'}</Text>
              </View>
              <View>
                <Text style={[styles.cardTitle, { color: '#0f172a' }]} numberOfLines={2}>{item.title}</Text>
                <Text style={[styles.cardSubtitle, { color: '#64748b' }]} numberOfLines={1}>{item.category_name}</Text>
              </View>
            </View>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeBtn}>
          <ChevronLeft size={24} color="#0f172a" strokeWidth={3} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>EXPLORE LAPORAN</Text>
        <View style={{ width: 44 }} />
      </View>

      {/* Grid */}
      <FlatList
        data={reports}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        numColumns={2}
        contentContainerStyle={styles.listContainer}
        columnWrapperStyle={styles.row}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          !loading && (
            <View style={styles.emptyState}>
              <View style={styles.emptyIconBox}>
                <Search size={32} color="#94a3b8" />
              </View>
              <Text style={styles.emptyText}>BELUM ADA LAPORAN</Text>
            </View>
          )
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc', paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
  header: {
    height: 70,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9'
  },
  closeBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', marginLeft: -10 },
  headerTitle: { fontSize: 16, fontWeight: '900', fontStyle: 'italic', color: '#0f172a', letterSpacing: -0.5 },
  
  listContainer: { padding: 20, paddingBottom: 40 },
  row: { justifyContent: 'space-between', marginBottom: 20, gap: 15 },
  
  card: { flex: 1, maxWidth: '48%', borderRadius: 20, overflow: 'hidden', backgroundColor: '#fff', shadowColor: '#0f172a', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  cardImage: { flex: 1, width: '100%', height: '100%', justifyContent: 'space-between' },
  cardImageInner: { borderRadius: 20 },
  noImageBox: { backgroundColor: '#f1f5f9', justifyContent: 'center', alignItems: 'center' },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(15, 23, 42, 0.4)', borderRadius: 20 },
  
  cardContent: { flex: 1, padding: 12, justifyContent: 'space-between' },
  statusBadge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  statusText: { color: '#fff', fontSize: 9, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1 },
  
  cardTitle: { color: '#fff', fontSize: 13, fontWeight: '900', textTransform: 'uppercase', marginBottom: 4, lineHeight: 18 },
  cardSubtitle: { color: '#cbd5e1', fontSize: 10, fontWeight: '800', textTransform: 'uppercase' },

  emptyState: { padding: 40, alignItems: 'center', marginTop: 80 },
  emptyIconBox: { width: 64, height: 64, borderRadius: 20, backgroundColor: '#f1f5f9', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  emptyText: { fontSize: 12, fontWeight: '900', color: '#94a3b8', letterSpacing: 1 },
});
