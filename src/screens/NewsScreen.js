import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, Image, ActivityIndicator, StyleSheet } from 'react-native';
import { request } from '../api/client';
import { useTheme } from '../hooks/useTheme';

// Food news comes from our own server (GET /api/news).
// The News API key lives in the server .env file, never in the app.
export default function NewsScreen() {
  const { theme } = useTheme();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const data = await request('/news');
        setArticles(data.articles || []);
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.primary} />
        <Text style={{ color: theme.text, marginTop: 10 }}>Loading news...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <Text style={[styles.heading, { color: theme.text }]}>Food News</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <FlatList
        data={articles}
        keyExtractor={(item, index) => item.url + index}
        renderItem={({ item }) => (
          <View style={[styles.card, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}>
            {item.image ? <Image source={{ uri: item.image }} style={styles.image} /> : null}
            <Text style={[styles.title, { color: theme.text }]}>{item.title}</Text>
            <Text style={{ color: theme.secondaryText }}>{item.source}</Text>
            {item.description ? (
              <Text style={[styles.desc, { color: theme.text }]}>{item.description}</Text>
            ) : null}
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, paddingTop: 50 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  heading: { fontSize: 26, fontWeight: 'bold', marginBottom: 14 },
  error: { color: '#E63946', marginBottom: 10 },
  card: { borderWidth: 1, borderRadius: 12, padding: 12, marginBottom: 14 },
  image: { width: '100%', height: 170, borderRadius: 8, marginBottom: 10 },
  title: { fontSize: 17, fontWeight: 'bold', marginBottom: 4 },
  desc: { marginTop: 6, lineHeight: 20 },
});