export interface ThemePalette {
  bg: string; surface: string; elevated: string
  ink: string; textSecondary: string; textMuted: string
  hairline: string; accent: string; accentMark: string
}

export const lightPalette: ThemePalette = {
  bg: '#F4F0E8', surface: '#FBF9F4', elevated: '#EDE7DB',
  ink: '#1A1712', textSecondary: '#4A443B', textMuted: '#5E564A',
  hairline: '#D8D0C2', accent: '#A34A2E', accentMark: '#C2603F',
}

export const darkPalette: ThemePalette = {
  bg: '#14110D', surface: '#1C1813', elevated: '#24201A',
  ink: '#EDE6D8', textSecondary: '#B8AF9E', textMuted: '#948B78',
  hairline: '#322C22', accent: '#D07B52', accentMark: '#D07B52',
}
