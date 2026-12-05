import { LayoutDashboard, FileText, Target, BarChart3, History, Settings, type LucideIcon } from 'lucide-react'

export interface NavItem { to: string; label: string; icon: LucideIcon; end?: boolean }
export const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/resumes', label: 'My Resumes', icon: FileText },
  { to: '/analyze', label: 'Job Analysis', icon: Target },
  { to: '/reports', label: 'ATS Reports', icon: BarChart3 },
  { to: '/history', label: 'Analysis History', icon: History },
  { to: '/settings', label: 'Settings', icon: Settings },
]