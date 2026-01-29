import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/hooks/useTheme';

interface BadgeProps {
  label: string;
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info' | 'pending';
  size?: 'sm' | 'md';
  pulse?: boolean;
}

export function Badge({
  label,
  variant = 'default',
  size = 'md',
  pulse = false,
}: BadgeProps) {
  const { colors } = useTheme();
  
  const variantStyles = {
    default: { bg: colors.backgroundSecondary, text: colors.text },
    success: { bg: colors.successLight, text: colors.success },
    warning: { bg: colors.warningLight, text: colors.warning },
    error: { bg: colors.errorLight, text: colors.error },
    info: { bg: colors.infoLight, text: colors.info },
    pending: { bg: '#fef3c7', text: '#d97706' },
  };
  
  const currentVariant = variantStyles[variant];
  
  return (
    <View style={[
      styles.badge,
      {
        backgroundColor: currentVariant.bg,
        paddingVertical: size === 'sm' ? 4 : 6,
        paddingHorizontal: size === 'sm' ? 8 : 12,
      },
    ]}>
      {pulse && (
        <View style={[
          styles.dot,
          { backgroundColor: currentVariant.text },
        ]} />
      )}
      <Text style={[
        styles.text,
        {
          color: currentVariant.text,
          fontSize: size === 'sm' ? 10 : 12,
        },
      ]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  text: {
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});