import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig } from 'vite'

// Development runs both Nest apps on the host, so Vite sends each API prefix
// to the app that owns it. The 8080 gateway is only used by the Docker stack.
// Override the targets with VITE_AUTH_URL / VITE_ATTENDANCE_URL if the apps
// listen on other ports.
const AUTH = process.env.VITE_AUTH_URL ?? 'http://127.0.0.1:3001'
const ATTENDANCE = process.env.VITE_ATTENDANCE_URL ?? 'http://127.0.0.1:3002'

const authProxy = { target: AUTH, changeOrigin: true }
const attendanceProxy = { target: ATTENDANCE, changeOrigin: true }

export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
  server: {
    proxy: {
      '/api/auth': authProxy,
      '/api/employees': authProxy,
      '/api/positions': authProxy,
      '/api/docs': authProxy,
      '/api/attendance': attendanceProxy,
      '/api/notifications': attendanceProxy,
    },
  },
})
