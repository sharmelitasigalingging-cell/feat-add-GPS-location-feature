
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  Image,
  TextInput,
  TouchableOpacity,
  Alert,
  Linking,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';

const PROFIL_KEY = '@profilecard_data';

export default function App() {
  // ===== STATE =====
  const [foto, setFoto] = useState(null); // URI foto profil
  const [nama, setNama] = useState(''); // nama user
  const [lokasi, setLokasi] = useState(null); // {latitude, longitude}
  const [namaLokasi, setNamaLokasi] = useState(null); // hasil reverse geocoding
  const [loadingLokasi, setLoadingLokasi] = useState(false);

  // ===== LEVEL 2: PERSISTENSI — muat data saat app dibuka =====
  useEffect(() => {
    async function muatProfil() {
      try {
        const json = await AsyncStorage.getItem(PROFIL_KEY);
        if (json != null) {
          const data = JSON.parse(json);
          setFoto(data.foto ?? null);
          setNama(data.nama ?? '');
          setLokasi(data.lokasi ?? null);
          setNamaLokasi(data.namaLokasi ?? null);
        }
      } catch (e) {
        console.log('Gagal muat profil:', e);
      }
    }
    muatProfil();
  }, []);

  async function simpanProfil() {
    try {
      const data = JSON.stringify({ foto, nama, lokasi, namaLokasi });
      await AsyncStorage.setItem(PROFIL_KEY, data);
      Alert.alert('Tersimpan!', 'Profil berhasil disimpan ke perangkat.');
    } catch (e) {
      console.log('Gagal simpan profil:', e);
      Alert.alert('Gagal', 'Tidak bisa menyimpan profil.');
    }
  }

  // ===== FITUR KAMERA =====
  async function ambilFoto() {
    const izin = await ImagePicker.requestCameraPermissionsAsync();

    if (izin.status !== 'granted') {
      tampilkanIzinDitolak('kamera');
      return;
    }

    const hasil = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!hasil.canceled) {
      setFoto(hasil.assets[0].uri);
    }
  }

  // ===== FITUR GALERI =====
  async function pilihDariGaleri() {
    const izin = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (izin.status !== 'granted') {
      tampilkanIzinDitolak('galeri');
      return;
    }

    const hasil = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!hasil.canceled) {
      setFoto(hasil.assets[0].uri);
    }
  }

  // ===== LEVEL 2: Kamera + Galeri lewat satu tombol (Alert pilihan) =====
  function ubahFoto() {
    Alert.alert('Ubah Foto Profil', 'Pilih sumber foto:', [
      { text: '📸 Kamera', onPress: ambilFoto },
      { text: '🖼️ Galeri', onPress: pilihDariGaleri },
      { text: 'Batal', style: 'cancel' },
    ]);
  }

  // Bonus: hapus foto, reset ke placeholder
  function hapusFoto() {
    Alert.alert('Hapus Foto?', 'Foto profil akan dikembalikan ke placeholder.', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Hapus', style: 'destructive', onPress: () => setFoto(null) },
    ]);
  }

  // ===== FITUR LOKASI GPS (+ Bonus: Reverse Geocoding) =====
  async function ambilLokasi() {
    const izin = await Location.requestForegroundPermissionsAsync();

    if (izin.status !== 'granted') {
      tampilkanIzinDitolak('lokasi');
      return;
    }

    try {
      setLoadingLokasi(true);
      const posisi = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const koordinat = {
        latitude: posisi.coords.latitude,
        longitude: posisi.coords.longitude,
      };
      setLokasi(koordinat);

      // Bonus: ubah koordinat jadi nama tempat
      const alamat = await Location.reverseGeocodeAsync(koordinat);
      if (alamat.length > 0) {
        const a = alamat[0];
        const label = [a.street, a.subregion, a.city, a.region]
          .filter(Boolean)
          .join(', ');
        setNamaLokasi(label || null);
      }
    } catch (e) {
      Alert.alert('Gagal', 'Tidak bisa mengambil lokasi. Pastikan GPS aktif.');
    } finally {
      setLoadingLokasi(false);
    }
  }

  // ===== LEVEL 2: Buka di Google Maps =====
  function bukaDiMaps() {
    if (!lokasi) return;
    const url = `https://www.google.com/maps/search/?api=1&query=${lokasi.latitude},${lokasi.longitude}`;
    Linking.openURL(url);
  }

  // ===== LEVEL 2: Tombol ke Pengaturan saat izin ditolak =====
  function tampilkanIzinDitolak(fitur) {
    Alert.alert(
      'Izin Ditolak',
      `Aplikasi butuh izin ${fitur} untuk fitur ini. Aktifkan lewat Pengaturan.`,
      [
        { text: 'Nanti', style: 'cancel' },
        { text: 'Buka Pengaturan', onPress: () => Linking.openSettings() },
      ]
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>👤 ProfileCard</Text>

        <View style={styles.card}>
          {/* AVATAR */}
          {foto ? (
            <Image source={{ uri: foto }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarKosong]}>
              <Text style={{ fontSize: 40 }}>📷</Text>
            </View>
          )}

          {/* NAMA */}
          <TextInput
            style={styles.inputNama}
            placeholder="Masukkan nama..."
            value={nama}
            onChangeText={setNama}
            textAlign="center"
          />

          {/* TOMBOL UBAH / HAPUS FOTO */}
          <TouchableOpacity style={styles.btn} onPress={ubahFoto}>
            <Text style={styles.btnText}>✏️ Ubah Foto</Text>
          </TouchableOpacity>

          {foto && (
            <TouchableOpacity style={styles.btnHapus} onPress={hapusFoto}>
              <Text style={styles.btnHapusText}>🗑️ Hapus Foto</Text>
            </TouchableOpacity>
          )}

          {/* TOMBOL LOKASI */}
          <TouchableOpacity
            style={[styles.btn, { backgroundColor: '#0984e3' }]}
            onPress={ambilLokasi}
            disabled={loadingLokasi}
          >
            {loadingLokasi ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.btnText}>📍 Lokasi Saya</Text>
            )}
          </TouchableOpacity>

          {/* HASIL LOKASI */}
          {lokasi && (
            <View style={styles.lokasiBox}>
              <Text style={styles.koordinat}>
                📍 {lokasi.latitude.toFixed(5)}, {lokasi.longitude.toFixed(5)}
              </Text>
              {namaLokasi && <Text style={styles.alamat}>{namaLokasi}</Text>}
              <TouchableOpacity onPress={bukaDiMaps}>
                <Text style={styles.linkMaps}>🗺️ Buka di Google Maps</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* TOMBOL SIMPAN */}
          <TouchableOpacity
            style={[styles.btn, { backgroundColor: '#6c5ce7' }]}
            onPress={simpanProfil}
          >
            <Text style={styles.btnText}>💾 Simpan Profil</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.footer}>Misi 13 · Native Power App</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  scroll: { alignItems: 'center', paddingVertical: 60, paddingBottom: 40 },
  title: { fontSize: 26, fontWeight: 'bold', color: '#0a2e0a', marginBottom: 24 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    width: '85%',
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  avatar: { width: 120, height: 120, borderRadius: 60, marginBottom: 16 },
  avatarKosong: {
    backgroundColor: '#e8f5e9',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#00b894',
    borderStyle: 'dashed',
  },
  inputNama: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0a2e0a',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
    width: '80%',
    paddingVertical: 6,
    marginBottom: 8,
  },
  btn: {
    backgroundColor: '#00b894',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 20,
    marginTop: 12,
    width: '80%',
  },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 15, textAlign: 'center' },
  btnHapus: { marginTop: 8, paddingVertical: 4 },
  btnHapusText: { color: '#d63031', fontSize: 13, fontWeight: '600' },
  lokasiBox: {
    marginTop: 14,
    alignItems: 'center',
    backgroundColor: '#eaf4ff',
    padding: 12,
    borderRadius: 10,
    width: '90%',
  },
  koordinat: { fontSize: 13, color: '#0984e3', fontWeight: '600' },
  alamat: { fontSize: 12, color: '#333', marginTop: 4, textAlign: 'center' },
  linkMaps: { fontSize: 13, color: '#0984e3', marginTop: 8, textDecorationLine: 'underline' },
  footer: { marginTop: 30, fontSize: 12, color: '#999' },
});