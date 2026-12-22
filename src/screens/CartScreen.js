import React, { useContext, useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  FlatList, ActivityIndicator, TextInput, ScrollView
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { request } from '../api/client';
import { CartContext } from '../context/CartContext';

export default function CartScreen({ navigation }) {
  const { cartState } = useContext(CartContext);
  const cartItems = cartState?.items || [];
  const [msg, setMsg] = useState('');

  const [orderType, setOrderType] = useState('dine-in');
  const [pickupTime, setPickupTime] = useState('20:00');

  const [tables, setTables] = useState([]);
  const [selectedTable, setSelectedTable] = useState(null);
  const [loadingTables, setLoadingTables] = useState(false);
  const [tableNo, setTableNo] = useState('');

  const LOCAL_TABLES = Array.from({ length: 20 }, (_, i) => ({
    _id: `local-${i + 1}`,
    id: `local-${i + 1}`,
    number: i + 1,
    tableNumber: i + 1,
    name: `Table ${i + 1}`,
    status: 'Available',
  }));

  const subtotal = cartItems.reduce(
    (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1),
    0
  );
  const deliveryFee = orderType === 'takeaway' ? 200.50 : 0;
  const total = subtotal + deliveryFee;

  useEffect(() => {
    if (orderType === 'dine-in') {
      loadTables();
    }
  }, [orderType]);

  const loadTables = async () => {
    try {
      setLoadingTables(true);
      const saved = await AsyncStorage.getItem('my_tables');
      if (saved) {
        const savedList = JSON.parse(saved);
        if (savedList && savedList.length > 0) {
          setTables(savedList);
          if (!selectedTable) setSelectedTable(savedList[0]);
        }
      } else {
        setTables(LOCAL_TABLES);
        if (!selectedTable) setSelectedTable(LOCAL_TABLES[0]);
      }
      const res = await request('/tables', { method: 'GET' });
      const list = Array.isArray(res) ? res : (res?.tables || res?.data || []);
      if (list && list.length > 0) {
        setTables(list);
        await AsyncStorage.setItem('my_tables', JSON.stringify(list));
        if (!selectedTable) setSelectedTable(list[0]);
      }
    } catch (e) {
      if (tables.length === 0) {
        setTables(LOCAL_TABLES);
        if (!selectedTable) setSelectedTable(LOCAL_TABLES[0]);
      }
    } finally {
      setLoadingTables(false);
    }
  };

  // ===== CART SE CHECKOUT PE JAYEGA - VIDEO Jaisa =====
  const handleProceedToCheckout = () => {
    if (!cartItems.length) {
      setMsg('Cart is empty.');
      return;
    }
    if (orderType === 'dine-in' && !selectedTable && !tableNo.trim()) {
      setMsg('Please select a Table.');
      return;
    }
    const finalTableNo = selectedTable
      ? (selectedTable.number ?? selectedTable.tableNumber ?? selectedTable.name ?? tableNo.trim())
      : tableNo.trim();

    // Saara data CheckoutScreen ko bhej rahe hain
    navigation.navigate('Checkout', {
      cartItems,
      subtotal,
      deliveryFee,
      total,
      orderType,
      pickupTime,
      tableNo: finalTableNo,
      tableId: selectedTable ? (selectedTable._id || selectedTable.id) : tableNo.trim(),
    });
  };

  const getTableLabel = (t) => {
    if (t.number !== undefined) return `Table ${t.number}`;
    if (t.tableNumber !== undefined) return `Table ${t.tableNumber}`;
    if (t.name) return t.name;
    return 'Table';
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Your Cart</Text>

      <View style={{ flexDirection: 'row', gap: 10, marginBottom: 12 }}>
        <TouchableOpacity onPress={() => { setOrderType('dine-in'); setMsg(''); }} style={[styles.typeBtn, { backgroundColor: orderType === 'dine-in' ? '#C4452A' : '#EEE' }]}>
          <Text style={[styles.typeText, { color: orderType === 'dine-in' ? '#FFF' : '#000' }]}>Dine In</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => { setOrderType('takeaway'); setMsg(''); }} style={[styles.typeBtn, { backgroundColor: orderType === 'takeaway' ? '#C4452A' : '#EEE' }]}>
          <Text style={[styles.typeText, { color: orderType === 'takeaway' ? '#FFF' : '#000' }]}>Takeaway</Text>
        </TouchableOpacity>
      </View>

      {orderType === 'dine-in' ? (
        <View>
          <Text style={{ fontWeight: 'bold', marginBottom: 8 }}>Select Table:</Text>
          {loadingTables ? <ActivityIndicator /> : null}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {tables.map((t) => {
                const id = t._id || t.id;
                const isSel = selectedTable && (selectedTable._id || selectedTable.id) === id;
                return (
                  <TouchableOpacity key={String(id)} onPress={() => { setSelectedTable(t); setTableNo(String(t.number ?? t.tableNumber ?? '')); }} style={[styles.tableBtn, { backgroundColor: isSel ? '#C4452A' : '#EEE' }]}>
                    <Text style={{ color: isSel ? '#FFF' : '#000', fontWeight: 'bold' }}>{getTableLabel(t)}</Text>
                    {t.status ? <Text style={{ color: isSel ? '#FFF' : '#666', fontSize: 11 }}>{t.status}</Text> : null}
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>
          <Text style={{ fontWeight: 'bold', marginBottom: 8 }}>Or Enter Table No:</Text>
          <TextInput style={styles.input} placeholder="Table No. e.g. 5" value={tableNo} onChangeText={(text) => { setTableNo(text); if (text.trim()) setSelectedTable(null); }} keyboardType="number-pad" />
        </View>
      ) : (
        <TextInput style={styles.input} placeholder="Pickup Time e.g. 20:00" value={pickupTime} onChangeText={setPickupTime} />
      )}

      <FlatList
        data={cartItems}
        keyExtractor={(item, index) => String(item._id || item.id || index)}
        ListEmptyComponent={<Text style={styles.empty}>Cart is empty. Add items from Menu.</Text>}
        renderItem={({ item }) => (
          <View style={styles.itemRow}>
            <Text>{item.name || item.title || 'Food Item'} x {item.quantity || 1}</Text>
            <Text>Rs. {Number(item.price || 0) * Number(item.quantity || 1)}</Text>
          </View>
        )}
      />

      {/* ===== ORDER SUMMARY - VIDEO Jaisa ===== */}
      <View style={styles.summaryBox}>
        <Text style={styles.summaryTitle}>Order summary</Text>
        <View style={styles.summaryRow}><Text>Subtotal</Text><Text>{subtotal.toFixed(2)} PKR</Text></View>
        <View style={styles.summaryRow}><Text>Delivery fee</Text><Text>{deliveryFee.toFixed(2)} PKR</Text></View>
        <View style={[styles.summaryRow, { borderTopWidth: 1, borderTopColor: '#eee', paddingTop: 8 }]}>
          <Text style={{ fontWeight: 'bold' }}>Total</Text>
          <Text style={styles.totalText}>{total.toFixed(2)} PKR</Text>
        </View>
      </View>

      {msg ? <Text style={styles.msg}>{msg}</Text> : null}

      <TouchableOpacity style={styles.btn} onPress={handleProceedToCheckout} disabled={cartItems.length === 0}>
        <Text style={styles.btnText}>Proceed to Checkout →</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#FFF8F0' },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 12, color: '#8B3A2A' },
  typeBtn: { flex: 1, padding: 12, borderRadius: 10, alignItems: 'center' },
  typeText: { fontWeight: 'bold' },
  tableBtn: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 10, alignItems: 'center' },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 10, marginBottom: 12, backgroundColor: '#fff' },
  itemRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderColor: '#eee', backgroundColor: '#fff', paddingHorizontal: 8 },
  empty: { marginTop: 20, color: '#666' },
  summaryBox: { backgroundColor: '#fff', padding: 14, borderRadius: 12, marginTop: 12 },
  summaryTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 8 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  totalText: { fontWeight: 'bold', color: '#C4452A', fontSize: 16 },
  msg: { color: 'red', fontWeight: 'bold', marginTop: 10, textAlign: 'center' },
  btn: { backgroundColor: '#C4452A', padding: 16, alignItems: 'center', borderRadius: 12, marginTop: 16 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});