import {
  Clock,
  DollarSign,
  Calendar,
  CalendarCheck,
  CalendarDays,
  BarChart3,
  Users,
  Settings,
  Home,
  LogOut,
  Moon,
  Sun,
  Menu,
  X,
  Building2
} from 'lucide-react';
import { Button } from './ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import logoImage from '../assets/60ace96c513e5568730553.png';

interface SidebarProps {
  activeSection: string;
  onSectionChange: (section: string) => void;
  userRole: 'admin' | 'employee' | 'superadmin' | 'hr';
  userName: string;
  userPosition: string;
  onLogout: () => void;
  darkMode?: boolean;
  onDarkModeChange?: (val: boolean) => void;
  isMobileOpen?: boolean;
  onMobileToggle?: (open: boolean) => void;
  selectedCompany?: string;
  onCompanyChange?: (company: string) => void;
  companies?: string[];
}

export function Sidebar({
  activeSection,
  onSectionChange,
  userRole,
  userName,
  userPosition,
  onLogout,
  darkMode = false,
  onDarkModeChange,
  isMobileOpen = false,
  onMobileToggle,
  selectedCompany = 'all',
  onCompanyChange,
  companies = [],
}: SidebarProps) {
  const allMenuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home, roles: ['admin', 'employee', 'superadmin', 'hr'] },
    { id: 'attendance', label: 'Attendance', icon: Clock, roles: ['admin', 'employee', 'superadmin', 'hr'] },
    { id: 'salary', label: 'Salary', icon: DollarSign, roles: ['admin', 'superadmin', 'hr'] },
    { id: 'leave', label: 'Leave Requests', icon: Calendar, roles: ['admin', 'employee', 'superadmin', 'hr'] },
    { id: 'reports', label: 'Reports', icon: BarChart3, roles: ['admin', 'superadmin', 'hr'] },
    { id: 'employees', label: 'Employees', icon: Users, roles: ['admin', 'superadmin', 'hr'] },
    { id: 'leave-balance', label: 'Leave Balance', icon: CalendarCheck, roles: ['admin', 'superadmin', 'hr'] },
    { id: 'holidays', label: 'Holidays', icon: CalendarDays, roles: ['admin', 'superadmin', 'hr'] },
    { id: 'settings', label: 'Settings', icon: Settings, roles: ['admin', 'employee', 'superadmin', 'hr'] },
  ];

  const menuItems = allMenuItems.filter(item => item.roles.includes(userRole));

  const handleNavClick = (sectionId: string) => {
    onSectionChange(sectionId);
    if (onMobileToggle) {
      onMobileToggle(false);
    }
  };

  const renderNavButtons = () =>
    menuItems.map((item) => {
      const Icon = item.icon;
      const isActive = activeSection === item.id;

      return (
        <Button
          key={item.id}
          variant={isActive ? "secondary" : "ghost"}
          className={`w-full justify-start gap-3 transition-colors cursor-pointer ${
            isActive
              ? 'bg-secondary text-secondary-foreground font-medium'
              : 'text-muted-foreground hover:text-foreground hover:bg-transparent'
          }`}
          onClick={() => handleNavClick(item.id)}
        >
          <Icon className="h-4 w-4 shrink-0" />
          {item.label}
        </Button>
      );
    });

  const renderCompanySwitcher = () => {
    if (!['admin', 'superadmin', 'hr'].includes(userRole) || !onCompanyChange || companies.length === 0) {
      return null;
    }
    return (
      <div className="px-4 py-3 border-b border-border bg-muted/20">
        <label className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
          <Building2 className="h-3 w-3 text-primary" />
          Selected Company
        </label>
        <Select value={selectedCompany} onValueChange={onCompanyChange}>
          <SelectTrigger className="w-full h-9 rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground shadow-xs">
            <SelectValue placeholder="Select Company" />
          </SelectTrigger>
          <SelectContent className="rounded-lg border border-border bg-card shadow-lg">
            {(userRole === 'superadmin' || companies.length > 1) && (
              <SelectItem value="all" className="text-xs font-medium cursor-pointer">
                All Companies
              </SelectItem>
            )}
            {companies.map((c) => (
              <SelectItem key={c} value={c} className="text-xs font-medium cursor-pointer">
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    );
  };

  const renderUserSection = () => (
    <div className="flex items-center gap-3">
      <div
        className="w-8 h-8 bg-primary rounded-full flex items-center justify-center shrink-0 shadow-xs"
        style={{ width: '32px', height: '32px', minWidth: '32px', minHeight: '32px', borderRadius: '9999px', aspectRatio: '1/1' }}
      >
        <span className="text-primary-foreground text-xs font-bold leading-none">
          {userName ? userName.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2) : '??'}
        </span>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground truncate">{userName}</p>
        <p className="text-xs text-muted-foreground capitalize truncate">{userPosition || (userRole === 'superadmin' ? 'Super Admin' : userRole)}</p>
      </div>
      <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0 hover:bg-transparent hover:text-foreground" onClick={() => onDarkModeChange?.(!darkMode)} title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}>
        {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </Button>
      <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0 text-muted-foreground hover:bg-transparent hover:text-destructive" onClick={onLogout} title="Logout">
        <LogOut className="h-4 w-4" />
      </Button>
    </div>
  );

  return (
    <>
      {/* ========================================================= */}
      {/* MOBILE ONLY: Top Header Bar                               */}
      {/* ========================================================= */}
      <header className="app-mobile-header fixed top-0 left-0 right-0 h-14 bg-card border-b border-border z-40 items-center justify-between px-3 sm:px-4 shadow-xs">
        <div className="flex items-center gap-2.5 min-w-0">
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 text-foreground shrink-0 cursor-pointer hover:bg-transparent hover:text-primary"
            onClick={() => onMobileToggle?.(!isMobileOpen)}
            aria-label="Toggle menu"
          >
            {isMobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>

          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-8 w-auto min-w-[48px] px-1.5 flex items-center justify-center rounded bg-black dark:bg-white/10 shrink-0">
              <img
                src={logoImage}
                alt="Logo"
                className="h-5 w-auto object-contain block"
              />
            </div>
            <span className="font-bold text-sm text-foreground truncate">Attendance System</span>
          </div>
        </div>

        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-transparent cursor-pointer"
            onClick={() => onDarkModeChange?.(!darkMode)}
            title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-transparent cursor-pointer"
            onClick={onLogout}
            title="Logout"
          >
            <LogOut className="h-4 w-4" />
          </Button>

          <div
            className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold text-xs shrink-0 shadow-xs ml-0.5"
            style={{ width: '32px', height: '32px', minWidth: '32px', minHeight: '32px', borderRadius: '9999px', aspectRatio: '1/1' }}
            title={userName || 'User Profile'}
          >
            <span className="leading-none">
              {userName ? userName.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2) : '??'}
            </span>
          </div>
        </div>
      </header>

      {/* ========================================================= */}
      {/* MOBILE ONLY: Off-Canvas Drawer Backdrop & Full-Height Panel */}
      {/* ========================================================= */}
      {isMobileOpen && (
        <div
          className="app-mobile-backdrop fixed inset-0 bg-black/50 backdrop-blur-xs z-40 transition-opacity duration-300"
          onClick={() => onMobileToggle?.(false)}
        />
      )}

      <div
        className={`app-mobile-drawer fixed top-0 left-0 bottom-0 w-72 max-w-[85vw] bg-card border-r border-border z-50 flex flex-col transition-transform duration-300 shadow-2xl h-screen ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Drawer Header with Logo & Close Button */}
        <div className="p-4 border-b border-border flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-10 w-auto min-w-[56px] px-2 flex items-center justify-center rounded-lg bg-black dark:bg-white/10 shrink-0">
              <img
                src={logoImage}
                alt="Logo"
                className="h-6 w-auto object-contain block"
              />
            </div>
            <div className="flex flex-col justify-center min-w-0">
              <h2 className="font-bold text-sm text-foreground leading-tight truncate">Attendance System</h2>
              <p className="text-[11px] text-muted-foreground font-medium truncate mt-0.5">{['admin', 'hr', 'superadmin'].includes(userRole) ? 'HR System' : 'Employee Portal'}</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-foreground cursor-pointer rounded-full shrink-0"
            onClick={() => onMobileToggle?.(false)}
            aria-label="Close navigation"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Navigation Items */}
        {renderCompanySwitcher()}
        <nav className="flex-1 p-3 space-y-1.5 overflow-y-auto">
          {renderNavButtons()}
        </nav>
      </div>

      {/* ========================================================= */}
      {/* DESKTOP ONLY: Original Fixed Sidebar                      */}
      {/* ========================================================= */}
      <aside className="app-desktop-sidebar w-64 bg-card border-r border-border h-screen flex-col shrink-0">
        <div className="p-4 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="h-10 w-auto min-w-[56px] px-2 flex items-center justify-center rounded-lg bg-black dark:bg-white/10 shrink-0">
              <img
                src={logoImage}
                alt="Attendance System Logo"
                className="h-6 w-auto object-contain block"
              />
            </div>
            <div className="flex flex-col justify-center min-w-0">
              <h1 className="text-sm font-bold text-foreground leading-tight truncate">Attendance System</h1>
              <p className="text-[11px] text-muted-foreground font-medium truncate mt-0.5">{['admin', 'hr', 'superadmin'].includes(userRole) ? 'HR System' : 'Employee Portal'}</p>
            </div>
          </div>
        </div>

        {renderCompanySwitcher()}
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {renderNavButtons()}
        </nav>

        <div className="p-4 border-t border-border">
          {renderUserSection()}
        </div>
      </aside>
    </>
  );
}