import { Text, TextProps, StyleSheet } from 'react-native';
import { useTheme } from '@/hooks/useTheme';

interface ThemedTextProps extends TextProps {
  variant?: 'default' | 'secondary' | 'muted' | 'heading' | 'title';
  weight?: 'normal' | 'medium' | 'semibold' | 'bold';
}

export function ThemedText({ 
  style, 
  variant = 'default',
  weight = 'normal',
  ...props 
}: ThemedTextProps) {
  const { colors } = useTheme();
  
  const textColors = {
    default: colors.text,
    secondary: colors.textSecondary,
    muted: colors.textMuted,
    heading: colors.text,
    title: colors.text,
  };
  
  const fontWeights = {
    normal: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  };
  
  const fontSizes = {
    default: 16,
    secondary: 14,
    muted: 12,
    heading: 24,
    title: 32,
  };
  
  return (
    <Text
      style={[
        { 
          color: textColors[variant],
          fontWeight: fontWeights[weight],
          fontSize: fontSizes[variant],
        },
        style,
      ]}
      {...props}
    />
  );
}