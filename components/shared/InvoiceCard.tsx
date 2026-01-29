import React, { useRef } from 'react';
import { View, Text, StyleSheet, Pressable, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { format } from 'date-fns';
import { useTheme } from '@/hooks/useTheme';
import { Invoice } from '@/types';
import { Badge } from '../ui/Badge';
import { Avatar } from '../ui/Avatar';

interface InvoiceCardProps {
  invoice: Invoice;
  onPress?: () => void;
}

export function InvoiceCard({ invoice, onPress }: InvoiceCardProps) {
  const { colors } = useTheme();
  const scaleAnim = useRef(new Animated.Value(1)).current;
  
  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.98,
      useNativeDriver: true,
    }).start();
  };
  
  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };
  
  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress?.();
  };
  
  const getStatusVariant = (status: Invoice['status']) => {
    switch (status) {
      case 'pending': return 'pending';
      case 'in_progress': return 'info';
      case 'completed': return 'success';
      case 'invoiced': return 'success';
      case 'archived': return 'default';
      default: return 'default';
    }
  };
  
  const getStatusLabel = (status: Invoice['status']) => {
    switch (status) {
      case 'pending': return 'Pending';
      case 'in_progress': return 'In Progress';
      case 'completed': return 'Completed';
      case 'invoiced': return 'Invoiced';
      case 'archived': return 'Archived';
      default: return status;
    }
  };
  
  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <Pressable
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[styles.card, { backgroundColor: colors.card }]}
      >
        <View style={styles.header}>
          <View style={styles.invoiceInfo}>
            <Text style={[styles.invoiceNumber, { color: colors.text }]}>
              {invoice.invoiceNumber}
            </Text>
            <Text style={[styles.date, { color: colors.textMuted }]}>
              {format(new Date(invoice.date), 'MMM dd, yyyy')}
            </Text>
          </View>
          <Badge 
            label={getStatusLabel(invoice.status)} 
            variant={getStatusVariant(invoice.status)}
            pulse={invoice.status === 'in_progress'}
          />
        </View>
        
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        
        <View style={styles.body}>
          <View style={styles.assignedTo}>
            <Text style={[styles.label, { color: colors.textMuted }]}>Assigned to</Text>
            <View style={styles.assignee}>
              <Avatar name={invoice.assignedToName} size="sm" />
              <Text style={[styles.assigneeName, { color: colors.text }]}>
                {invoice.assignedToName}
              </Text>
            </View>
          </View>
          <View style={styles.items}>
            <Text style={[styles.label, { color: colors.textMuted }]}>Items</Text>
            <Text style={[styles.itemCount, { color: colors.text }]}>
              {invoice.items.length} product{invoice.items.length !== 1 ? 's' : ''}
            </Text>
          </View>
        </View>
        
        <View style={styles.footer}>
          <Text style={[styles.totalLabel, { color: colors.textSecondary }]}>Total</Text>
          <Text style={[styles.total, { color: colors.primary }]}>
            {invoice.total.toFixed(2)} MAD
          </Text>
        </View>
        
        <View style={styles.chevron}>
          <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  invoiceInfo: {},
  invoiceNumber: {
    fontSize: 17,
    fontWeight: '700',
  },
  date: {
    fontSize: 13,
    marginTop: 2,
  },
  divider: {
    height: 1,
    marginVertical: 14,
  },
  body: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  assignedTo: {},
  items: {},
  label: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  assignee: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  assigneeName: {
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 8,
  },
  itemCount: {
    fontSize: 14,
    fontWeight: '500',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  total: {
    fontSize: 20,
    fontWeight: '700',
  },
  chevron: {
    position: 'absolute',
    right: 16,
    top: '50%',
  },
});