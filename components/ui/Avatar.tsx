import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { useTheme } from '@/hooks/useTheme';

interface AvatarProps {
  source?: string;
  name?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showStatus?: boolean;
  isOnline?: boolean;
}

export function Avatar({
  source,
  name,
  size = 'md',
  showStatus = false,
  isOnline = false,
}: AvatarProps) {
  const { colors } = useTheme();
  
  const sizes = {
    sm: 32,
    md: 44,
    lg: 56,
    xl: 80,
  };
  
  const fontSizes = {
    sm: 12,
    md: 16,
    lg: 20,
    xl: 28,
  };
  
  const statusSizes = {
    sm: 10,
    md: 12,
    lg: 14,
    xl: 18,
  };
  
  const dimension = sizes[size];
  const fontSize = fontSizes[size];
  const statusSize = statusSizes[size];
  
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };
  
  return (
    <View style={[styles.container, { width: dimension, height: dimension }]}>
      {source ? (
        <Image
          source={{ uri: source }}
          style={[
            styles.image,
            { width: dimension, height: dimension, borderRadius: dimension / 2 },
          ]}
          contentFit="cover"
          transition={200}
        />
      ) : (
        <View style={[
          styles.fallback,
          {
            width: dimension,
            height: dimension,
            borderRadius: dimension / 2,
            backgroundColor: colors.primary,
          },
        ]}>
          <Text style={[styles.initials, { fontSize, color: '#fff' }]}>
            {name ? getInitials(name) : '?'}
          </Text>
        </View>
      )}
      {showStatus && (
        <View style={[
          styles.status,
          {
            width: statusSize,
            height: statusSize,
            borderRadius: statusSize / 2,
            backgroundColor: isOnline ? colors.success : colors.textMuted,
            borderColor: colors.card,
          },
        ]} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  image: {
    backgroundColor: '#e5e5e5',
  },
  fallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    fontWeight: '600',
  },
  status: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    borderWidth: 2,
  },
});