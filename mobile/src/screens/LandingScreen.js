import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  SafeAreaView, 
  StatusBar,
  Dimensions,
  ImageBackground
} from 'react-native';
import { ShieldCheck, ArrowRight } from 'lucide-react-native';

const { width, height } = Dimensions.get('window');

export default function LandingScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      
      {/* Background with Dark Overlay */}
      <ImageBackground
        source={{ uri: 'https://images.unsplash.com/photo-1521791136064-7986c2920216?q=80&w=2070&auto=format&fit=crop' }}
        style={styles.bgImage}
      >
        <View style={styles.overlay} />

        {/* Content */}
        <View style={styles.content}>
          {/* Logo Section */}
          <View style={styles.logoContainer}>
            <View style={styles.logoBox}>
              <ShieldCheck size={32} color="#fff" />
            </View>
            <View style={styles.logoTextContainer}>
              <Text style={styles.logoTextTitle}>PENGADUAN</Text>
              <Text style={styles.logoTextSub}>MASYARAKAT</Text>
            </View>
          </View>

          {/* Main Hero Text */}
          <View style={styles.heroTextContainer}>
            <Text style={styles.heroTitle}>PENGADUAN</Text>
            <Text style={styles.heroTitleHighlight}>MASYARAKAT</Text>
            <View style={styles.yellowLine} />
            <Text style={styles.heroSubtitle}>
              Sampaikan keluhan, kritik, saran, atau laporan Anda secara <Text style={{ color: '#facc15' }}>cepat, aman, dan transparan</Text>.
            </Text>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionContainer}>
            <TouchableOpacity 
              style={styles.btnPrimary}
              onPress={() => navigation.navigate('Register')}
            >
              <Text style={styles.btnPrimaryText}>LAPOR SEKARANG</Text>
              <ArrowRight size={20} color="#1e3a8a" />
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.btnSecondary}
              onPress={() => navigation.navigate('Login')}
            >
              <Text style={styles.btnSecondaryText}>MASUK DASHBOARD</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ImageBackground>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#020617' },
  bgImage: { width: '100%', height: '100%' },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(2, 6, 23, 0.85)',
  },
  content: { flex: 1, padding: 24, justifyContent: 'space-between' },
  logoContainer: { flexDirection: 'row', alignItems: 'center', marginTop: 40 },
  logoBox: {
    width: 50, height: 50, borderRadius: 12, backgroundColor: '#2563eb',
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#2563eb', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5
  },
  logoTextContainer: { marginLeft: 12 },
  logoTextTitle: { fontSize: 22, fontWeight: '900', color: '#fff', letterSpacing: -1 },
  logoTextSub: { fontSize: 10, fontWeight: '900', color: '#60a5fa', letterSpacing: 2, textTransform: 'uppercase' },
  
  heroTextContainer: { marginTop: 40 },
  heroTitle: { fontSize: 48, fontWeight: '900', fontStyle: 'italic', color: '#fff', textTransform: 'uppercase', letterSpacing: -2, lineHeight: 52 },
  heroTitleHighlight: { fontSize: 48, fontWeight: '900', fontStyle: 'italic', color: '#3b82f6', textTransform: 'uppercase', letterSpacing: -2, lineHeight: 52, textShadowColor: 'rgba(59, 130, 246, 0.5)', textShadowOffset: { width: 0, height: 4 }, textShadowRadius: 10 },
  yellowLine: { width: 60, height: 6, backgroundColor: '#facc15', borderRadius: 3, marginTop: 24 },
  heroSubtitle: { fontSize: 16, fontWeight: '700', color: 'rgba(255,255,255,0.9)', marginTop: 24, lineHeight: 24, textTransform: 'uppercase', letterSpacing: 1 },

  actionContainer: { marginBottom: 40, gap: 16 },
  btnPrimary: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    borderRadius: 16,
    gap: 12,
    shadowColor: '#fff', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.2, shadowRadius: 12, elevation: 8
  },
  btnPrimaryText: { fontSize: 16, fontWeight: '900', color: '#1e3a8a', fontStyle: 'italic', textTransform: 'uppercase' },
  
  btnSecondary: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    borderRadius: 16
  },
  btnSecondaryText: { fontSize: 16, fontWeight: '900', color: '#fff', fontStyle: 'italic', textTransform: 'uppercase' }
});
