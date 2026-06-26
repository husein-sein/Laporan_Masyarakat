'use client';
import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useTheme } from '@/context/ThemeContext';



function LocationMarker({ position, setPosition }) {
  const map = useMapEvents({
    click(e) {
      setPosition(e.latlng);
    },
  });

  useEffect(() => {
    if (position) {
      map.flyTo(position, map.getZoom());
    }
  }, [position, map]);

  return position === null ? null : (
    <Marker position={position}></Marker>
  );
}

export default function MapPicker({ onLocationSelect }) {
  const { darkMode } = useTheme();
  const [position, setPosition] = useState({ lat: -6.200000, lng: 106.816666 });
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Fix icon issue in Leaflet with Next.js
    delete L.Icon.Default.prototype._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
      iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    });
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) {
      onLocationSelect(position);
    }
  }, [position, mounted]);

  const handleSearch = async () => {
    if (!search) return;
    setLoading(true);
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(search)}`);
      const data = await res.json();
      if (data.length > 0) {
        const { lat, lon } = data[0];
        setPosition({ lat: parseFloat(lat), lng: parseFloat(lon) });
      } else {
        alert("Lokasi tidak ditemukan");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (!mounted) return null;

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <input 
          type="text" 
          placeholder="Cari alamat atau tempat..."
          className={`flex-1 px-4 py-2 rounded-xl outline-none transition-all text-sm font-bold border ${darkMode ? 'bg-white/5 border-white/5 text-white placeholder:text-slate-600 focus:border-blue-500/50' : 'bg-slate-50 border-slate-100 text-slate-900 placeholder:text-slate-400 focus:border-blue-600'}`}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
        />
        <button 
          type="button"
          onClick={handleSearch}
          disabled={loading}
          className={`px-6 py-2 rounded-xl font-black text-xs uppercase tracking-widest transition-all disabled:opacity-50 ${darkMode ? 'bg-white text-blue-900 hover:bg-slate-200' : 'bg-slate-900 text-white hover:bg-blue-600'}`}
        >
          {loading ? '...' : 'Cari'}
        </button>
      </div>
      
      <div className={`h-[300px] w-full rounded-2xl overflow-hidden border-2 transition-colors ${darkMode ? 'border-white/5' : 'border-slate-100'}`}>
        <MapContainer center={position} zoom={13} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <LocationMarker position={position} setPosition={setPosition} />
        </MapContainer>
      </div>
    </div>
  );
}
