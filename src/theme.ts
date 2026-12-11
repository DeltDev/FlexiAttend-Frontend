import { createTheme, rem } from '@mantine/core';

/**
 * dexa group brand red (#A32B2B) is the page, not an accent on white.
 * The dark scale is tinted red so Mantine's dark scheme (white text,
 * elevated surfaces) sits on the brand colour without a second palette.
 */
const dexa = [
  '#FDECEC',
  '#F9D5D5',
  '#F0AFAE',
  '#E58C8B',
  '#D26462',
  '#C24A48',
  '#B23A38',
  '#A32B2B',
  '#8E2323',
  '#751A1A',
] as const;

// dark[7] is the page (#A32B2B), dark[6] a card on top of it, dark[0] the text.
const dexaDark = [
  '#FFFFFF',
  '#FCEFEF',
  '#F4DBDB',
  '#E9C6C6',
  '#DCADAD',
  '#C26663',
  '#B23A36',
  '#A32B2B',
  '#8E2323',
  '#701919',
] as const;

// A warm neutral so a badge or avatar can stand apart from the red.
const sand = [
  '#FFF8EF',
  '#FBEEDC',
  '#F3DCC0',
  '#EBC79F',
  '#E2B27D',
  '#D69C5F',
  '#C98A4B',
  '#B0763D',
  '#8F5E31',
  '#6E4726',
] as const;

export const theme = createTheme({
  primaryColor: 'dexa',
  primaryShade: { light: 7, dark: 7 },
  defaultRadius: 'md',
  fontFamily: "'Manrope', 'Segoe UI', system-ui, sans-serif",
  headings: {
    fontFamily: "'Manrope', 'Segoe UI', system-ui, sans-serif",
    fontWeight: '800',
  },
  fontSizes: { xs: rem(11), sm: rem(13), md: rem(14), lg: rem(18), xl: rem(28) },
  colors: {
    dexa,
    // White text, red-tinted surfaces, brand red page.
    dark: dexaDark,
    sand,
    // the four status colours live here so no component invents one
    present: ['#E8F8F0', '#D3F2E4', '#A6E7C6', '#6FD8A6', '#3FCB8A', '#12B76A', '#0B9E58', '#0B7A4B', '#08603B', '#064A2D'],
    late: ['#FFF6E6', '#FFEBC7', '#FCD9A0', '#F9C274', '#F9A93F', '#F79009', '#D97706', '#B54708', '#8F3A08', '#6B2B06'],
    absent: ['#FEF3F2', '#FEE4E2', '#FDA29B', '#F97066', '#F04438', '#D92D20', '#B42318', '#912018', '#7A271A', '#55160C'],
  },
  components: {
    Card: { defaultProps: { withBorder: true, radius: 'lg', padding: 'lg' } },
    Paper: { defaultProps: { radius: 'lg' } },
    // No filled red button on a red page: the default is a white pill.
    Button: { defaultProps: { radius: 'xl', variant: 'white', color: 'dexa' } },
    ActionIcon: { defaultProps: { radius: 'xl' } },
    Avatar: { defaultProps: { radius: 'xl' } },
    Modal: { defaultProps: { radius: 'lg', centered: true } },
    Table: { defaultProps: { verticalSpacing: 'sm', highlightOnHover: true } },
    Anchor: { defaultProps: { c: 'white' } },
  },
});
