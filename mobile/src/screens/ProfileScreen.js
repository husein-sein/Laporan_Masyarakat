import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  TextInput, 
  SafeAreaView,
  ScrollView,
  Alert,
  StatusBar,
  Dimensions
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { 
  User, 
  Mail, 
  Shield, 
  ChevronLeft, 
  Settings, 
  Lock, 
  Edit3, 
  Activity, 
  CheckCircle2, 
  Clock,
  ArrowRight
} from 'lucide-react-native';

const { width } = Dimensions.get('window');

export default function ProfileScreen({ navigation }) {
  const { user, setUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    currentPassword: '',
    newPassword: ''
  });

  const handleUpdate = async () => {
    if (!formData.name) return Alert.alert('Peringatan', 'Nama tidak boleh kosong');
    setLoading(true);
    try {
      await api.put('/users/profile', formData);
      setUser({ ...user, name: formData.name });
      Alert.alert('Berhasil', 'Profil Anda telah diperbarui');
      setEditing(false);
    } catch (err) {
      Alert.alert('Gagal', err.response?.data?.message || 'Terjadi kesalahan saat memperbarui profil');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ChevronLeft size={24} color="#0f172a" strokeWidth={3} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>MANAJEMEN PROFIL</Text>
        <TouchableOpacity onPress={() => setEditing(!editing)} style={styles.editBtn}>
          {editing ? (
             <Text style={styles.cancelText}>BATAL</Text>
          ) : (
             <Settings size={24} color="#0f172a" strokeWidth={3} />
          )}
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarWrapper}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{user?.name?.[0]}</Text>
            </View>
            <TouchableOpacity style={styles.cameraBtn}>
              <Edit3 size={14} color="#fff" />
            </TouchableOpacity>
          </View>
          <Text style={styles.userName}>{user?.name}</Text>
          <Text style={styles.userEmail}>{user?.email}</Text>
          <View style={styles.roleBadge}>
            <Shield size={12} color="#2563eb" style={{ marginRight: 4 }} />
            <Text style={styles.roleText}>{user?.role?.toUpperCase()}</Text>
          </View>
        </View>

        {/* Stats Row - Premium Addition */}
        {!editing && (
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Activity size={20} color="#6366f1" />
              <Text style={styles.statCount}>12</Text>
              <Text style={styles.statLabel}>Total Laporan</Text>
            </View>
            <View style={styles.statCard}>
              <CheckCircle2 size={20} color="#10b981" />
              <Text style={styles.statCount}>8</Text>
              <Text style={styles.statLabel}>Selesai</Text>
            </View>
            <View style={styles.statCard}>
              <Clock size={20} color="#f59e0b" />
              <Text style={styles.statCount}>4</Text>
              <Text style={styles.statLabel}>Proses</Text>
            </View>
          </View>
        )}

        {editing ? (
          <View style={styles.formContainer}>
            <View style={styles.formSection}>
              <Text style={styles.sectionTitle}>Informasi Personal</Text>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Nama Lengkap</Text>
                <TextInput 
                  style={styles.input}
                  value={formData.name}
                  onChangeText={(txt) => setFormData({...formData, name: txt})}
                  placeholder="Masukkan nama lengkap"
                />
              </View>
            </View>

            <View style={styles.formSection}>
              <Text style={styles.sectionTitle}>Keamanan Akun</Text>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Password Saat Ini</Text>
                <TextInput 
                  style={styles.input}
                  placeholder="Isi jika ingin ubah password"
                  secureTextEntry
                  value={formData.currentPassword}
                  onChangeText={(txt) => setFormData({...formData, currentPassword: txt})}
                />
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Password Baru</Text>
                <TextInput 
                  style={styles.input}
                  placeholder="Masukkan password baru"
                  secureTextEntry
                  value={formData.newPassword}
                  onChangeText={(txt) => setFormData({...formData, newPassword: txt})}
                />
              </View>
            </View>

            <TouchableOpacity 
              style={[styles.saveButton, loading && { opacity: 0.7 }]} 
              onPress={handleUpdate}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.saveButtonText}>Simpan Perubahan</Text>
              )}
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.menuContainer}>
            <Text style={styles.sectionTitle}>Detail Akun</Text>
            <View style={styles.menuBox}>
              <View style={styles.menuItem}>
                <View style={[styles.iconBox, { backgroundColor: '#eff6ff' }]}>
                  <Mail size={20} color="#2563eb" />
                </View>
                <View style={styles.menuContent}>
                  <Text style={styles.menuLabel}>Email Terdaftar</Text>
                  <Text style={styles.menuValue}>{user?.email}</Text>
                </View>
              </View>
              <View style={[styles.menuItem, { borderBottomWidth: 0 }]}>
                <View style={[styles.iconBox, { backgroundColor: '#f5f3ff' }]}>
                  <Shield size={20} color="#7c3aed" />
                </View>
                <View style={styles.menuContent}>
                  <Text style={styles.menuLabel}>Otoritas Sistem</Text>
                  <Text style={styles.menuValue}>{user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1)}</Text>
                </View>
              </View>
            </View>
            
            <TouchableOpacity style={styles.helpButton}>
              <Text style={styles.helpText}>Butuh Bantuan? Hubungi Support</Text>
              <ArrowRight size={16} color="#94a3b8" />
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  header: { 
    height: 70, 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    paddingHorizontal: 24, 
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9'
  },
  backBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '900', fontStyle: 'italic', color: '#0f172a', letterSpacing: -0.5 },
  editBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  cancelText: { color: '#ef4444', fontWeight: '900', fontSize: 13, textTransform: 'uppercase' },
  content: { paddingBottom: 50 },
  profileCard: { 
    backgroundColor: '#fff', 
    paddingTop: 40,
    paddingBottom: 30, 
    alignItems: 'center', 
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    shadowColor: '#0f172a', 
    shadowOffset: { width: 0, height: 10 }, 
    shadowOpacity: 0.05, 
    shadowRadius: 20,
    elevation: 4
  },
  avatarWrapper: { position: 'relative', marginBottom: 20 },
  avatar: { 
    width: 100, 
    height: 100, 
    borderRadius: 35, 
    backgroundColor: '#2563eb', 
    alignItems: 'center', 
    justifyContent: 'center',
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12
  },
  avatarText: { fontSize: 40, fontWeight: '900', color: '#fff' },
  cameraBtn: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    backgroundColor: '#0f172a',
    width: 32,
    height: 32,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#fff'
  },
  userName: { fontSize: 26, fontWeight: '900', color: '#0f172a', fontStyle: 'italic', textTransform: 'uppercase', letterSpacing: -0.5 },
  userEmail: { fontSize: 14, color: '#64748b', marginTop: 4, fontWeight: '800', textTransform: 'uppercase' },
  roleBadge: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#eff6ff', 
    paddingHorizontal: 12, 
    paddingVertical: 6, 
    borderRadius: 12, 
    marginTop: 16 
  },
  roleText: { fontSize: 10, fontWeight: '900', color: '#2563eb', letterSpacing: 1 },
  statsRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    paddingHorizontal: 24, 
    marginTop: -25,
    zIndex: 10
  },
  statCard: { 
    backgroundColor: '#fff', 
    width: (width - 68) / 3, 
    borderRadius: 24, 
    padding: 16, 
    alignItems: 'center',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 15,
    elevation: 5
  },
  statCount: { fontSize: 18, fontWeight: '900', color: '#0f172a', marginTop: 8 },
  statLabel: { fontSize: 9, fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', marginTop: 4, textAlign: 'center' },
  formContainer: { padding: 24, marginTop: 10 },
  formSection: { marginBottom: 30 },
  sectionTitle: { fontSize: 16, fontWeight: '900', fontStyle: 'italic', color: '#0f172a', marginBottom: 20, textTransform: 'uppercase', letterSpacing: 1 },
  inputGroup: { marginBottom: 20 },
  label: { fontSize: 11, fontWeight: '900', color: '#64748b', marginBottom: 8, marginLeft: 4, textTransform: 'uppercase', letterSpacing: 1 },
  input: { 
    backgroundColor: '#fff', 
    height: 60, 
    borderRadius: 20, 
    paddingHorizontal: 20, 
    fontSize: 15, 
    fontWeight: '800', 
    color: '#0f172a',
    borderWidth: 1.5,
    borderColor: '#f1f5f9'
  },
  saveButton: { 
    backgroundColor: '#0f172a', 
    height: 64, 
    borderRadius: 24, 
    alignItems: 'center', 
    justifyContent: 'center', 
    marginTop: 10,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 12
  },
  saveButtonText: { color: '#fff', fontSize: 15, fontWeight: '900', letterSpacing: 0.5 },
  menuContainer: { padding: 24, marginTop: 10 },
  menuBox: { backgroundColor: '#fff', borderRadius: 32, overflow: 'hidden' },
  menuItem: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    padding: 20, 
    borderBottomWidth: 1, 
    borderBottomColor: '#f8fafc' 
  },
  iconBox: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  menuContent: { marginLeft: 16 },
  menuLabel: { fontSize: 11, fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 0.5 },
  menuValue: { fontSize: 15, fontWeight: '700', color: '#0f172a', marginTop: 2 },
  helpButton: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    marginTop: 24, 
    paddingHorizontal: 12 
  },
  helpText: { fontSize: 13, fontWeight: '700', color: '#64748b' }
});
