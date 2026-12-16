import {
  LayoutDashboard,
  ListTodo,
  CalendarClock,
  CheckCircle2,
  Settings,
} from 'lucide-react';

export const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/tasks', label: 'My Tasks', icon: ListTodo },
  { to: '/upcoming', label: 'Upcoming', icon: CalendarClock },
  { to: '/completed', label: 'Completed', icon: CheckCircle2 },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export const ROUTE_TITLES = {
  '/dashboard': 'Dashboard',
  '/tasks': 'My Tasks',
  '/upcoming': 'Upcoming',
  '/completed': 'Completed',
  '/settings': 'Settings',
};
