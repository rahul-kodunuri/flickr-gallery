import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Dimensions,
  Modal,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { API_ENDPOINT_TEMPLATE } from '../config/flickrConfig';

const numColumns = 3;
const { width } = Dimensions.get('window');
const itemSize = Math.floor(width / numColumns) - 12;

export default function HomeScreen() {
  const [photos, setPhotos] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [modalPhoto, setModalPhoto] = useState(null);

  useEffect(() => {
    fetchRecent(1);

  }, []);

  async function fetchRecent(requestPage = 1) {
    if (loading) return;
    setLoading(true);

    try {
      const url = API_ENDPOINT_TEMPLATE.replace('{PAGE}', String(requestPage));
      const res = await fetch(url);
      const json = await res.json();

      if (json.photos && Array.isArray(json.photos.photo)) {
        const returned = json.photos.photo;
        setPhotos(prev => (requestPage === 1 ? returned : [...prev, ...returned]));
        setPage(requestPage);
      } else {
        console.warn('Unexpected Flickr response', json);
      }
    } catch (err) {
      console.error('Fetch error', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  function handleLoadMore() {
    if (!loading) fetchRecent(page + 1);
  }

  function onRefresh() {
    setRefreshing(true);
    fetchRecent(1);
  }

  function renderItem({ item }) {

    const thumb = item.url_s || `https://live.staticflickr.com/${item.server}/${item.id}_${item.secret}_q.jpg`;

    return (
      <TouchableOpacity onPress={() => setModalPhoto(item)} style={{ margin: 4 }}>
        <Image source={{ uri: thumb }} style={{ width: itemSize, height: itemSize, borderRadius: 6 }} />
      </TouchableOpacity>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1 }}>
      {loading && photos.length === 0 ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" />
        </View>
      ) : (
        <FlatList
          data={photos}
          keyExtractor={i => i.id}
          renderItem={renderItem}
          numColumns={numColumns}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={loading ? <ActivityIndicator style={{ margin: 12 }} /> : null}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        />
      )}

      <Modal visible={!!modalPhoto} animationType="slide" onRequestClose={() => setModalPhoto(null)}>
        <SafeAreaView style={{ flex: 1, backgroundColor: '#000' }}>
          <TouchableOpacity style={{ padding: 12 }} onPress={() => setModalPhoto(null)}>
            <Text style={{ color: '#fff' }}>Close</Text>
          </TouchableOpacity>

          {modalPhoto && (
            <Image
              source={{

                uri:
                  modalPhoto.url_m ||
                  `https://live.staticflickr.com/${modalPhoto.server}/${modalPhoto.id}_${modalPhoto.secret}_w.jpg`,
              }}
              style={{ flex: 1, resizeMode: 'contain' }}
            />
          )}
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
