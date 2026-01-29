import React, { useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  RefreshControl,
  Pressable,
  Animated,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/hooks/useTheme';
import { useAuthStore } from '@/store/useAuthStore';
import { useStore } from '@/store/useStore';
import { Avatar } from '@/components/ui/Avatar';
import { Card } from '@/components/ui/Card';
import { StatCard } from '@/components/shared/StatCard';
import { ProductCard } from '@/components/shared/ProductCard';
import { ActivityItem } from '@/components/shared/ActivityItem';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { user } = useAuthStore();
  const { 
    getDashboardStats, 
    getLowStockProducts, 
    getRecentLogs,
    products,
    addToCart,
  } = useStore();
  
  const [refreshing, setRefreshing] = React.useState(false);
  
  const stats = getDashboardStats();
  const lowStockProducts = getLowStockProducts();
  const recentLogs = getRecentLogs();
  
  const headerAnim = useRef(new Animated.Value(0)).current;
  
  useEffect(() => {
    Animated.timing(headerAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, []);
  
  const onRefresh = async () => {
    setRefreshing(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setRefreshing(false);
  };
  
  const handleQuickAction = (action: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    switch (action) {
      case 'scan':
        router.push('/(tabs)/scan');
        break;
      case 'products':
        router.push('/inventory/products');
        break;
      case 'invoices':
        router.push('/(tabs)/invoices');
        break;
      case 'settings':
        router.push('/settings/company');
        break;
    }
  };
  
  const quickActions = [
    { icon: 'qr-code', label: 'Scan', action: 'scan', color: '#d97706' },
    { icon: 'cube', label: 'Products', action: 'products', color: '#3b82f6' },
    { icon: 'document-text', label: 'Invoices', action: 'invoices', color: '#10b981' },
    { icon: 'settings', label: 'Settings', action: 'settings', color: '#8b5cf6' },
  ];
  
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };
  
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <LinearGradient
        colors={['#d97706', '#f59e0b', '#fbbf24']}
        style={[styles.header, { paddingTop: insets.top + 16 }]}
      >
        <Animated.View style={[
          styles.headerContent,
          {
            opacity: headerAnim,
            transform: [{
              translateY: headerAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [-20, 0],
              }),
            }],
          },
        ]}>
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.greeting}>{getGreeting()}</Text>
              <Text style={styles.userName}>{user?.name || 'User'}</Text>
            </View>
            <Pressable onPress={() => router.push('/(tabs)/profile')}>
              <Avatar 
                source={user?.avatar} 
                name={user?.name} 
                size="lg"
                showStatus
                isOnline
              />
            </Pressable>
          </View>
          
          {/* Quick Actions */}
          <View style={styles.quickActions}>
            {quickActions.map((action, index) => (
              <Pressable
                key={action.action}
                onPress={() => handleQuickAction(action.action)}
                style={styles.quickAction}
              >
                <View style={[styles.quickActionIcon, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
                  <Ionicons name={action.icon as any} size={24} color="#fff" />
                </View>
                <Text style={styles.quickActionLabel}>{action.label}</Text>
              </Pressable>
            ))}
          </View>
        </Animated.View>
      </LinearGradient>
      
      <ScrollView
        style={styles.content}
        contentContainerStyle={[styles.contentContainer, { paddingBottom: 100 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
      >
        {/* Stats Grid */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Dashboard Overview
          </Text>
          <View style={styles.statsGrid}>
            <StatCard
              title="Total Products"
              value={stats.totalProducts}
              icon="cube"
              variant="gradient"
              delay={0}
            />
            <StatCard
              title="Low Stock"
              value={stats.lowStockItems}
              icon="warning"
              variant={stats.lowStockItems > 0 ? 'warning' : 'default'}
              delay={100}
            />
            <StatCard
              title="Today's Scans"
              value={stats.todayScans}
              icon="scan"
              delay={200}
            />
            <StatCard
              title="Pending"
              value={stats.pendingInvoices}
              icon="time"
              delay={300}
            />
          </View>
        </View>
        
        {/* Inventory Value Card */}
        <View style={styles.section}>
          <Card variant="gradient" padding="lg">
            <View style={styles.valueCard}>
              <View>
                <Text style={styles.valueLabel}>Total Inventory Value</Text>
                <Text style={styles.valueAmount}>
                  {stats.totalValue.toLocaleString('en-US', { 
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })} MAD
                </Text>
              </View>
              <View style={styles.valueIcon}>
                <Ionicons name="trending-up" size={32} color="#fff" />
              </View>
            </View>
          </Card>
        </View>
        
        {/* Low Stock Alert */}
        {lowStockProducts.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                ⚠️ Low Stock Alert
              </Text>
              <Pressable onPress={() => router.push('/inventory/products')}>
                <Text style={[styles.seeAll, { color: colors.primary }]}>See All</Text>
              </Pressable>
            </View>
            {lowStockProducts.slice(0, 3).map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                compact
                onPress={() => router.push('/inventory/products')}
              />
            ))}
          </View>
        )}
        
        {/* Recent Activity */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Recent Activity
            </Text>
          </View>
          {recentLogs.slice(0, 5).map((log) => (
            <ActivityItem key={log.id} log={log} />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerContent: {},
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  greeting: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.9)',
  },
  userName: {
    fontSize: 26,
    fontWeight: '800',
    color: '#fff',
    marginTop: 2,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  quickAction: {
    alignItems: 'center',
    flex: 1,
  },
  quickActionIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  quickActionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.9)',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingTop: 20,
    paddingHorizontal: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
  },
  seeAll: {
    fontSize: 14,
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -4,
  },
  valueCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  valueLabel: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
    marginBottom: 4,
  },
  valueAmount: {
    fontSize: 28,
    fontWeight: '800',
    color: '#fff',
  },
  valueIcon: {
    width: 60,
    height: 60,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});