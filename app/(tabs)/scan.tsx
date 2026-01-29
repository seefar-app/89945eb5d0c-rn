import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Pressable,
  Animated,
  Modal,
  ScrollView,
  Alert,
  Dimensions,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/hooks/useTheme';
import { useStore } from '@/store/useStore';
import { useAuthStore } from '@/store/useAuthStore';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { CartItem } from '@/components/shared/CartItem';
import { EmptyState } from '@/components/shared/EmptyState';
import { Product, Staff } from '@/types';

const { width, height } = Dimensions.get('window');

export default function ScanScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { user } = useAuthStore();
  const { 
    products, 
    cart, 
    staff,
    addToCart, 
    removeFromCart,
    updateCartQuantity,
    clearCart,
    getCartTotal,
    createInvoice,
  } = useStore();
  
  const [permission, requestPermission] = useCameraPermissions();
  const [scanning, setScanning] = useState(false);
  const [scannedProduct, setScannedProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState('1');
  const [showCart, setShowCart] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);
  const [notes, setNotes] = useState('');
  
  const scanAnim = useRef(new Animated.Value(0)).current;
  
  useEffect(() => {
    if (scanning) {
      const animation = Animated.loop(
        Animated.sequence([
          Animated.timing(scanAnim, {
            toValue: 1,
            duration: 1500,
            useNativeDriver: true,
          }),
          Animated.timing(scanAnim, {
            toValue: 0,
            duration: 1500,
            useNativeDriver: true,
          }),
        ])
      );
      animation.start();
      return () => animation.stop();
    }
  }, [scanning]);
  
  const handleBarCodeScanned = ({ type, data }: { type: string; data: string }) => {
    if (!scanning) return;
    
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setScanning(false);
    
    // Find product by barcode (simulate)
    const product = products.find(p => p.barcode === data);
    if (product) {
      setScannedProduct(product);
    } else {
      // Demo: Select a random product
      const randomProduct = products[Math.floor(Math.random() * products.length)];
      setScannedProduct(randomProduct);
    }
  };
  
  const handleAddToCart = () => {
    if (scannedProduct) {
      const qty = parseInt(quantity) || 1;
      if (qty > scannedProduct.quantity) {
        Alert.alert('Insufficient Stock', `Only ${scannedProduct.quantity} items available.`);
        return;
      }
      addToCart(scannedProduct, qty);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setScannedProduct(null);
      setQuantity('1');
    }
  };
  
  const handleCreateInvoice = () => {
    if (!selectedStaff) {
      Alert.alert('Select Staff', 'Please select a staff member to assign this invoice.');
      return;
    }
    
    const invoice = createInvoice(
      selectedStaff.id,
      selectedStaff.name,
      user?.id || 'unknown',
      user?.name || 'Unknown User',
      notes
    );
    
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setShowAssignModal(false);
    setShowCart(false);
    setSelectedStaff(null);
    setNotes('');
    
    router.push(`/invoice/${invoice.id}`);
  };
  
  if (!permission) {
    return <View style={styles.container} />;
  }
  
  if (!permission.granted) {
    return (
      <View style={[styles.container, styles.permissionContainer, { backgroundColor: colors.background }]}>
        <View style={[styles.permissionIcon, { backgroundColor: colors.primary + '20' }]}>
          <Ionicons name="camera" size={48} color={colors.primary} />
        </View>
        <Text style={[styles.permissionTitle, { color: colors.text }]}>
          Camera Permission Required
        </Text>
        <Text style={[styles.permissionText, { color: colors.textSecondary }]}>
          We need camera access to scan QR codes and barcodes for inventory management.
        </Text>
        <Button
          title="Grant Permission"
          onPress={requestPermission}
          icon="camera"
          style={{ marginTop: 24 }}
        />
      </View>
    );
  }
  
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <LinearGradient
        colors={['#d97706', '#f59e0b']}
        style={[styles.header, { paddingTop: insets.top + 12 }]}
      >
        <Text style={styles.headerTitle}>Scan Products</Text>
        <Pressable 
          onPress={() => setShowCart(true)}
          style={styles.cartButton}
        >
          <Ionicons name="cart" size={24} color="#fff" />
          {cart.length > 0 && (
            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeText}>{cart.length}</Text>
            </View>
          )}
        </Pressable>
      </LinearGradient>
      
      {/* Scanner Area */}
      <View style={styles.scannerContainer}>
        {scanning ? (
          <CameraView
            style={styles.camera}
            facing="back"
            barcodeScannerSettings={{
              barcodeTypes: ['qr', 'ean13', 'ean8', 'code128', 'code39'],
            }}
            onBarcodeScanned={handleBarCodeScanned}
          >
            <View style={styles.overlay}>
              <View style={styles.scanFrame}>
                <Animated.View style={[
                  styles.scanLine,
                  {
                    transform: [{
                      translateY: scanAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0, 200],
                      }),
                    }],
                  },
                ]} />
              </View>
              <Text style={styles.scanHint}>
                Align barcode within the frame
              </Text>
            </View>
          </CameraView>
        ) : (
          <View style={[styles.scanPlaceholder, { backgroundColor: colors.backgroundSecondary }]}>
            <Ionicons name="qr-code" size={80} color={colors.primary} />
            <Text style={[styles.scanPlaceholderText, { color: colors.text }]}>
              Ready to Scan
            </Text>
            <Text style={[styles.scanPlaceholderHint, { color: colors.textSecondary }]}>
              Tap the button below to start scanning
            </Text>
          </View>
        )}
      </View>
      
      {/* Controls */}
      <View style={[styles.controls, { backgroundColor: colors.card }]}>
        <Button
          title={scanning ? 'Stop Scanning' : 'Start Scanning'}
          onPress={() => setScanning(!scanning)}
          icon={scanning ? 'stop' : 'scan'}
          variant={scanning ? 'destructive' : 'primary'}
          fullWidth
          size="lg"
        />
        
        <View style={styles.quickSelect}>
          <Text style={[styles.quickSelectTitle, { color: colors.textSecondary }]}>
            Or quick select a product:
          </Text>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.productChips}
          >
            {products.slice(0, 6).map((product) => (
              <Pressable
                key={product.id}
                onPress={() => {
                  setScannedProduct(product);
                  setScanning(false);
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }}
                style={[styles.productChip, { backgroundColor: colors.backgroundSecondary }]}
              >
                <Text style={[styles.productChipText, { color: colors.text }]} numberOfLines={1}>
                  {product.sku}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </View>
      
      {/* Scanned Product Modal */}
      <Modal
        visible={scannedProduct !== null}
        animationType="slide"
        transparent
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.productModal, { backgroundColor: colors.card }]}>
            <View style={styles.modalHandle} />
            
            {scannedProduct && (
              <>
                <View style={styles.productHeader}>
                  <View style={[styles.productImagePlaceholder, { backgroundColor: colors.primary + '20' }]}>
                    <Ionicons name="cube" size={40} color={colors.primary} />
                  </View>
                  <View style={styles.productInfo}>
                    <Text style={[styles.productName, { color: colors.text }]}>
                      {scannedProduct.name}
                    </Text>
                    <Text style={[styles.productSku, { color: colors.textMuted }]}>
                      {scannedProduct.sku}
                    </Text>
                    <Text style={[styles.productPrice, { color: colors.primary }]}>
                      {scannedProduct.price.toFixed(2)} MAD
                    </Text>
                  </View>
                </View>
                
                <View style={styles.stockInfo}>
                  <Text style={[styles.stockLabel, { color: colors.textSecondary }]}>
                    Available Stock
                  </Text>
                  <Text style={[
                    styles.stockValue,
                    { color: scannedProduct.quantity <= scannedProduct.minQuantity ? colors.error : colors.success },
                  ]}>
                    {scannedProduct.quantity} units
                  </Text>
                </View>
                
                <Input
                  label="Quantity"
                  value={quantity}
                  onChangeText={setQuantity}
                  keyboardType="number-pad"
                  icon="calculator"
                />
                
                <View style={styles.modalActions}>
                  <Button
                    title="Cancel"
                    onPress={() => {
                      setScannedProduct(null);
                      setQuantity('1');
                    }}
                    variant="ghost"
                    style={{ flex: 1, marginRight: 8 }}
                  />
                  <Button
                    title="Add to Cart"
                    onPress={handleAddToCart}
                    icon="cart"
                    style={{ flex: 2 }}
                  />
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
      
      {/* Cart Modal */}
      <Modal
        visible={showCart}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={[styles.cartModal, { backgroundColor: colors.background }]}>
          <View style={[styles.cartHeader, { borderBottomColor: colors.border }]}>
            <Text style={[styles.cartTitle, { color: colors.text }]}>Shopping Cart</Text>
            <Pressable onPress={() => setShowCart(false)}>
              <Ionicons name="close" size={28} color={colors.text} />
            </Pressable>
          </View>
          
          {cart.length === 0 ? (
            <EmptyState
              icon="cart-outline"
              title="Cart is Empty"
              description="Scan products to add them to your cart"
              actionLabel="Start Scanning"
              onAction={() => {
                setShowCart(false);
                setScanning(true);
              }}
            />
          ) : (
            <>
              <ScrollView 
                style={styles.cartList}
                contentContainerStyle={{ padding: 20 }}
              >
                {cart.map((item) => (
                  <CartItem
                    key={item.product.id}
                    item={item}
                    onQuantityChange={(qty) => updateCartQuantity(item.product.id, qty)}
                    onRemove={() => removeFromCart(item.product.id)}
                  />
                ))}
              </ScrollView>
              
              <View style={[styles.cartFooter, { backgroundColor: colors.card }]}>
                <View style={styles.cartTotal}>
                  <Text style={[styles.cartTotalLabel, { color: colors.textSecondary }]}>
                    Total ({cart.reduce((sum, item) => sum + item.quantity, 0)} items)
                  </Text>
                  <Text style={[styles.cartTotalValue, { color: colors.primary }]}>
                    {getCartTotal().toFixed(2)} MAD
                  </Text>
                </View>
                <View style={styles.cartActions}>
                  <Button
                    title="Clear"
                    onPress={clearCart}
                    variant="ghost"
                    size="sm"
                    style={{ marginRight: 12 }}
                  />
                  <Button
                    title="Create Invoice"
                    onPress={() => setShowAssignModal(true)}
                    icon="document-text"
                    style={{ flex: 1 }}
                  />
                </View>
              </View>
            </>
          )}
        </View>
      </Modal>
      
      {/* Assign Staff Modal */}
      <Modal
        visible={showAssignModal}
        animationType="slide"
        transparent
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.assignModal, { backgroundColor: colors.card }]}>
            <View style={styles.modalHandle} />
            <Text style={[styles.assignTitle, { color: colors.text }]}>
              Assign to Staff
            </Text>
            <Text style={[styles.assignSubtitle, { color: colors.textSecondary }]}>
              Select a team member responsible for this order
            </Text>
            
            <ScrollView style={styles.staffList}>
              {staff.filter(s => s.isActive).map((member) => (
                <Pressable
                  key={member.id}
                  onPress={() => {
                    setSelectedStaff(member);
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }}
                  style={[
                    styles.staffItem,
                    { 
                      backgroundColor: selectedStaff?.id === member.id 
                        ? colors.primary + '20' 
                        : colors.backgroundSecondary,
                      borderColor: selectedStaff?.id === member.id 
                        ? colors.primary 
                        : 'transparent',
                    },
                  ]}
                >
                  <View style={[styles.staffAvatar, { backgroundColor: colors.primary }]}>
                    <Text style={styles.staffAvatarText}>
                      {member.name.split(' ').map(n => n[0]).join('')}
                    </Text>
                  </View>
                  <View style={styles.staffInfo}>
                    <Text style={[styles.staffName, { color: colors.text }]}>
                      {member.name}
                    </Text>
                    <Text style={[styles.staffRole, { color: colors.textMuted }]}>
                      {member.role.charAt(0).toUpperCase() + member.role.slice(1)}
                    </Text>
                  </View>
                  {selectedStaff?.id === member.id && (
                    <Ionicons name="checkmark-circle" size={24} color={colors.primary} />
                  )}
                </Pressable>
              ))}
            </ScrollView>
            
            <Input
              label="Notes (Optional)"
              placeholder="Add any notes for this order..."
              value={notes}
              onChangeText={setNotes}
              multiline
            />
            
            <View style={styles.modalActions}>
              <Button
                title="Cancel"
                onPress={() => {
                  setShowAssignModal(false);
                  setSelectedStaff(null);
                }}
                variant="ghost"
                style={{ flex: 1, marginRight: 8 }}
              />
              <Button
                title="Create Invoice"
                onPress={handleCreateInvoice}
                icon="document-text"
                disabled={!selectedStaff}
                style={{ flex: 2 }}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  permissionContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  permissionIcon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  permissionTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
  },
  permissionText: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#fff',
  },
  cartButton: {
    position: 'relative',
    padding: 8,
  },
  cartBadge: {
    position: 'absolute',
    top: 2,
    right: 2,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#ef4444',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#fff',
  },
  scannerContainer: {
    flex: 1,
    margin: 20,
    borderRadius: 24,
    overflow: 'hidden',
  },
  camera: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  scanFrame: {
    width: 250,
    height: 250,
    borderWidth: 3,
    borderColor: '#fff',
    borderRadius: 24,
    overflow: 'hidden',
  },
  scanLine: {
    height: 3,
    backgroundColor: '#fbbf24',
    shadowColor: '#fbbf24',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 8,
  },
  scanHint: {
    marginTop: 24,
    fontSize: 16,
    color: '#fff',
    fontWeight: '500',
  },
  scanPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 24,
  },
  scanPlaceholderText: {
    fontSize: 20,
    fontWeight: '700',
    marginTop: 16,
  },
  scanPlaceholderHint: {
    fontSize: 14,
    marginTop: 8,
  },
  controls: {
    padding: 20,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 10,
  },
  quickSelect: {
    marginTop: 20,
  },
  quickSelectTitle: {
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 12,
  },
  productChips: {
    paddingRight: 20,
  },
  productChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 8,
  },
  productChipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  productModal: {
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 24,
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: '#d1d5db',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 20,
  },
  productHeader: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  productImagePlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  productInfo: {
    flex: 1,
    marginLeft: 16,
  },
  productName: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  productSku: {
    fontSize: 13,
    marginBottom: 8,
  },
  productPrice: {
    fontSize: 20,
    fontWeight: '700',
  },
  stockInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    padding: 16,
    backgroundColor: 'rgba(0,0,0,0.03)',
    borderRadius: 12,
  },
  stockLabel: {
    fontSize: 14,
  },
  stockValue: {
    fontSize: 16,
    fontWeight: '700',
  },
  modalActions: {
    flexDirection: 'row',
    marginTop: 16,
  },
  cartModal: {
    flex: 1,
  },
  cartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
  },
  cartTitle: {
    fontSize: 22,
    fontWeight: '700',
  },
  cartList: {
    flex: 1,
  },
  cartFooter: {
    padding: 20,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 10,
  },
  cartTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  cartTotalLabel: {
    fontSize: 15,
  },
  cartTotalValue: {
    fontSize: 24,
    fontWeight: '800',
  },
  cartActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  assignModal: {
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 24,
    maxHeight: '80%',
  },
  assignTitle: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 4,
  },
  assignSubtitle: {
    fontSize: 14,
    marginBottom: 20,
  },
  staffList: {
    maxHeight: 250,
    marginBottom: 16,
  },
  staffItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    marginBottom: 8,
    borderWidth: 2,
  },
  staffAvatar: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  staffAvatarText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
  staffInfo: {
    flex: 1,
    marginLeft: 12,
  },
  staffName: {
    fontSize: 16,
    fontWeight: '600',
  },
  staffRole: {
    fontSize: 13,
    marginTop: 2,
  },
});