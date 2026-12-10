import { createTheme, rem } from '@mantine/core';

export const theme = createTheme({
  primaryColor: 'blue',
  primaryShade: 6, // #2563EB
  defaultRadius: 'md', // 10 px, matches the mockup
  fontFamily: 'Inter, system-ui, -apple-system, Segoe UI, Roboto, sans-serif',
  headings: { fontFamily: 'Inter, system-ui, sans-serif', fontWeight: '680' },
  fontSizes: { xs: rem(11), sm: rem(13), md: rem(14), lg: rem(18), xl: rem(28) },
  colors: {
    // the four status colours live here so no component invents one
    present: ['#E8F8F0', '#D3F2E4', '#A6E7C6', '#6FD8A6', '#3FCB8A', '#12B76A', '#0B9E58', '#0B7A4B', '#08603B', '#064A2D'],
    late: ['#FFF6E6', '#FFEBC7', '#FCD9A0', '#F9C274', '#F9A93F', '#F79009', '#D97706', '#B54708', '#8F3A08', '#6B2B06'],
    absent: ['#FEF3F2', '#FEE4E2', '#FDA29B', '#F97066', '#F04438', '#D92D20', '#B42318', '#912018', '#7A271A', '#55160C'],
  },
  components: {
    Card: { defaultProps: { withBorder: true, radius: 'md', padding: 'lg' } },
    Button: { defaultProps: { radius: 'md' } },
    Table: { defaultProps: { verticalSpacing: 'sm', highlightOnHover: true } },
  },
});
