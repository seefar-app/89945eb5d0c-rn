import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: keyof typeof Ionicons.glyphMap;
  trend?: { value: number; isPositive: boolean };
  variant?: 'default' | 'gradient' | 'warning';
  delay?: number;
}

export function StatCard({
  title,
  value,
  icon,
  trend,
  variant = 'default',
  delay = 0,
}: StatCardProps) {
  const { colors } = useTheme();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(20)).current;
  
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        delay,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 400,
        delay,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);
  
  if (variant === 'gradient') {
    return (
      <Animated.View style={[
        styles.container,
        { opacity: fadeAnim, transform: [{ translateY }] },
      ]}>
        <LinearGradient
          colors={['#d97706', '#f59e0b', '#fbbf24']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradientCard}
        >
          <View style={styles.iconContainer}>
            <Ionicons name={icon} size={24} color="#fff" />
          </View>
          <Text style={styles.gradientValue}>{value}</Text>
          <Text style={styles.gradientTitle}>{title}</Text>
        </LinearGradient>
      </Animated.View>
    );
  }
  
  if (variant === 'warning') {
    return (
      <Animated.View style={[
        styles.container,
        { opacity: fadeAnim, transform: [{ translateY }] },
      ]}>
        <View style={[styles.card, { backgroundColor: colors.warningLight }]}>
          <View style={[styles.iconContainer, { backgroundColor: colors.warning }]}>
            <Ionicons name={icon} size={24} color="#fff" />
          </View>
          <Text style={[styles.value, { color: colors.warning }]}>{value}</Text>
          <Text style={[styles.title, { color: colors.warning }]}>{title}</Text>
        </View>
      </Animated.View>
    );
  }
  
  return (
    <Animated.View style={[
      styles.container,
      { opacity: fadeAnim, transform: [{ translateY }] },
    ]}>
      <View style={[styles.card, { backgroundColor: colors.card }]}>
        <View style={[styles.iconContainer, { backgroundColor: colors.primary + '20' }]}>
          <Ionicons name={icon} size={24} color={colors.primary} />
        </View>
        <Text style={[styles.value, { color: colors.text }]}>{value}</Text>
        <Text style={[styles.title, { color: colors.textSecondary }]}>{title}</Text>
        {trend && (
          <View style={styles.trendContainer}>
            <Ionicons 
              name={trend.isPositive ? 'trending-up' : 'trending-down'} 
              size={14} 
              color={trend.isPositive ? colors.success : colors.error} 
            />
            <Text style={[
              styles.trendText,
              { color: trend.isPositive ? colors.success : colors.error },
            ]}>
              {trend.value}%
            </Text>
          </View>
        )}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minWidth: '45%',
    margin: 4,
  },
  card: {
    padding: 16,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  gradientCard: {
    padding: 16,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 5,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  value: {
    fontSize: 28,
    fontWeight: '700',
  },
  gradientValue: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
  },
  title: {
    fontSize: 13,
    fontWeight: '500',
    marginTop: 4,
  },
  gradientTitle: {
    fontSize: 13,
    fontWeight: '500',
    marginTop: 4,
    color: 'rgba(255,255,255,0.9)',
  },
  trendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  trendText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
});