import { createBrowserRouter } from 'react-router-dom';
import { AppShell } from './app/AppShell';
import { RequireAuth } from './routes/RequireAuth';
import LoginPage from './pages/LoginPage';
import ForbiddenPage from './pages/ForbiddenPage';
import NotFoundPage from './pages/NotFoundPage';
import TodayPage from './pages/dashboard/TodayPage';
import HistoryPage from './pages/attendance/HistoryPage';
import MonitoringPage from './pages/monitoring/MonitoringPage';
import AttendanceDetailPage from './pages/monitoring/AttendanceDetailPage';
import EmployeeListPage from './pages/employees/EmployeeListPage';
import EmployeeCreatePage from './pages/employees/EmployeeCreatePage';
import EmployeeDetailPage from './pages/employees/EmployeeDetailPage';
import EmployeeEditPage from './pages/employees/EmployeeEditPage';
import TrackerPage from './pages/tracker/TrackerPage';

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    path: '/',
    element: <AppShell />, // the only layout
    children: [
      { index: true, element: <RequireAuth roles={['EMPLOYEE']}><TodayPage /></RequireAuth> },
      { path: 'history', element: <RequireAuth roles={['EMPLOYEE']}><HistoryPage /></RequireAuth> },
      { path: 'tracker', element: <RequireAuth roles={['EMPLOYEE']}><TrackerPage /></RequireAuth> },
      { path: 'monitoring', element: <RequireAuth roles={['HRD_ADMIN']}><MonitoringPage /></RequireAuth> },
      { path: 'monitoring/:id', element: <RequireAuth roles={['HRD_ADMIN']}><AttendanceDetailPage /></RequireAuth> },
      { path: 'employees', element: <RequireAuth roles={['HRD_ADMIN']}><EmployeeListPage /></RequireAuth> },
      { path: 'employees/new', element: <RequireAuth roles={['HRD_ADMIN']}><EmployeeCreatePage /></RequireAuth> },
      { path: 'employees/:id', element: <RequireAuth roles={['HRD_ADMIN']}><EmployeeDetailPage /></RequireAuth> },
      { path: 'employees/:id/edit', element: <RequireAuth roles={['HRD_ADMIN']}><EmployeeEditPage /></RequireAuth> },
      { path: 'forbidden', element: <RequireAuth><ForbiddenPage /></RequireAuth> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
