import { Colors, ColorScheme } from '@/constants/Colors';
import { useColorScheme } from './useColorScheme';

export function useTheme() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme as ColorScheme];
  
  return {
    colors,
    colorScheme,
    isDark: colorScheme === 'dark',
  };
}