import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  ScrollView, 
  Image,
  ActivityIndicator,
  SafeAreaView,
  StatusBar,
  Dimensions,
  Platform
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import api from '../services/api';
import { 
  ChevronLeft, 
  Camera, 
  MapPin, 
  Send, 
  X, 
  AlertCircle,
  Tag,
  Target,
  Search as SearchIcon
} from 'lucide-react-native';
import MapView, { Marker } from 'react-native-maps';

const { width } = Dimensions.get('window');

export default function CreateReportScreen({ navigation }) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [location, setLocation] = useState('');
  const [priority, setPriority] = useState('low');
  const [search, setSearch] = useState('');
  const [searchLoading, setSearchLoading] = useState(false);
  const [image, setImage] = useState(null);
  const [region, setRegion] = useState({
    latitude: -6.200000,
    longitude: 106.816666,
    latitudeDelta: 0.01,
    longitudeDelta: 0.01,
  });

  useEffect(() => {
    api.get('/categories').then(res => setCategories(res.data.data));
  }, []);

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.8,
    });
    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const handleSearch = async () => {
    if (!search) return;
    setSearchLoading(true);
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(search)}`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'LaporanMasyarakatDevTest/1.0 (husein.tester@gmail.com)'
        }
      });
      
      if (!res.ok) {
        throw new Error(`Nominatim error: ${res.status}`);
      }

      const data = await res.json();
      if (data && data.length > 0) {
        const { lat, lon } = data[0];
        const newPos = {
          latitude: parseFloat(lat),
          longitude: parseFloat(lon),
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        };
        setRegion(newPos);
      } else {
        alert("Lokasi tidak ditemukan");
      }
    } catch (err) {
      console.error(err);
      alert("Error pencarian map: " + (err.message || "Terjadi kesalahan"));
    } finally {
      setSearchLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!title || !description || !categoryId) return alert('Mohon lengkapi detail laporan Anda.');
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('category_id', categoryId);
      formData.append('location', location);
      formData.append('priority', priority);
      formData.append('latitude', region.latitude);
      formData.append('longitude', region.longitude);

      if (image) {
        const filename = image.split('/').pop();
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : `image`;
        formData.append('images', {
          uri: image,
          name: filename,
          type,
        });
      }

      await api.post('/laporan', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      alert('Terima kasih! Laporan Anda telah berhasil terkirim dan akan segera diproses.');
      navigation.goBack();
    } catch (err) {
      alert('Maaf, terjadi kesalahan saat mengirim laporan.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      {/* Premium Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeBtn}>
          <X size={24} color="#0f172a" strokeWidth={3} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>BUAT PENGADUAN</Text>
        <TouchableOpacity 
          activeOpacity={0.8}
          style={[styles.sendButton, (!title || !description || !categoryId) && styles.disabled]} 
          onPress={handleSubmit}
          disabled={loading || !title || !description || !categoryId}
        >
          {loading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Send size={20} color="#fff" />
          )}
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Input Section */}
        <View style={styles.inputSection}>
          <TextInput 
            style={styles.titleInput}
            placeholder="SUBJEK LAPORAN"
            placeholderTextColor="#94a3b8"
            value={title}
            onChangeText={setTitle}
            multiline
          />
          <View style={styles.divider} />
          <TextInput 
            style={styles.descInput}
            placeholder="Jelaskan secara detail masalah yang Anda temui..."
            placeholderTextColor="#94a3b8"
            value={description}
            onChangeText={setDescription}
            multiline
          />
        </View>

        <View style={styles.optionsSection}>
          {/* Media Picker */}
          <TouchableOpacity style={styles.mediaPicker} onPress={pickImage}>
            {image ? (
              <Image source={{ uri: image }} style={styles.previewImage} />
            ) : (
              <>
                <View style={styles.mediaIconBox}>
                  <Camera size={24} color="#2563eb" />
                </View>
                <View>
                  <Text style={styles.mediaTitle}>Lampirkan Foto Bukti</Text>
                  <Text style={styles.mediaSubtitle}>Unggah bukti foto yang relevan</Text>
                </View>
              </>
            )}
          </TouchableOpacity>

          {/* Category Selection */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Tag size={16} color="#64748b" />
              <Text style={styles.sectionLabel}>Pilih Kategori</Text>
            </View>
            <View style={styles.categoryWrap}>
              {categories.map(c => (
                <TouchableOpacity 
                  key={c.id} 
                  style={[styles.cBadge, categoryId == c.id && styles.cActive]}
                  onPress={() => setCategoryId(c.id)}
                >
                  <Text style={[styles.cText, categoryId == c.id && styles.cActiveText]}>{c.name}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Priority Selection */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <AlertCircle size={16} color="#64748b" />
              <Text style={styles.sectionLabel}>Tingkat Prioritas</Text>
            </View>
            <View style={styles.priorityRow}>
              {['low', 'medium', 'high'].map(p => {
                const isActive = priority === p;
                const colors = { low: '#10b981', medium: '#f59e0b', high: '#ef4444' };
                return (
                  <TouchableOpacity 
                    key={p} 
                    style={[styles.pBadge, isActive && { backgroundColor: colors[p], borderColor: colors[p] }]}
                    onPress={() => setPriority(p)}
                  >
                    <Text style={[styles.pText, isActive && { color: '#fff' }]}>{p.toUpperCase()}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Location Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <MapPin size={16} color="#64748b" />
              <Text style={styles.sectionLabel}>Lokasi Kejadian</Text>
            </View>
            <View style={styles.locationInputBox}>
              <TextInput 
                style={styles.locationInput}
                placeholder="Alamat lengkap (opsional)"
                placeholderTextColor="#94a3b8"
                value={location}
                onChangeText={setLocation}
              />
            </View>

            <View style={styles.searchBox}>
              <TextInput 
                style={styles.searchInput}
                placeholder="Cari titik di peta..."
                placeholderTextColor="#94a3b8"
                value={search}
                onChangeText={setSearch}
              />
              <TouchableOpacity 
                style={styles.searchBtn} 
                onPress={handleSearch}
                disabled={searchLoading}
              >
                {searchLoading ? <ActivityIndicator size="small" color="#fff" /> : <SearchIcon size={18} color="#fff" />}
              </TouchableOpacity>
            </View>

            <View style={styles.mapCard}>
              <MapView 
                style={styles.map}
                region={region}
                onPress={(e) => setRegion({ ...region, ...e.nativeEvent.coordinate })}
              >
                <Marker coordinate={region} pinColor="#2563eb" />
              </MapView>
              <View style={styles.mapOverlay}>
                <Target size={16} color="#2563eb" />
                <Text style={styles.mapOverlayText}>Ketuk peta untuk geser titik</Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
  header: {
    height: 70,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9'
  },
  closeBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '900', fontStyle: 'italic', color: '#0f172a', letterSpacing: -0.5 },
  sendButton: { 
    width: 44, 
    height: 44, 
    borderRadius: 14, 
    backgroundColor: '#2563eb', 
    alignItems: 'center', 
    justifyContent: 'center',
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8
  },
  disabled: { backgroundColor: '#cbd5e1', shadowOpacity: 0 },
  scrollContent: { paddingBottom: 60 },
  inputSection: { padding: 24, paddingBottom: 12 },
  titleInput: { fontSize: 24, fontWeight: '900', fontStyle: 'italic', color: '#0f172a', marginBottom: 12, textTransform: 'uppercase', borderBottomWidth: 2, borderBottomColor: '#e2e8f0', paddingBottom: 8 },
  divider: { height: 2, backgroundColor: '#e2e8f0', marginBottom: 16, width: 60, borderRadius: 1 },
  descInput: { fontSize: 16, color: '#1e293b', fontWeight: '600', lineHeight: 26, minHeight: 120, textAlignVertical: 'top', backgroundColor: '#f8fafc', borderWidth: 1.5, borderColor: '#e2e8f0', borderRadius: 16, padding: 16 },
  optionsSection: { paddingHorizontal: 24 },
  mediaPicker: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#f8fafc', 
    padding: 16, 
    borderRadius: 24, 
    borderWidth: 1.5, 
    borderColor: '#f1f5f9',
    marginBottom: 32 
  },
  previewImage: {
    width: '100%',
    height: 150,
    borderRadius: 16,
    resizeMode: 'cover'
  },
  mediaIconBox: { 
    width: 48, 
    height: 48, 
    borderRadius: 14, 
    backgroundColor: '#eff6ff', 
    alignItems: 'center', 
    justifyContent: 'center', 
    marginRight: 16 
  },
  mediaTitle: { fontSize: 15, fontWeight: '900', color: '#0f172a', textTransform: 'uppercase' },
  mediaSubtitle: { fontSize: 11, color: '#94a3b8', marginTop: 2, fontWeight: '700' },
  section: { marginBottom: 32 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 16, gap: 8 },
  sectionLabel: { fontSize: 12, fontWeight: '900', color: '#475569', textTransform: 'uppercase', letterSpacing: 1 },
  categoryWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  cBadge: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 16, backgroundColor: '#fff', borderWidth: 2, borderColor: '#e2e8f0' },
  cActive: { backgroundColor: '#2563eb', borderColor: '#2563eb' },
  cText: { fontSize: 12, fontWeight: '900', color: '#64748b', textTransform: 'uppercase' },
  cActiveText: { color: '#fff' },
  priorityRow: { flexDirection: 'row', gap: 10 },
  pBadge: { flex: 1, paddingVertical: 12, borderRadius: 16, alignItems: 'center', borderWidth: 2, borderColor: '#e2e8f0', backgroundColor: '#fff' },
  pText: { fontSize: 12, fontWeight: '900', color: '#64748b', textTransform: 'uppercase', letterSpacing: 1 },
  locationInputBox: { marginBottom: 16 },
  locationInput: { 
    backgroundColor: '#f8fafc', 
    height: 56, 
    borderRadius: 18, 
    paddingHorizontal: 20, 
    fontSize: 14, 
    fontWeight: '700', 
    color: '#0f172a',
    borderWidth: 1.5,
    borderColor: '#f1f5f9'
  },
  searchBox: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  searchInput: { 
    flex: 1, 
    backgroundColor: '#f8fafc', 
    height: 50, 
    borderRadius: 16, 
    paddingHorizontal: 16, 
    fontSize: 14, 
    fontWeight: '700', 
    color: '#0f172a',
    borderWidth: 1.5,
    borderColor: '#f1f5f9'
  },
  searchBtn: { 
    width: 50, 
    height: 50, 
    backgroundColor: '#0f172a', 
    borderRadius: 16, 
    alignItems: 'center', 
    justifyContent: 'center' 
  },
  mapCard: { height: 220, borderRadius: 24, overflow: 'hidden', borderWidth: 1.5, borderColor: '#f1f5f9' },
  map: { width: '100%', height: '100%' },
  mapOverlay: { 
    position: 'absolute', 
    bottom: 12, 
    left: 12, 
    right: 12, 
    backgroundColor: 'rgba(255,255,255,0.9)', 
    padding: 10, 
    borderRadius: 12, 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 8,
    borderWidth: 1,
    borderColor: '#f1f5f9'
  },
  mapOverlayText: { fontSize: 10, fontWeight: '700', color: '#64748b' }
});
