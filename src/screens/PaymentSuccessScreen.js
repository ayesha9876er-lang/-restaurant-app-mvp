import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';

export default function PaymentSuccessScreen({ navigation, route }) {
  const { total, paymentMethod, phone, transactionId, items } = route.params || {};
  const masked = phone ? phone.slice(0,2) + '******' + phone.slice(-2) : '03******77';
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.check}>✓</Text>
      <Text style={styles.small}>PAYMENT SLIP</Text>
      <Text style={styles.big}>Payment Successful</Text>
      <Text style={styles.sub}>Your simulated {paymentMethod} payment went through.</Text>
      <View style={styles.card}>
        <View style={styles.row}><Text style={styles.cardTitle}>Order receipt</Text><Text style={styles.paid}>✓ PAID</Text></View>
        <View style={styles.row}><Text>Transaction ID</Text><Text style={styles.bold}>{transactionId}</Text></View>
        <View style={styles.row}><Text>Order ID</Text><Text style={styles.bold}>DE-1048</Text></View>
        <View style={styles.row}><Text>Date & Time</Text><Text>06 Mar 2026, 7:42 PM</Text></View>
        <View style={styles.row}><Text>Method</Text><Text>{paymentMethod}</Text></View>
        <View style={styles.row}><Text>Mobile</Text><Text>{masked}</Text></View>
        <Text style={styles.itemsTitle}>ITEMS</Text>
        {(items||[]).map((it,i)=>(
          <View key={i} style={styles.row}><Text>{it.quantity||1} x {it.name||it.title||'Food Item'}</Text><Text>Rs. {Number(it.price||0)*Number(it.quantity||1)}</Text></View>
        ))}
        <View style={styles.row}><Text>Delivery fee</Text><Text>Rs. 2.50</Text></View>
        <View style={styles.row}><Text style={styles.bold}>Total Amount</Text><Text style={styles.total}>Rs. {Number(total||0).toFixed(2)}</Text></View>
      </View>
      <TouchableOpacity style={styles.btn} onPress={()=>navigation.navigate('Home')}><Text style={styles.btnText}>Back to Home</Text></TouchableOpacity>
      <TouchableOpacity style={styles.btn2}><Text style={styles.btn2Text}>Share Slip</Text></TouchableOpacity>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#FFF8F0' },
  check: { fontSize: 40, textAlign: 'center', color: 'green', backgroundColor: '#DFF5DF', width: 70, height: 70, borderRadius: 35, alignSelf: 'center', textAlignVertical: 'center', overflow: 'hidden' },
  small: { textAlign: 'center', color: 'green', marginTop: 10, fontWeight: 'bold' },
  big: { fontSize: 26, fontWeight: 'bold', textAlign: 'center', color: '#8B3A2A' },
  sub: { textAlign: 'center', color: '#666', marginBottom: 16 },
  card: { backgroundColor: '#fff', padding: 16, borderRadius: 14 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  cardTitle: { fontWeight: 'bold', fontSize: 16 },
  paid: { backgroundColor: '#DFF5DF', color: 'green', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, fontWeight: 'bold' },
  bold: { fontWeight: 'bold' },
  itemsTitle: { fontWeight: 'bold', marginTop: 12, marginBottom: 6 },
  total: { fontWeight: 'bold', fontSize: 18, color: '#C4452A' },
  btn: { backgroundColor: '#C4452A', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 16 },
  btnText: { color: '#fff', fontWeight: 'bold' },
  btn2: { backgroundColor: '#fff', padding: 14, borderRadius: 12, alignItems: 'center', marginTop: 10, borderWidth: 1, borderColor: '#ddd' },
  btn2Text: { fontWeight: 'bold' },
});