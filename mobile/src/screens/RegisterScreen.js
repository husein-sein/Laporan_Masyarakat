import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  KeyboardAvoidingView, 
  Platform,
  ActivityIndicator,
  Dimensions,
  StatusBar
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, Mail, Lock, User as UserIcon, ArrowRight } from 'lucide-react-native';

const { width } = Dimensions.get('window');

export default function RegisterScreen({ navigation }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();

  const handleRegister = async () => {
    if (!name || !email || !password) return alert('Silakan lengkapi semua kolom.');
    setLoading(true);
    const res = await register(name, email, password);
    setLoading(false);
    
    if (res.success) {
      alert('Registrasi Berhasil! Silakan login.');
      navigation.navigate('Login');
    } else {
      alert(res.message);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <StatusBar barStyle="dark-content" />
      <View style={styles.backgroundAccent} />
      
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <View style={styles.logoBox}>
              <ShieldCheck size={32} color="#fff" />
            </View>
            <View style={styles.titleContainer}>
              <Text style={styles.logoTitle}>PENGADUAN</Text>
              <Text style={styles.logoSubtitle}>MASYARAKAT</Text>
            </View>
          </View>
        </View>

        <View style={styles.formContainer}>
          <View style={styles.titleWrapper}>
            <Text style={styles.mainTitle}>BUAT AKUN BARU</Text>
            <Text style={styles.subTitle}>Daftar untuk menyampaikan aspirasi Anda</Text>
          </View>

          <View style={styles.form}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>NAMA LENGKAP</Text>
              <View style={styles.inputWrapper}>
                <UserIcon size={20} color="#94a3b8" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="NAMA ANDA"
                  placeholderTextColor="#94a3b8"
                  value={name}
                  onChangeText={setName}
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>ALAMAT EMAIL</Text>
              <View style={styles.inputWrapper}>
                <Mail size={20} color="#94a3b8" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="EMAIL ANDA"
                  placeholderTextColor="#94a3b8"
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>KATA SANDI</Text>
              <View style={styles.inputWrapper}>
                <Lock size={20} color="#94a3b8" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="••••••••"
                  placeholderTextColor="#94a3b8"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                />
              </View>
            </View>

            <TouchableOpacity 
              style={[styles.button, loading && styles.buttonDisabled]}
              onPress={handleRegister}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <View style={styles.buttonContent}>
                  <Text style={styles.buttonText}>DAFTAR SEKARANG</Text>
                  <ArrowRight size={20} color="#fff" />
                </View>
              )}
            </TouchableOpacity>
            
            <View style={styles.dividerContainer}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>ATAU</Text>
              <View style={styles.dividerLine} />
            </View>

            <TouchableOpacity 
              style={styles.googleButton}
              onPress={() => alert('Fitur Login Google di mobile sedang disiapkan. Butuh konfigurasi Client ID Android.')}
            >
              <Text style={styles.googleButtonText}>DAFTAR DENGAN GOOGLE</Text>
            </TouchableOpacity>
            
            <View style={styles.footer}>
              <Text style={styles.footerText}>Sudah punya akun? </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                <Text style={styles.linkText}>MASUK DASHBOARD</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  backgroundAccent: {
    position: 'absolute',
    top: -width * 0.2,
    right: -width * 0.2,
    width: width * 0.8,
    height: width * 0.8,
    borderRadius: width * 0.4,
    backgroundColor: '#eff6ff',
    opacity: 0.8,
  },
  content: { flex: 1, padding: 24, justifyContent: 'center' },
  header: { marginBottom: 20, marginTop: 40 },
  logoContainer: { flexDirection: 'row', alignItems: 'center' },
  logoBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#1d4ed8',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#1d4ed8',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  titleContainer: { marginLeft: 12 },
  logoTitle: { fontSize: 20, fontWeight: '900', color: '#0f172a', letterSpacing: -1 },
  logoSubtitle: { fontSize: 10, color: '#1d4ed8', fontWeight: '800', letterSpacing: 2 },
  formContainer: { 
    backgroundColor: '#ffffff', 
    padding: 32, 
    borderRadius: 32, 
    shadowColor: '#94a3b8', 
    shadowOffset: { width: 0, height: 10 }, 
    shadowOpacity: 0.1, 
    shadowRadius: 20, 
    elevation: 5,
    borderWidth: 1,
    borderColor: '#f1f5f9'
  },
  titleWrapper: { marginBottom: 32, alignItems: 'center' },
  mainTitle: { fontSize: 28, fontWeight: '900', color: '#0f172a', fontStyle: 'italic', letterSpacing: -1, marginBottom: 8 },
  subTitle: { fontSize: 13, color: '#64748b', fontWeight: '500', textAlign: 'center' },
  form: { width: '100%' },
  inputGroup: { marginBottom: 20 },
  label: { fontSize: 10, fontWeight: '900', color: '#94a3b8', letterSpacing: 2, marginBottom: 10, marginLeft: 4 },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#f1f5f9',
    paddingHorizontal: 20,
  },
  inputIcon: { marginRight: 12 },
  input: {
    flex: 1,
    height: 60,
    fontSize: 14,
    color: '#0f172a',
    fontWeight: '800',
  },
  button: {
    backgroundColor: '#2563eb',
    height: 60,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  buttonDisabled: { opacity: 0.7 },
  buttonContent: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '900', fontStyle: 'italic', letterSpacing: -0.5 },
  dividerContainer: { flexDirection: 'row', alignItems: 'center', marginTop: 24, marginBottom: 16 },
  dividerLine: { flex: 1, height: 1, backgroundColor: '#f1f5f9' },
  dividerText: { marginHorizontal: 12, fontSize: 10, fontWeight: '900', color: '#94a3b8', letterSpacing: 2 },
  googleButton: {
    backgroundColor: '#fff',
    height: 60,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#f1f5f9',
    shadowColor: '#94a3b8',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  googleButtonText: { color: '#0f172a', fontSize: 14, fontWeight: '900', fontStyle: 'italic', letterSpacing: 0.5 },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 24 },
  footerText: { color: '#64748b', fontSize: 12, fontWeight: '600' },
  linkText: { color: '#2563eb', fontSize: 12, fontWeight: '900' }
});
