import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ActivityIndicator } from 'react-native';

export default function EasypaisaPaymentScreen({ navigation, route }) {
  const { total, phone: initialPhone, items, gateway } = route.params || {};
  const isPayoneer = gateway === 'Payoneer';
  const [mobile, setMobile] = useState(initialPhone || '');
  const [processing, setProcessing] = useState(false);
  const [demoAdded, setDemoAdded] = useState(false);

  const useDemoNumber = () => {
    setMobile('0300 123 4577');
    setDemoAdded(true);
  };

  const confirmPayment = () => {
    if (!mobile.trim()) { alert('Mobile number dalo'); return; }
    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      navigation.navigate('PaymentSuccess', {
        total, phone: mobile, items,
        paymentMethod: isPayoneer ? 'Payoneer' : 'Easypaisa',
        transactionId: (isPayoneer ? 'PAYO-DEMO-' : 'EP-DEMO-') + Math.floor(100000 + Math.random()*900000),
      });
    }, 2000);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Saffron-stone</Text>
      <View style={styles.demoBanner}><Text style={styles.demoText}>Demo only - no real payment</Text></View>
      <Text style={styles.label}>Mobile number</Text>
      <TextInput style={styles.input} value={mobile} onChangeText={setMobile} placeholder="03XXXXXXXXX" keyboardType="phone-pad" />
      <TouchableOpacity onPress={useDemoNumber}><Text style={styles.demoLink}>Use demo number</Text></TouchableOpacity>
      {demoAdded ? <Text style={styles.added}>✓ Demo number added</Text> : null}
      <View style={{ flex: 1 }} />
      <TouchableOpacity style={styles.btn} onPress={confirmPayment} disabled={processing}>
        {processing ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Confirm Payment</Text>}
      </TouchableOpacity>
      <Text style={styles.note}>No funds will be transferred</Text>
      {processing ? <Text style={styles.processing}>Processing payment...</Text> : null}
    </View>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#FFF8F0' },
  title: { fontSize: 22, fontWeight: 'bold', textAlign: 'center', color: '#8B3A2A' },
  demoBanner: { backgroundColor: '#FFE8C2', padding: 10, borderRadius: 8, marginVertical: 14, alignItems: 'center' },
  demoText: { color: '#8B3A2A', fontWeight: 'bold' },
  label: { fontWeight: 'bold', marginBottom: 6 },
  input: { backgroundColor: '#fff', borderRadius: 10, padding: 12, borderWidth: 1, borderColor: '#eee' },
  demoLink: { color: '#C4452A', fontWeight: 'bold', marginTop: 8 },
  added: { color: 'green', marginTop: 6 },
  btn: { backgroundColor: '#C4452A', padding: 16, borderRadius: 12, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: 'bold' },
  note: { textAlign: 'center', color: '#888', marginTop: 8, fontSize: 12 },
  processing: { textAlign: 'center', marginTop: 10, color: '#C4452A' },
});