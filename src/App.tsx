import { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Login } from './components/Login';
import { Dashboard } from './components/Dashboard';
import { EmployeeDashboard } from './components/EmployeeDashboard';
import { Attendance } from './components/Attendance';
import { Salary } from './components/Salary';
import { LeaveRequests } from './components/LeaveRequests';
import { Reports } from './components/Reports';
import { EmployeeManagement } from './components/EmployeeManagement';
import { LeaveBalanceManagement } from './components/LeaveBalanceManagement';
import { HolidayManagement } from './components/HolidayManagement';
import { Settings } from './components/Settings';

import { Toaster } from './components/ui/sonner';
import { updatePreferences, getEmployees, getCompanySettings } from './services/api';

export default function App() {
  const [currentUser, setCurrentUser] = useState<{ name: string; role: 'admin' | 'employee' | 'superadmin' | 'hr'; position?: string; token?: string } | null>(null);
  const userRole = currentUser?.role || null;
  const [activeSection, setActiveSection] = useState('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState<string>(() => localStorage.getItem('selectedCompany') || 'all');
  const [availableCompanies, setAvailableCompanies] = useState<string[]>(['Whiteswan TV News']);
  const [currency, setCurrency] = useState(() => {
    try {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        const parsed = JSON.parse(storedUser);
        if (parsed.id) {
          const localCurr = localStorage.getItem(`currency_${parsed.id}`);
          if (localCurr) return localCurr;
        }
      }
    } catch { }
    return localStorage.getItem('currency') || 'INR';
  });
  const [darkMode, setDarkMode] = useState(() => {
    // Sync read on init to avoid flash: check if there's a stored user and their dark mode preference
    try {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        const { id } = JSON.parse(storedUser);
        if (id) return localStorage.getItem(`darkMode_${id}`) === 'true';
      }
    } catch { }
    return false;
  });

  // Apply dark class to document root whenever darkMode changes
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    // Save to DB + localStorage per-user
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const { id } = JSON.parse(storedUser);
      if (id) {
        localStorage.setItem(`darkMode_${id}`, String(darkMode));
        updatePreferences(id, { darkMode }).catch(() => { });
      }
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        if (parsedUser) {
          const rawRole = (parsedUser.role || '').toLowerCase();
          parsedUser.role = ['admin', 'superadmin', 'hr', 'employee'].includes(rawRole) ? rawRole : 'superadmin';
          setCurrentUser(parsedUser);

          const userDark = parsedUser.id ? localStorage.getItem(`darkMode_${parsedUser.id}`) === 'true' : false;
          setDarkMode(userDark);

          const userCurr = parsedUser.id ? localStorage.getItem(`currency_${parsedUser.id}`) : null;
          if (userCurr) setCurrency(userCurr);

          // Fetch fresh employee profile from DB to ensure position is live and synced
          const targetId = parsedUser.id || parsedUser._id;
          getEmployees().then((emps: any[]) => {
            if (Array.isArray(emps)) {
              const fresh = emps.find((e: any) =>
                (targetId && (String(e._id) === String(targetId) || String(e.id) === String(targetId))) ||
                (parsedUser.email && e.email && e.email.toLowerCase() === parsedUser.email.toLowerCase())
              );
              if (fresh) {
                setCurrentUser((prev: any) => {
                  const updated = {
                    ...(prev || {}),
                    ...fresh,
                    id: fresh._id || fresh.id || prev?.id,
                    position: fresh.position || prev?.position || 'Editor',
                    role: ['admin', 'superadmin', 'hr', 'employee'].includes((fresh.role || '').toLowerCase()) ? fresh.role.toLowerCase() : prev?.role
                  };
                  localStorage.setItem('user', JSON.stringify(updated));
                  return updated;
                });
              }
            }
          }).catch(() => {});
        }
      }
    } catch {
      localStorage.removeItem('user');
      localStorage.removeItem('token');
    }
  }, []);

  // Sync currency changes to Backend and LocalStorage
  useEffect(() => {
    localStorage.setItem('currency', currency);
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const { id } = JSON.parse(storedUser);
        if (id) {
          localStorage.setItem(`currency_${id}`, currency);
          updatePreferences(id, { currency }).catch(() => { });
        }
      } catch {}
    }
  }, [currency]);

  const handleCompanyChange = (company: string) => {
    setSelectedCompany(company);
    localStorage.setItem('selectedCompany', company);
  };

  useEffect(() => {
    if (!currentUser || !['admin', 'superadmin', 'hr'].includes(currentUser.role)) return;
    Promise.all([
      getCompanySettings().catch(() => null),
      getEmployees().catch(() => []),
    ]).then(([data, emps]: [any, any[]]) => {
      const fromSettings = data && Array.isArray(data.companies) && data.companies.length > 0
        ? data.companies.map((c: any) => String(c.companyName || '').trim()).filter(Boolean)
        : (data?.companyName ? [String(data.companyName).trim()] : []);
      const fromEmps = Array.isArray(emps)
        ? emps.map((e: any) => String(e.companyName || '').trim()).filter(Boolean)
        : [];
      const companyMap = new Map<string, string>();
      const addUnique = (name: string) => {
        const clean = String(name || '').trim();
        if (!clean) return;
        const key = clean.toLowerCase();
        if (!companyMap.has(key)) {
          companyMap.set(key, clean);
        }
      };
      fromSettings.forEach(addUnique);
      fromEmps.forEach(addUnique);
      if (companyMap.size === 0) addUnique('Whiteswan TV News');
      let comps = Array.from(companyMap.values());

      if (currentUser.role === 'hr' || currentUser.role === 'admin') {
        const assigned = Array.isArray((currentUser as any).assignedCompanies) && (currentUser as any).assignedCompanies.length > 0
          ? (currentUser as any).assignedCompanies
          : [String((currentUser as any).companyName || 'Whiteswan TV News')];
        comps = comps.filter((c) => assigned.some((a: string) => a.toLowerCase() === c.toLowerCase()));
        if (comps.length === 0) comps = assigned;
        if (comps.length === 1) {
          handleCompanyChange(comps[0]);
        }
      }
      setAvailableCompanies(comps);
    }).catch(() => {});
  }, [currentUser?.role, activeSection]);

  const handleLogin = (user: any) => {
    const rawRole = (user?.role || 'superadmin').toLowerCase();
    const role = ['admin', 'superadmin', 'hr', 'employee'].includes(rawRole) ? rawRole : 'superadmin';

    const userToStore = {
      id: user._id || user.id || 'admin-101',
      name: user.name || 'Super Admin',
      role: role,
      position: user.position || (role === 'employee' ? 'Editor' : 'Administrator'),
      token: user.token || 'token-101'
    };
    localStorage.setItem('user', JSON.stringify(userToStore));
    localStorage.setItem('token', userToStore.token);
    setCurrentUser(userToStore);

    const userId = userToStore.id;
    const dbDark = typeof user.darkMode === 'boolean' ? user.darkMode : null;
    const localDark = userId ? localStorage.getItem(`darkMode_${userId}`) === 'true' : false;
    setDarkMode(dbDark !== null ? dbDark : localDark);

    const dbCurr = user.currency || null;
    const localUserCurr = userId ? localStorage.getItem(`currency_${userId}`) : null;
    const globalCurr = localStorage.getItem('currency');
    setCurrency(dbCurr || localUserCurr || globalCurr || 'USD');
  };

  if (!userRole) {
    return (
      <>
        <Login onLogin={handleLogin} />
        <Toaster />
      </>
    );
  }

  const renderContent = () => {
    switch (activeSection) {
      case 'dashboard':
        return ['admin', 'superadmin', 'hr'].includes(userRole) ? <Dashboard currency={currency} /> : <EmployeeDashboard currency={currency} onNavigate={setActiveSection} />;
      case 'attendance':
        return <Attendance userRole={userRole} />;
      case 'salary':
        return <Salary currency={currency} />;
      case 'leave':
        return <LeaveRequests userRole={userRole} />;
      case 'reports':
        return <Reports currency={currency} />;
      case 'employees':
        return <EmployeeManagement currency={currency} />;
      case 'leave-balance':
        return <LeaveBalanceManagement />;
      case 'holidays':
        return <HolidayManagement />;
      case 'settings':
        return <Settings userRole={userRole!} onLogout={() => setCurrentUser(null)} currency={currency} onCurrencyChange={setCurrency} darkMode={darkMode} onDarkModeChange={setDarkMode} />;
      default:
        return ['admin', 'superadmin', 'hr'].includes(userRole!) ? <Dashboard currency={currency} /> : <EmployeeDashboard currency={currency} onNavigate={setActiveSection} />;
    }
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <Sidebar
        activeSection={activeSection}
        onSectionChange={setActiveSection}
        userRole={userRole!}
        userName={currentUser?.name || 'User'}
        userPosition={currentUser?.position || ''}
        darkMode={darkMode}
        onDarkModeChange={setDarkMode}
        isMobileOpen={isMobileMenuOpen}
        onMobileToggle={setIsMobileMenuOpen}
        selectedCompany={selectedCompany}
        onCompanyChange={handleCompanyChange}
        companies={availableCompanies}
        onLogout={() => {
          localStorage.removeItem('user');
          localStorage.removeItem('token');
          setCurrentUser(null);
          setDarkMode(false); // Reset dark mode on logout
        }}
      />
      <main className="flex-1 overflow-auto bg-background app-content-wrapper px-3 sm:px-5 lg:px-6 py-3 sm:py-5">
        <div key={`${activeSection}-${selectedCompany}`} className="w-full h-full">
          {renderContent()}
        </div>
      </main>
      <Toaster />
    </div>
  );
}