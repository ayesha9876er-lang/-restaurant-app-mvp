import React, { useState, useContext } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ScrollView, ActivityIndicator } from 'react-native';
import { CartContext } from '../context/CartContext';

export default function CheckoutScreen({ navigation, route }) {
  const { cartState, clearCart } = useContext(CartContext);
  const cartItems = cartState?.items || [];
  const totalFromCart = route?.params?.total || cartItems.reduce((s,i)=> s + Number(i.price||0)*Number(i.quantity||1), 0);
  const deliveryFee = 200.50;
  const total = totalFromCart + deliveryFee;

  const [address, setAddress] = useState('House 18, Tariq Road, Karachi');
  const [phone, setPhone] = useState('03456843477');
  const [notes, setNotes] = useState('Ring the bell on arrival.');
  const [paymentMethod, setPaymentMethod] = useState('easypaisa');

  const handlePlaceOrder = () => {
    if (paymentMethod === 'cash') {
      navigation.navigate('PaymentSuccess', { total, paymentMethod: 'Cash on Delivery', phone, transactionId: 'CASH-' + Date.now(), items: cartItems });
      clearCart();
      return;
    }
    if (paymentMethod === 'easypaisa') {
      navigation.navigate('EasypaisaPayment', { total, address, phone, items: cartItems });
      return;
    }
    if (paymentMethod === 'payoneer') {
      navigation.navigate('EasypaisaPayment', { total, address, phone, items: cartItems, gateway: 'Payoneer' });
      return;
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.heading}>Checkout & Delivery</Text>
      <Text style={styles.sub}>Check where your order is going.</Text>

      <Text style={styles.label}>Delivery address</Text>
      <TextInput style={styles.input} value={address} onChangeText={setAddress} />
      <Text style={styles.label}>Phone number</Text>
      <TextInput style={styles.input} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
      <Text style={styles.label}>Order notes</Text>
      <TextInput style={styles.input} value={notes} onChangeText={setNotes} />

      <Text style={styles.section}>Payment Option</Text>

      <TouchableOpacity onPress={() => setPaymentMethod('cash')} style={[styles.payCard, paymentMethod==='cash' && styles.selected]}>
        <Text style={styles.payTitle}>Cash on Delivery</Text>
        <Text style={styles.paySub}>Pay when your order arrives</Text>
        <Text style={styles.radio}>{paymentMethod==='cash' ? '●' : '○'}</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => setPaymentMethod('easypaisa')} style={[styles.payCard, paymentMethod==='easypaisa' && styles.selected]}>
        <Text style={styles.payTitle}>Pay with Easypaisa</Text>
        <Text style={styles.paySub}>Sandbox demo - No real payment</Text>
        <Text style={styles.radio}>{paymentMethod==='easypaisa' ? '●' : '○'}</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => setPaymentMethod('payoneer')} style={[styles.payCard, paymentMethod==='payoneer' && styles.selected]}>
        <Text style={styles.payTitle}>Pay with Payoneer</Text>
        <Text style={styles.paySub}>Sandbox demo - Payout to restaurant</Text>
        <Text style={styles.radio}>{paymentMethod==='payoneer' ? '●' : '○'}</Text>
      </TouchableOpacity>

      <View style={styles.billRow}><Text>Total Bill</Text><Text style={styles.totalText}>{total.toFixed(2)} PKR</Text></View>

      <TouchableOpacity style={styles.btn} onPress={handlePlaceOrder}>
        <Text style={styles.btnText}>{paymentMethod==='cash' ? 'Place Order →' : paymentMethod==='easypaisa' ? 'Pay with Easypaisa →' : 'Pay with Payoneer →'}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#FFF8F0' },
  heading: { fontSize: 26, fontWeight: 'bold', color: '#8B3A2A' },
  sub: { color: '#666', marginBottom: 16 },
  label: { fontWeight: 'bold', marginTop: 12, marginBottom: 6 },
  input: { backgroundColor: '#fff', borderRadius: 10, padding: 12, borderWidth: 1, borderColor: '#eee' },
  section: { fontSize: 18, fontWeight: 'bold', marginTop: 20, marginBottom: 10 },
  payCard: { backgroundColor: '#fff', padding: 14, borderRadius: 12, marginBottom: 10, borderWidth: 1, borderColor: '#eee' },
  selected: { borderColor: '#C4452A', borderWidth: 2, backgroundColor: '#FFF0E8' },
  payTitle: { fontWeight: 'bold', fontSize: 15 },
  paySub: { color: '#888', fontSize: 12 },
  radio: { position: 'absolute', right: 14, top: 16, fontSize: 20, color: '#C4452A' },
  billRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 },
  totalText: { fontWeight: 'bold', fontSize: 16, color: '#C4452A' },
  btn: { backgroundColor: '#C4452A', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 16, marginBottom: 30 },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});