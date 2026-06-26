import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  FlatList, 
  StyleSheet, 
  TouchableOpacity, 
  SafeAreaView,
  ActivityIndicator
} from 'react-native';
import api from '../services/api';
import { Bell, ChevronLeft, Check } from 'lucide-react-native';

export default function NotificationScreen({ navigation }) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const markRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      fetchNotifications();
    } catch (err) {}
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity 
      style={[styles.card, !item.is_read && styles.unreadCard]}
      onPress={() => markRead(item.id)}
    >
      <View style={[styles.iconContainer, !item.is_read && styles.unreadIcon]}>
        <Bell size={20} color={!item.is_read ? '#fff' : '#64748b'} />
      </View>
      <View style={styles.textContainer}>
        <Text style={[styles.title, !item.is_read && styles.unreadText]}>{item.title}</Text>
        <Text style={styles.message}>{item.message}</Text>
        <Text style={styles.time}>{new Date(item.created_at).toLocaleString()}</Text>
      </View>
      {!item.is_read && <View style={styles.dot} />}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ChevronLeft size={24} color="#0f172a" strokeWidth={3} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>NOTIFIKASI</Text>
        <View style={{ width: 24 }} />
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#2563eb" style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={notifications}
          renderItem={renderItem}
          keyExtractor={item => item.id.toString()}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Bell size={50} color="#cbd5e1" />
              <Text style={styles.emptyText}>BELUM ADA NOTIFIKASI</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { height: 60, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  headerTitle: { fontSize: 18, fontWeight: '900', fontStyle: 'italic', color: '#0f172a', letterSpacing: -0.5 },
  card: { flexDirection: 'row', padding: 20, borderBottomWidth: 1, borderBottomColor: '#f8fafc', alignItems: 'center' },
  unreadCard: { backgroundColor: '#fff1f2' },
  iconContainer: { width: 45, height: 45, borderRadius: 12, backgroundColor: '#f1f5f9', alignItems: 'center', justifyContent: 'center', marginRight: 15 },
  unreadIcon: { backgroundColor: '#f43f5e' },
  textContainer: { flex: 1 },
  title: { fontSize: 14, fontWeight: '900', color: '#1e293b', marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.5 },
  unreadText: { color: '#881337' },
  message: { fontSize: 13, color: '#64748b', lineHeight: 18, fontWeight: '600' },
  time: { fontSize: 10, fontWeight: '800', color: '#94a3b8', marginTop: 8, textTransform: 'uppercase', letterSpacing: 1 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#f43f5e' },
  empty: { alignItems: 'center', marginTop: 100 },
  emptyText: { marginTop: 15, color: '#94a3b8', fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1 }
});
