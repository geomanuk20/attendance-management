import { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { getAppUpdateSettings, saveAppUpdateSettings, getCompanySettings, saveCompanySettings } from '../services/api';
import { getCurrentLocation } from '../services/geolocation';
import { Switch } from './ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Separator } from './ui/separator';
import { Badge } from './ui/badge';
import {
  Settings as SettingsIcon,
  User,
  Bell,
  Shield,
  Database,
  Globe,
  Moon,
  Sun,
  Save,
  Download,
  Upload,
  Trash2,
  Key,
  Mail,
  Smartphone,
  MapPin,
  ExternalLink
} from 'lucide-react';
import { toast } from 'sonner';

interface SettingsProps {
  userRole?: 'admin' | 'employee' | 'superadmin' | 'hr';
  onLogout?: () => void;
  currency?: string;
  onCurrencyChange?: (currency: string) => void;
  darkMode?: boolean;
  onDarkModeChange?: (val: boolean) => void;
}

const DEFAULT_COMPANY_HOLIDAYS = [
  { id: '1', name: 'Independence Day', date: '2026-08-15', day: 'Saturday', type: 'National Holiday', icon: '🇮🇳', enabled: true },
  { id: '2', name: 'Thiruvonam (Onam)', date: '2026-08-27', day: 'Thursday', type: 'Festival Holiday', icon: '🌾', enabled: true },
  { id: '3', name: 'Sree Krishna Jayanthi', date: '2026-09-04', day: 'Friday', type: 'Festival Holiday', icon: '🪈', enabled: true },
  { id: '4', name: 'Milad-un-Nabi (Id-e-Milad)', date: '2026-09-15', day: 'Tuesday', type: 'Festival Holiday', icon: '🌙', enabled: true },
  { id: '5', name: 'Gandhi Jayanti', date: '2026-10-02', day: 'Friday', type: 'National Holiday', icon: '🕊️', enabled: true },
  { id: '6', name: 'Mahanavami / Dussehra', date: '2026-10-20', day: 'Tuesday', type: 'Festival Holiday', icon: '✨', enabled: true },
  { id: '7', name: 'Deepavali (Diwali)', date: '2026-11-08', day: 'Sunday', type: 'Festival Holiday', icon: '🪔', enabled: true },
  { id: '8', name: 'Christmas', date: '2026-12-25', day: 'Friday', type: 'Festival Holiday', icon: '🎄', enabled: true },
  { id: '9', name: 'New Year’s Day', date: '2027-01-01', day: 'Friday', type: 'Public Holiday', icon: '🎆', enabled: true },
  { id: '10', name: 'Republic Day', date: '2027-01-26', day: 'Tuesday', type: 'National Holiday', icon: '🇮🇳', enabled: true },
  { id: '11', name: 'Maha Shivratri', date: '2027-03-06', day: 'Saturday', type: 'Festival Holiday', icon: '🔱', enabled: true },
  { id: '12', name: 'Eid al-Fitr (Ramzan)', date: '2027-03-10', day: 'Wednesday', type: 'Festival Holiday', icon: '🌙', enabled: true },
  { id: '13', name: 'Vishu / Good Friday', date: '2027-04-14', day: 'Wednesday', type: 'Festival Holiday', icon: '🌿', enabled: true },
  { id: '14', name: 'May Day (Labor Day)', date: '2027-05-01', day: 'Saturday', type: 'Public Holiday', icon: '🔨', enabled: true },
];

export function Settings({ userRole = 'admin', onLogout, currency = 'INR', onCurrencyChange, darkMode = false, onDarkModeChange }: SettingsProps) {
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(false);
  const [autoLogout, setAutoLogout] = useState(true);
  const [twoFactorAuth, setTwoFactorAuth] = useState(false);
  const [timeFormat, setTimeFormat] = useState(() => localStorage.getItem('timeFormat') || '12h');
  const [language, setLanguage] = useState(() => localStorage.getItem('language') || 'en');
  const [dateFormat, setDateFormat] = useState(() => localStorage.getItem('dateFormat') || 'mm/dd/yyyy');
  const [quickFaceScanLogin, setQuickFaceScanLogin] = useState<boolean>(() => {
    const stored = localStorage.getItem('quickFaceScanLoginEnabled');
    return stored !== null ? stored === 'true' : false;
  });

  const [appVersion, setAppVersion] = useState('1.0.2');
  const [updateStatus, setUpdateStatus] = useState<'ON' | 'OFF'>('OFF');
  const [updateMsg, setUpdateMsg] = useState('A new version is available. Please update for the best experience.');
  const [updateUrl, setUpdateUrl] = useState('');
  const [cancelButton, setCancelButton] = useState<'ON' | 'OFF'>('ON');
  const [appSettingsSaving, setAppSettingsSaving] = useState(false);

  // Company Settings state
  const [companyName, setCompanyName] = useState('Whiteswan TV News');
  const [companyEmail, setCompanyEmail] = useState('');
  const [companyPhone, setCompanyPhone] = useState('');
  const [website, setWebsite] = useState('');
  const [address, setAddress] = useState('1/3, Malamel Center, Club Junction, Edappally.P.O, Ernakulam, Kerala- 682024');
  const [officeLatitude, setOfficeLatitude] = useState('10.0279421');
  const [officeLongitude, setOfficeLongitude] = useState('76.3166192');
  const [allowedRadiusMeters, setAllowedRadiusMeters] = useState('100');
  const [workStartTime, setWorkStartTime] = useState('09:00');
  const [workEndTime, setWorkEndTime] = useState('17:00');
  const [annualVacationDays, setAnnualVacationDays] = useState('25');
  const [sickLeaveDays, setSickLeaveDays] = useState('10');
  const [personalDays, setPersonalDays] = useState('5');
  const [timezone, setTimezone] = useState('Asia/Kolkata');
  const [companyHolidays, setCompanyHolidays] = useState<any[]>(DEFAULT_COMPANY_HOLIDAYS);
  const [newHolidayName, setNewHolidayName] = useState('');
  const [newHolidayDate, setNewHolidayDate] = useState('');
  const [companiesList, setCompaniesList] = useState<any[]>([]);
  const [activeCompanyIndex, setActiveCompanyIndex] = useState(0);
  const [companySaving, setCompanySaving] = useState(false);
  const [activeSettingsTab, setActiveSettingsTab] = useState('general');

  const buildUpdatedCompanies = () => {
    const currentEntry = {
      id: companiesList[activeCompanyIndex]?.id || String(activeCompanyIndex + 1),
      companyName: companyName.trim() || 'Whiteswan TV News',
      companyEmail,
      companyPhone,
      website,
      address,
      officeLatitude: Number(officeLatitude) || 10.0279421,
      officeLongitude: Number(officeLongitude) || 76.3166192,
      allowedRadiusMeters: Number(allowedRadiusMeters) || 100,
      workStartTime: workStartTime || '09:00',
      workEndTime: workEndTime || '17:00',
    };
    const next = companiesList.length > 0 ? [...companiesList] : [currentEntry];
    next[activeCompanyIndex] = currentEntry;
    return next;
  };

  const loadCompanyIntoForm = (comp: any) => {
    setCompanyName(comp?.companyName || '');
    setCompanyEmail(comp?.companyEmail || '');
    setCompanyPhone(comp?.companyPhone || '');
    setWebsite(comp?.website || '');
    setAddress(comp?.address || '');
    setOfficeLatitude(comp?.officeLatitude !== undefined ? String(comp.officeLatitude) : '10.0279421');
    setOfficeLongitude(comp?.officeLongitude !== undefined ? String(comp.officeLongitude) : '76.3166192');
    setAllowedRadiusMeters(comp?.allowedRadiusMeters !== undefined ? String(comp.allowedRadiusMeters) : '100');
    setWorkStartTime(comp?.workStartTime || '09:00');
    setWorkEndTime(comp?.workEndTime || '17:00');
  };

  const handleGlobalSave = async () => {
    if (activeSettingsTab === 'company' || activeSettingsTab === 'general') {
      try {
        setCompanySaving(true);
        const updatedCompanies = buildUpdatedCompanies();
        setCompaniesList(updatedCompanies);
        const primary = updatedCompanies[0];
        await saveCompanySettings({
          companyName: primary.companyName,
          companyEmail: primary.companyEmail,
          companyPhone: primary.companyPhone,
          website: primary.website,
          address: primary.address,
          officeLatitude: primary.officeLatitude,
          officeLongitude: primary.officeLongitude,
          allowedRadiusMeters: primary.allowedRadiusMeters,
          workStartTime: primary.workStartTime,
          workEndTime: primary.workEndTime,
          annualVacationDays: Number(annualVacationDays),
          sickLeaveDays: Number(sickLeaveDays),
          personalDays: Number(personalDays),
          timezone,
          holidays: companyHolidays,
          companies: updatedCompanies,
        });
        toast.success('Settings saved successfully');
      } catch (err: any) {
        toast.error(err.message || 'Failed to save company settings');
      } finally {
        setCompanySaving(false);
      }
    } else if (activeSettingsTab === 'appUpdate') {
      await handleSaveAppSettings();
    } else {
      toast.success('Settings saved successfully');
    }
  };

  const [updateChecking, setUpdateChecking] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const data = await getAppUpdateSettings();
        setAppVersion(data.appVersion || '1.0.0');
        setUpdateStatus(data.updateStatus || 'OFF');
        setUpdateMsg(data.updateMsg || '');
        setUpdateUrl(data.updateUrl || '');
        setCancelButton(data.cancelButton || 'ON');
      } catch (error) {
        console.error('Failed to load app update settings:', error);
      }
    };
    fetchSettings();

    // Load company settings
    const fetchCompanySettings = async () => {
      try {
        const data = await getCompanySettings();
        if (data) {
          setCompanyName(data.companyName || 'Whiteswan TV News');
          setCompanyEmail(data.companyEmail || '');
          setCompanyPhone(data.companyPhone || '');
          setWebsite(data.website || '');
          setAddress(data.address || '1/3, Malamel Center, Club Junction, Edappally.P.O, Ernakulam, Kerala- 682024');
          setOfficeLatitude(data.officeLatitude !== undefined ? String(data.officeLatitude) : '10.0279421');
          setOfficeLongitude(data.officeLongitude !== undefined ? String(data.officeLongitude) : '76.3166192');
          setAllowedRadiusMeters(data.allowedRadiusMeters !== undefined ? String(data.allowedRadiusMeters) : '100');
          setWorkStartTime(data.workStartTime || '09:00');
          setWorkEndTime(data.workEndTime || '17:00');
          setAnnualVacationDays(String(data.annualVacationDays ?? 25));
          setSickLeaveDays(String(data.sickLeaveDays ?? 10));
          setPersonalDays(String(data.personalDays ?? 5));
          if (data.timezone) {
            setTimezone(data.timezone);
          }
          if (Array.isArray(data.holidays) && data.holidays.length > 0) {
            setCompanyHolidays(data.holidays);
          }
          if (Array.isArray(data.companies) && data.companies.length > 0) {
            setCompaniesList(data.companies);
            setActiveCompanyIndex(0);
            loadCompanyIntoForm(data.companies[0]);
          } else {
            const initialComp = {
              id: 'primary',
              companyName: data.companyName || 'Whiteswan TV News',
              companyEmail: data.companyEmail || '',
              companyPhone: data.companyPhone || '',
              website: data.website || '',
              address: data.address || '1/3, Malamel Center, Club Junction, Edappally.P.O, Ernakulam, Kerala- 682024',
              officeLatitude: data.officeLatitude !== undefined ? Number(data.officeLatitude) : 10.0279421,
              officeLongitude: data.officeLongitude !== undefined ? Number(data.officeLongitude) : 76.3166192,
              allowedRadiusMeters: data.allowedRadiusMeters !== undefined ? Number(data.allowedRadiusMeters) : 100,
              workStartTime: data.workStartTime || '09:00',
              workEndTime: data.workEndTime || '17:00',
            };
            setCompaniesList([initialComp]);
            setActiveCompanyIndex(0);
          }
          if (data.quickFaceScanLoginEnabled !== undefined) {
            setQuickFaceScanLogin(Boolean(data.quickFaceScanLoginEnabled));
            localStorage.setItem('quickFaceScanLoginEnabled', data.quickFaceScanLoginEnabled ? 'true' : 'false');
          }
        }
      } catch (error) {
        console.error('Failed to load company settings:', error);
      }
    };
    fetchCompanySettings();
  }, [userRole]);

  const handleSaveAppSettings = async () => {
    try {
      setAppSettingsSaving(true);
      await saveAppUpdateSettings({
        appVersion,
        updateStatus,
        updateMsg,
        updateUrl,
        cancelButton
      });
      toast.success("App Update settings saved successfully");
    } catch (error: any) {
      toast.error(error.message || "Failed to save App Update settings");
    } finally {
      setAppSettingsSaving(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2>Settings</h2>
          <p className="text-muted-foreground">Manage your system preferences and configurations</p>
        </div>
        <div className="flex gap-2">
          {userRole === 'superadmin' && (
            <Button variant="outline" className="gap-2">
              <Download className="h-4 w-4" />
              Export Settings
            </Button>
          )}
          <Button
            className="gap-2"
            onClick={handleGlobalSave}
            disabled={companySaving || appSettingsSaving}
          >
            <Save className="h-4 w-4" />
            {companySaving || appSettingsSaving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </div>

      <Tabs defaultValue="general" className="w-full" onValueChange={setActiveSettingsTab}>
        <div className="w-full overflow-x-auto no-scrollbar py-1 mb-3" style={{ WebkitOverflowScrolling: 'touch' }}>
          <TabsList className="inline-flex w-max min-w-full flex-nowrap justify-start items-center p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl gap-1.5 border border-slate-200/60 dark:border-slate-700/60">
            <TabsTrigger value="general" className="whitespace-nowrap px-4 py-2 text-xs sm:text-sm font-semibold shrink-0 cursor-pointer">General</TabsTrigger>
            <TabsTrigger value="notifications" className="whitespace-nowrap px-4 py-2 text-xs sm:text-sm font-semibold shrink-0 cursor-pointer">Notifications</TabsTrigger>
            <TabsTrigger value="security" className="whitespace-nowrap px-4 py-2 text-xs sm:text-sm font-semibold shrink-0 cursor-pointer">Security</TabsTrigger>
            <TabsTrigger value="appUpdate" className="whitespace-nowrap px-4 py-2 text-xs sm:text-sm font-semibold shrink-0 cursor-pointer">📲 App Update</TabsTrigger>
            {userRole === 'superadmin' && (
              <>
                <TabsTrigger value="company" className="whitespace-nowrap px-4 py-2 text-xs sm:text-sm font-semibold shrink-0 cursor-pointer">Company</TabsTrigger>
                <TabsTrigger value="integrations" className="whitespace-nowrap px-4 py-2 text-xs sm:text-sm font-semibold shrink-0 cursor-pointer">Integrations</TabsTrigger>
                <TabsTrigger value="backup" className="whitespace-nowrap px-4 py-2 text-xs sm:text-sm font-semibold shrink-0 cursor-pointer">Backup</TabsTrigger>
              </>
            )}
          </TabsList>
        </div>

        {/* General Settings */}
        <TabsContent value="general" className="space-y-6">
          <Card className="p-6">
            <h3 className="mb-4 flex items-center gap-2">
              <SettingsIcon className="h-5 w-5" />
              System Preferences
            </h3>
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="timezone">Timezone</Label>
                  <Select value={timezone} onValueChange={async (val) => {
                    setTimezone(val);
                    try {
                      await saveCompanySettings({ timezone: val });
                      toast.success(`Timezone updated to ${val}`);
                    } catch (e) {}
                  }}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select timezone" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Asia/Kolkata">India Standard Time - IST (UTC+5:30)</SelectItem>
                      <SelectItem value="Asia/Dubai">Gulf Standard Time - GST (UTC+4)</SelectItem>
                      <SelectItem value="Asia/Singapore">Singapore / Malaysia - SGT (UTC+8)</SelectItem>
                      <SelectItem value="Europe/London">London / GMT (UTC+0/+1)</SelectItem>
                      <SelectItem value="America/New_York">Eastern Time (UTC-5)</SelectItem>
                      <SelectItem value="America/Chicago">Central Time (UTC-6)</SelectItem>
                      <SelectItem value="America/Denver">Mountain Time (UTC-7)</SelectItem>
                      <SelectItem value="America/Los_Angeles">Pacific Time (UTC-8)</SelectItem>
                      <SelectItem value="UTC">UTC (UTC+0)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="language">Language</Label>
                  <Select value={language} onValueChange={(val) => {
                    setLanguage(val);
                    localStorage.setItem('language', val);
                    toast.success('Language preference saved');
                  }}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select language" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="en">English</SelectItem>
                      <SelectItem value="es">Spanish</SelectItem>
                      <SelectItem value="fr">French</SelectItem>
                      <SelectItem value="de">German</SelectItem>
                      <SelectItem value="it">Italian</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="dateFormat">Date Format</Label>
                  <Select value={dateFormat} onValueChange={(val) => {
                    setDateFormat(val);
                    localStorage.setItem('dateFormat', val);
                    toast.success('Date format preference saved');
                  }}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select date format" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="mm/dd/yyyy">MM/DD/YYYY</SelectItem>
                      <SelectItem value="dd/mm/yyyy">DD/MM/YYYY</SelectItem>
                      <SelectItem value="yyyy-mm-dd">YYYY-MM-DD</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="timeFormat">Time Format</Label>
                  <Select value={timeFormat} onValueChange={(val) => {
                    setTimeFormat(val);
                    localStorage.setItem('timeFormat', val);
                    toast.success(`Time format set to ${val === '24h' ? '24-Hour (18:35)' : '12-Hour AM/PM (06:35 PM)'}`);
                  }}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select time format" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="12h">12-Hour AM/PM (e.g. 06:35 PM)</SelectItem>
                      <SelectItem value="24h">24-Hour (e.g. 18:35)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {['admin', 'superadmin', 'hr'].includes(userRole) && (
                  <div className="space-y-2 col-span-2 sm:col-span-1">
                    <Label htmlFor="currency">Currency</Label>
                    <Select value={currency} onValueChange={(val) => {
                      localStorage.setItem('currency', val);
                      if (onCurrencyChange) onCurrencyChange(val);
                      toast.success(`Currency set to ${val}`);
                    }}>
                      <SelectTrigger id="currency">
                        <SelectValue placeholder="Select currency" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="USD">USD ($ - US Dollar)</SelectItem>
                        <SelectItem value="INR">INR (₹ - Indian Rupee)</SelectItem>
                        <SelectItem value="EUR">EUR (€ - Euro)</SelectItem>
                        <SelectItem value="GBP">GBP (£ - British Pound)</SelectItem>
                        <SelectItem value="AED">AED (د.إ - UAE Dirham)</SelectItem>
                        <SelectItem value="SAR">SAR (﷼ - Saudi Riyal)</SelectItem>
                        <SelectItem value="EGP">EGP (ج.م - Egyptian Pound)</SelectItem>
                        <SelectItem value="CAD">CAD (C$ - Canadian Dollar)</SelectItem>
                        <SelectItem value="AUD">AUD (A$ - Australian Dollar)</SelectItem>
                        <SelectItem value="SGD">SGD (S$ - Singapore Dollar)</SelectItem>
                        <SelectItem value="JPY">JPY (¥ - Japanese Yen)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="darkMode">Dark Mode</Label>
                  <p className="text-sm text-muted-foreground">Use dark theme across the application</p>
                </div>
                <Switch
                  id="darkMode"
                  checked={darkMode}
                  onCheckedChange={(val) => onDarkModeChange?.(val)}
                />
              </div>

              {['admin', 'superadmin', 'hr'].includes(userRole) && (
                <>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="quickFaceScanGeneral" className="font-semibold text-sm flex items-center gap-2">
                        <span>⚡ Quick Face Scan Login</span>
                        <Badge variant="outline" className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800">
                          Login Screen
                        </Badge>
                      </Label>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Show or hide the one-tap face recognition login button on the sign-in screen
                      </p>
                    </div>
                    <Switch
                      id="quickFaceScanGeneral"
                      checked={quickFaceScanLogin}
                      onCheckedChange={async (checked) => {
                        setQuickFaceScanLogin(checked);
                        localStorage.setItem('quickFaceScanLoginEnabled', checked ? 'true' : 'false');
                        try {
                          await saveCompanySettings({ quickFaceScanLoginEnabled: checked });
                        } catch (e) {
                          console.error('Failed to sync to DB:', e);
                        }
                        toast.success(`Quick Face Scan Login ${checked ? 'Enabled (ON)' : 'Disabled (OFF)'}`);
                      }}
                    />
                  </div>
                </>
              )}
            </div>
          </Card>
        </TabsContent>

        {/* Notification Settings */}
        <TabsContent value="notifications" className="space-y-6">
          <Card className="p-6">
            <h3 className="mb-4 flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Notification Preferences
            </h3>
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="emailNotifications">Email Notifications</Label>
                  <p className="text-sm text-muted-foreground">Receive notifications via email</p>
                </div>
                <Switch
                  id="emailNotifications"
                  checked={emailNotifications}
                  onCheckedChange={setEmailNotifications}
                />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="pushNotifications">Push Notifications</Label>
                  <p className="text-sm text-muted-foreground">Receive browser push notifications</p>
                </div>
                <Switch
                  id="pushNotifications"
                  checked={pushNotifications}
                  onCheckedChange={setPushNotifications}
                />
              </div>
              <Separator />
              <div className="space-y-4">
                <Label>Email Notification Types</Label>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Leave requests</span>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Payroll updates</span>
                    <Switch defaultChecked />
                  </div>
                  {userRole === 'superadmin' && (
                    <>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">System maintenance</span>
                        <Switch defaultChecked />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">New employee onboarding</span>
                        <Switch />
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </Card>
        </TabsContent>

        {/* Security Settings */}
        <TabsContent value="security" className="space-y-6">
          <Card className="p-6">
            <h3 className="mb-4 flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Security & Authentication
            </h3>
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="twoFactorAuth">Two-Factor Authentication</Label>
                  <p className="text-sm text-muted-foreground">Add an extra layer of security to your account</p>
                </div>
                <Switch
                  id="twoFactorAuth"
                  checked={twoFactorAuth}
                  onCheckedChange={setTwoFactorAuth}
                />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="autoLogout">Auto Logout</Label>
                  <p className="text-sm text-muted-foreground">Automatically log out after period of inactivity</p>
                </div>
                <Switch
                  id="autoLogout"
                  checked={autoLogout}
                  onCheckedChange={setAutoLogout}
                />
              </div>
              {['admin', 'superadmin', 'hr'].includes(userRole) && (
                <>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="quickFaceScanSecurity" className="font-semibold text-sm flex items-center gap-2">
                        <span>⚡ Quick Face Scan Login Option</span>
                        <Badge variant="outline" className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800">
                          Login Screen
                        </Badge>
                      </Label>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Allow employees & admins to log in with one-click facial recognition on sign in page
                      </p>
                    </div>
                    <Switch
                      id="quickFaceScanSecurity"
                      checked={quickFaceScanLogin}
                      onCheckedChange={async (checked) => {
                        setQuickFaceScanLogin(checked);
                        localStorage.setItem('quickFaceScanLoginEnabled', checked ? 'true' : 'false');
                        try {
                          await saveCompanySettings({ quickFaceScanLoginEnabled: checked });
                        } catch (e) {
                          console.error('Failed to sync to DB:', e);
                        }
                        toast.success(`Quick Face Scan Login ${checked ? 'Enabled (ON)' : 'Disabled (OFF)'}`);
                      }}
                    />
                  </div>
                </>
              )}
              <Separator />
              <div className="space-y-4">
                <Label>Password Settings</Label>
                <div className="grid grid-cols-2 gap-4">
                  <Button variant="outline" className="gap-2">
                    <Key className="h-4 w-4" />
                    Change Password
                  </Button>
                  <Button variant="outline" className="gap-2">
                    <Smartphone className="h-4 w-4" />
                    Manage 2FA Devices
                  </Button>
                </div>
              </div>
              <Separator />
              <div className="space-y-4">
                <Label>Session Management</Label>
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="text-sm font-medium">Current Session</p>
                      <p className="text-xs text-muted-foreground">Chrome on Windows • Active now</p>
                    </div>
                    <Badge variant="secondary">Current</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="text-sm font-medium">Mobile Session</p>
                      <p className="text-xs text-muted-foreground">Safari on iPhone • 2 hours ago</p>
                    </div>
                    <Button size="sm" variant="outline">Revoke</Button>
                  </div>
                </div>
              </div>

              {userRole === 'employee' && (
                <>
                  <Separator />
                  <div className="space-y-4">
                    <Label className="text-destructive">Account Actions</Label>
                    <Button variant="destructive" className="w-full gap-2" onClick={onLogout}>
                      <SettingsIcon className="h-4 w-4 rotate-90" /> {/* Reusing Icon for now or import LogOut if available/needed but user asked for button */}
                      Log Out
                    </Button>
                  </div>
                </>
              )}
            </div>
          </Card>
        </TabsContent>

        {/* App Update Settings (Accessible to all users) */}
        <TabsContent value="appUpdate" className="space-y-6">
          <Card className="p-6">
            {userRole === 'superadmin' ? (
              // Superadmin: full editable form
              <div className="space-y-6 max-w-4xl">
                <h3 className="mb-2 text-sm font-semibold tracking-wider uppercase text-muted-foreground">APP UPDATE SETTINGS</h3>
                <div className="grid grid-cols-3 items-center gap-4">
                  <Label htmlFor="appVersion" className="text-sm font-medium text-muted-foreground">App Version</Label>
                  <div className="col-span-2">
                    <Input id="appVersion" value={appVersion} onChange={(e) => setAppVersion(e.target.value)} className="bg-zinc-950 border-zinc-800" />
                  </div>
                </div>
                <div className="grid grid-cols-3 items-center gap-4">
                  <Label htmlFor="updateStatus" className="text-sm font-medium text-muted-foreground">Update Status</Label>
                  <div className="col-span-2">
                    <Select value={updateStatus} onValueChange={(val: 'ON' | 'OFF') => setUpdateStatus(val)}>
                      <SelectTrigger id="updateStatus" className="bg-zinc-950 border-zinc-800"><SelectValue placeholder="Select status" /></SelectTrigger>
                      <SelectContent className="bg-zinc-950 border-zinc-800">
                        <SelectItem value="ON">ON</SelectItem>
                        <SelectItem value="OFF">OFF</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-3 items-center gap-4">
                  <Label htmlFor="updateMsg" className="text-sm font-medium text-muted-foreground">Update Msg</Label>
                  <div className="col-span-2">
                    <Input id="updateMsg" value={updateMsg} onChange={(e) => setUpdateMsg(e.target.value)} className="bg-zinc-950 border-zinc-800" />
                  </div>
                </div>
                <div className="grid grid-cols-3 items-center gap-4">
                  <Label htmlFor="updateUrl" className="text-sm font-medium text-muted-foreground">Update URL</Label>
                  <div className="col-span-2">
                    <Input id="updateUrl" value={updateUrl} onChange={(e) => setUpdateUrl(e.target.value)} className="bg-zinc-950 border-zinc-800" />
                  </div>
                </div>
                <div className="grid grid-cols-3 items-center gap-4">
                  <Label htmlFor="cancelButton" className="text-sm font-medium text-muted-foreground">Cancel Button</Label>
                  <div className="col-span-2">
                    <Select value={cancelButton} onValueChange={(val: 'ON' | 'OFF') => setCancelButton(val)}>
                      <SelectTrigger id="cancelButton" className="bg-zinc-950 border-zinc-800"><SelectValue placeholder="Select cancel option" /></SelectTrigger>
                      <SelectContent className="bg-zinc-950 border-zinc-800">
                        <SelectItem value="ON">ON</SelectItem>
                        <SelectItem value="OFF">OFF</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="pt-2">
                  <Button className="bg-[#84cc16] text-black hover:bg-[#a3e635] font-semibold px-6 py-2.5 rounded-md" onClick={handleSaveAppSettings} disabled={appSettingsSaving}>
                    {appSettingsSaving ? 'Saving Settings...' : 'Save Settings'}
                  </Button>
                </div>
              </div>
            ) : (
              // Employee / HR / Admin: read-only view with live update status & download button
              <div className="space-y-6 max-w-lg">
                <div className="flex items-center gap-3 mb-2">
                  <Smartphone className="h-6 w-6 text-indigo-500" />
                  <h3 className="text-base font-semibold">App Version &amp; Updates</h3>
                </div>

                <div className="flex items-center justify-between rounded-lg border p-4">
                  <div>
                    <p className="text-sm font-medium">Current APK Version</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Latest available release</p>
                  </div>
                  <span
                    className="text-sm font-bold px-3 py-1 border rounded-md"
                    style={{ backgroundColor: '#1e293b', color: '#ffffff' }}
                  >
                    v{appVersion}
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-lg border p-4">
                  <div>
                    <p className="text-sm font-medium">Update Status</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {updateStatus === 'ON' ? 'An update is available for download' : 'You are on the latest version'}
                    </p>
                  </div>
                  <div
                    className="inline-flex items-center justify-center px-4 py-1.5 rounded-full text-xs font-bold shrink-0 whitespace-nowrap shadow-xs"
                    style={{
                      backgroundColor: updateStatus === 'ON' ? '#fef3c7' : '#f1f5f9',
                      color: updateStatus === 'ON' ? '#92400e' : '#0f172a',
                      border: `1px solid ${updateStatus === 'ON' ? '#fde68a' : '#cbd5e1'}`,
                      minWidth: '100px'
                    }}
                  >
                    <span>{updateStatus === 'ON' ? 'Update Available' : 'Up to Date'}</span>
                  </div>
                </div>

                {updateStatus === 'ON' && updateMsg && (
                  <div className="rounded-lg border border-indigo-500/30 bg-indigo-500/10 p-4">
                    <p className="text-sm font-medium text-indigo-400 mb-1">📣 Release Note</p>
                    <p className="text-sm text-muted-foreground">{updateMsg}</p>
                  </div>
                )}

                {updateStatus === 'ON' && updateUrl && (
                  <Button
                    className="w-full gap-2 bg-indigo-600 hover:bg-indigo-700 text-white"
                    onClick={() => window.open(updateUrl, '_blank')}
                  >
                    <Download className="h-4 w-4" />
                    Download Latest APK
                  </Button>
                )}

                {updateStatus !== 'ON' && (
                  <Button
                    variant="outline"
                    className="w-full gap-2"
                    disabled={updateChecking}
                    onClick={async () => {
                      setUpdateChecking(true);
                      try {
                        const data = await getAppUpdateSettings();
                        setAppVersion(data.appVersion || appVersion);
                        setUpdateStatus(data.updateStatus || 'OFF');
                        setUpdateMsg(data.updateMsg || '');
                        setUpdateUrl(data.updateUrl || '');
                        toast.success(`Checked! Portal version v${data.appVersion || appVersion} is up to date.`);
                      } catch {
                        toast.error('Could not reach update server');
                      } finally {
                        setUpdateChecking(false);
                      }
                    }}
                  >
                    <Download className="h-4 w-4" />
                    {updateChecking ? 'Checking...' : 'Check for Update'}
                  </Button>
                )}
              </div>
            )}
          </Card>
        </TabsContent>

        {/* Superadmin Only Tabs */}
        {userRole === 'superadmin' && (
          <>
            {/* Company Settings */}
            <TabsContent value="company" className="space-y-6">
              <Card className="p-6">
                {/* Multi-Company Switcher */}
                <div className="mb-6 pb-4 border-b border-border flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-base flex items-center gap-2">
                      <Globe className="h-5 w-5 text-indigo-600" />
                      Companies ({companiesList.length || 1})
                    </h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Add and configure multiple companies, each with its own office geofence and shift hours.
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="cursor-pointer"
                    onClick={() => {
                      const updated = buildUpdatedCompanies();
                      const newComp = {
                        id: String(Date.now()),
                        companyName: `Company ${updated.length + 1}`,
                        companyEmail: '',
                        companyPhone: '',
                        website: '',
                        address: '',
                        officeLatitude: 10.0279421,
                        officeLongitude: 76.3166192,
                        allowedRadiusMeters: 100,
                        workStartTime: '09:00',
                        workEndTime: '17:00',
                      };
                      const nextList = [...updated, newComp];
                      setCompaniesList(nextList);
                      setActiveCompanyIndex(nextList.length - 1);
                      loadCompanyIntoForm(newComp);
                    }}
                  >
                    + Add New Company
                  </Button>
                </div>

                {companiesList.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-6">
                    {companiesList.map((comp, idx) => {
                      const isActive = idx === activeCompanyIndex;
                      return (
                        <div key={comp.id || idx} className="flex items-center">
                          <Button
                            type="button"
                            variant={isActive ? 'default' : 'outline'}
                            size="sm"
                            className="cursor-pointer"
                            onClick={() => {
                              const updated = buildUpdatedCompanies();
                              setCompaniesList(updated);
                              setActiveCompanyIndex(idx);
                              loadCompanyIntoForm(updated[idx]);
                            }}
                          >
                            {idx === activeCompanyIndex ? (companyName || comp.companyName || `Company ${idx + 1}`) : (comp.companyName || `Company ${idx + 1}`)}
                          </Button>
                          {companiesList.length > 1 && idx > 0 && isActive && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="ml-1 text-rose-500 hover:text-rose-600 px-2 cursor-pointer"
                              onClick={() => {
                                const remaining = companiesList.filter((_, i) => i !== idx);
                                setCompaniesList(remaining);
                                setActiveCompanyIndex(0);
                                loadCompanyIntoForm(remaining[0]);
                              }}
                              title="Remove company"
                            >
                              ✕
                            </Button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                <h3 className="mb-4 flex items-center gap-2">
                  <Globe className="h-5 w-5" />
                  Company Information
                </h3>
                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="companyName">Company Name</Label>
                      <Input id="companyName" value={companyName} onChange={e => setCompanyName(e.target.value)} placeholder="Attendance System" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="companyEmail">Company Email</Label>
                      <Input id="companyEmail" type="email" value={companyEmail} onChange={e => setCompanyEmail(e.target.value)} placeholder="contact@company.com" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="companyPhone">Company Phone</Label>
                      <Input id="companyPhone" value={companyPhone} onChange={e => setCompanyPhone(e.target.value)} placeholder="+1 (555) 123-4567" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="website">Website</Label>
                      <Input id="website" value={website} onChange={e => setWebsite(e.target.value)} placeholder="https://www.company.com" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="address">Company Address</Label>
                    <Input id="address" value={address} onChange={e => setAddress(e.target.value)} placeholder="1/3, Malamel Center, Club Junction, Edappally.P.O, Ernakulam, Kerala- 682024" />
                  </div>

                  <Separator />

                  {/* Office Map Location & Geofence Section */}
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <Label className="flex items-center gap-2 font-semibold text-base">
                        <MapPin className="h-4 w-4 text-indigo-600" />
                        Office Geofence Location ({allowedRadiusMeters || 100}m Radius)
                      </Label>
                      <div className="flex items-center gap-3">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={async () => {
                            toast.loading('Acquiring location coordinates...', { id: 'gps-loc' });
                            try {
                              const pos = await getCurrentLocation();
                              const lat = pos.latitude.toFixed(7);
                              const lng = pos.longitude.toFixed(7);
                              setOfficeLatitude(lat);
                              setOfficeLongitude(lng);
                              toast.success(`✓ Location Detected: ${lat}, ${lng}`, { id: 'gps-loc' });
                            } catch (err: any) {
                              console.error(err);
                              toast.error(err.message || 'Could not detect location. Please check browser and OS location permissions.', { id: 'gps-loc', duration: 7000 });
                            }
                          }}
                          className="gap-1.5 text-xs font-semibold text-indigo-600 border-indigo-200 hover:bg-indigo-50 dark:border-indigo-900 dark:hover:bg-indigo-950 cursor-pointer shadow-xs"
                        >
                          <MapPin className="h-3.5 w-3.5 text-indigo-600" />
                          <span>Detect My GPS Location</span>
                        </Button>
                        <a
                          href={`https://www.google.com/maps?q=${officeLatitude},${officeLongitude}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs text-indigo-600 hover:text-indigo-800 font-medium"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          <span>Google Maps</span>
                        </a>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="officeLat">Latitude (° N)</Label>
                        <Input
                          id="officeLat"
                          type="number"
                          step="any"
                          value={officeLatitude}
                          onChange={e => setOfficeLatitude(e.target.value)}
                          placeholder="10.0279421"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="officeLng">Longitude (° E)</Label>
                        <Input
                          id="officeLng"
                          type="number"
                          step="any"
                          value={officeLongitude}
                          onChange={e => setOfficeLongitude(e.target.value)}
                          placeholder="76.3166192"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="geofenceRadius">Geofence Radius (Exact Meters)</Label>
                        <Input
                          id="geofenceRadius"
                          type="number"
                          value={allowedRadiusMeters}
                          onChange={e => setAllowedRadiusMeters(e.target.value)}
                          placeholder="100"
                        />
                      </div>
                    </div>

                    {/* Interactive Map with 100m Circular Geofence Zone Overlay */}
                    <div className="border rounded-lg overflow-hidden h-64 w-full relative bg-slate-900 shadow-md">
                      <div className="absolute top-2 left-2 z-10 bg-slate-900/90 text-white backdrop-blur border border-indigo-500/30 px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-2 shadow">
                        <span className="h-2 w-2 rounded-full bg-indigo-500 animate-ping"></span>
                        ⭕ Verified {allowedRadiusMeters || 100}m Geofence Radius Zone
                      </div>
                      <iframe
                        title="Office Location Map with 100m Geofence Zone"
                        width="100%"
                        height="100%"
                        style={{ border: 0 }}
                        srcDoc={`
                          <!DOCTYPE html>
                          <html>
                          <head>
                            <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
                            <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
                            <style>
                              html, body, #map { width:100%; height:100%; margin:0; padding:0; background:#0f172a; font-family:sans-serif; }
                              .leaflet-popup-content-wrapper { background:#0f172a; color:#f8fafc; border:1px solid #475569; border-radius:8px; }
                              .leaflet-popup-tip { background:#0f172a; }
                            </style>
                          </head>
                          <body>
                            <div id="map"></div>
                            <script>
                              var lat = ${officeLatitude || 10.0279421};
                              var lng = ${officeLongitude || 76.3166192};
                              var rad = ${allowedRadiusMeters || 100};

                              var map = L.map('map', { zoomControl: true }).setView([lat, lng], 16);
                              L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                                maxZoom: 19
                              }).addTo(map);

                              // 200m Geofence Circle Overlay
                              L.circle([lat, lng], {
                                color: '#4f46e5',
                                weight: 3,
                                fillColor: '#6366f1',
                                fillOpacity: 0.35,
                                radius: rad
                              }).addTo(map);

                              // Office Pin Marker
                              var marker = L.marker([lat, lng]).addTo(map);
                              marker.bindPopup('<div style="text-align:center;padding:4px;"><b>Whiteswan TV News</b><br><span style="color:#818cf8;font-weight:bold;">⭕ ' + rad + 'm Active Geofence Zone</span></div>').openPopup();
                            </script>
                          </body>
                          </html>
                        `}
                      ></iframe>
                    </div>
                  </div>
                  <Separator />
                  <div className="space-y-4">
                    <Label>Working Hours</Label>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="workStart">Work Start Time</Label>
                        <Input id="workStart" type="time" value={workStartTime} onChange={e => setWorkStartTime(e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="workEnd">Work End Time</Label>
                        <Input id="workEnd" type="time" value={workEndTime} onChange={e => setWorkEndTime(e.target.value)} />
                      </div>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <Label>Leave Policies</Label>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="vacationDays">Annual Vacation Days</Label>
                        <Input id="vacationDays" type="number" value={annualVacationDays} onChange={e => setAnnualVacationDays(e.target.value)} min="0" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="sickDays">Sick Leave Days</Label>
                        <Input id="sickDays" type="number" value={sickLeaveDays} onChange={e => setSickLeaveDays(e.target.value)} min="0" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="personalDays">Personal Days</Label>
                        <Input id="personalDays" type="number" value={personalDays} onChange={e => setPersonalDays(e.target.value)} min="0" />
                      </div>
                    </div>
                  </div>

                  {/* Selected Company Holidays */}
                  <div className="space-y-4 pt-4 border-t border-border">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <h4 className="font-medium text-sm">Company Provided Holidays</h4>
                        <p className="text-xs text-muted-foreground">
                          Only selected holidays are provided and shown to employees.
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-primary">
                        {companyHolidays.filter((h) => h.enabled !== false).length} / {companyHolidays.length} Selected
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-64 overflow-y-auto pr-1">
                      {companyHolidays.map((h) => {
                        const isEnabled = h.enabled !== false;
                        return (
                          <label
                            key={h.id || `${h.name}-${h.date}`}
                            className={`flex items-center justify-between gap-2 p-2.5 rounded-lg border text-sm cursor-pointer transition-colors ${
                              isEnabled ? 'border-primary/40 bg-primary/5' : 'border-border bg-muted/20 opacity-60'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <input
                                type="checkbox"
                                checked={isEnabled}
                                onChange={() => {
                                  setCompanyHolidays((prev) =>
                                    prev.map((item) =>
                                      (item.id || `${item.name}-${item.date}`) === (h.id || `${h.name}-${h.date}`)
                                        ? { ...item, enabled: !isEnabled }
                                        : item
                                    )
                                  );
                                }}
                                className="h-4 w-4 accent-primary shrink-0"
                              />
                              <span className="text-base shrink-0">{h.icon || '📅'}</span>
                              <div className="min-w-0">
                                <div className="font-medium truncate">{h.name}</div>
                                <div className="text-xs text-muted-foreground">{h.date} • {h.day}</div>
                              </div>
                            </div>
                          </label>
                        );
                      })}
                    </div>

                    <div className="flex flex-wrap gap-2 items-end pt-1">
                      <div className="flex-1 min-w-[160px] space-y-1">
                        <Label className="text-xs">Custom Holiday Name</Label>
                        <Input
                          placeholder="e.g. Foundation Day"
                          value={newHolidayName}
                          onChange={(e) => setNewHolidayName(e.target.value)}
                        />
                      </div>
                      <div className="w-40 space-y-1">
                        <Label className="text-xs">Date</Label>
                        <Input
                          type="date"
                          value={newHolidayDate}
                          onChange={(e) => setNewHolidayDate(e.target.value)}
                        />
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          if (!newHolidayName.trim() || !newHolidayDate) {
                            toast.error('Enter holiday name and date');
                            return;
                          }
                          const d = new Date(newHolidayDate + 'T00:00:00');
                          const day = !isNaN(d.getTime()) ? d.toLocaleDateString('en-US', { weekday: 'long' }) : '';
                          setCompanyHolidays((prev) => [
                            ...prev,
                            {
                              id: String(Date.now()),
                              name: newHolidayName.trim(),
                              date: newHolidayDate,
                              day,
                              type: 'Company Holiday',
                              icon: '🎉',
                              enabled: true,
                            },
                          ]);
                          setNewHolidayName('');
                          setNewHolidayDate('');
                        }}
                      >
                        + Add Holiday
                      </Button>
                    </div>
                  </div>

                  <div className="pt-2">
                    <Button
                      className="gap-2 bg-indigo-600 hover:bg-indigo-700 text-white"
                      disabled={companySaving}
                      onClick={async () => {
                        try {
                          setCompanySaving(true);
                          const updatedCompanies = buildUpdatedCompanies();
                          setCompaniesList(updatedCompanies);
                          const primary = updatedCompanies[0];
                          await saveCompanySettings({
                            companyName: primary.companyName,
                            companyEmail: primary.companyEmail,
                            companyPhone: primary.companyPhone,
                            website: primary.website,
                            address: primary.address,
                            officeLatitude: primary.officeLatitude,
                            officeLongitude: primary.officeLongitude,
                            allowedRadiusMeters: primary.allowedRadiusMeters,
                            workStartTime: primary.workStartTime,
                            workEndTime: primary.workEndTime,
                            annualVacationDays: Number(annualVacationDays),
                            sickLeaveDays: Number(sickLeaveDays),
                            personalDays: Number(personalDays),
                            holidays: companyHolidays,
                            companies: updatedCompanies,
                          });
                          toast.success('Company settings saved successfully');
                        } catch (err: any) {
                          toast.error(err.message || 'Failed to save company settings');
                        } finally {
                          setCompanySaving(false);
                        }
                      }}
                    >
                      <Save className="h-4 w-4" />
                      {companySaving ? 'Saving...' : 'Save Company Settings'}
                    </Button>
                  </div>
                </div>
              </Card>
            </TabsContent>

            {/* Integrations */}
            <TabsContent value="integrations" className="space-y-6">
              <Card className="p-6">
                <h3 className="mb-4 flex items-center gap-2">
                  <Database className="h-5 w-5" />
                  Third-Party Integrations
                </h3>
                <div className="space-y-6">
                  <div className="grid gap-4">
                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center">
                          <Mail className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium">Google Workspace</p>
                          <p className="text-sm text-muted-foreground">Email and calendar integration</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className="bg-green-100 text-green-700 hover:bg-green-100">Connected</Badge>
                        <Button size="sm" variant="outline">Configure</Button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 bg-purple-100 rounded-lg flex items-center justify-center">
                          <Database className="h-5 w-5 text-purple-600" />
                        </div>
                        <div>
                          <p className="font-medium">Slack</p>
                          <p className="text-sm text-muted-foreground">Team communication and notifications</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">Disconnected</Badge>
                        <Button size="sm">Connect</Button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 bg-green-100 rounded-lg flex items-center justify-center">
                          <Database className="h-5 w-5 text-green-600" />
                        </div>
                        <div>
                          <p className="font-medium">QuickBooks</p>
                          <p className="text-sm text-muted-foreground">Payroll and accounting integration</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">Disconnected</Badge>
                        <Button size="sm">Connect</Button>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            </TabsContent>

            {/* Backup & Export */}
            <TabsContent value="backup" className="space-y-6">
              <Card className="p-6">
                <h3 className="mb-4 flex items-center gap-2">
                  <Database className="h-5 w-5" />
                  Data Management
                </h3>
                <div className="space-y-6">
                  <div className="space-y-4">
                    <Label>Automatic Backups</Label>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm">Enable automatic daily backups</p>
                        <p className="text-xs text-muted-foreground">Backups are stored securely and encrypted</p>
                      </div>
                      <Switch defaultChecked />
                    </div>
                  </div>
                  <Separator />
                  <div className="space-y-4">
                    <Label>Manual Backup</Label>
                    <div className="grid grid-cols-2 gap-4">
                      <Button variant="outline" className="gap-2">
                        <Download className="h-4 w-4" />
                        Download Full Backup
                      </Button>
                      <Button variant="outline" className="gap-2">
                        <Upload className="h-4 w-4" />
                        Restore from Backup
                      </Button>
                    </div>
                  </div>
                  <Separator />
                  <div className="space-y-4">
                    <Label>Data Export</Label>
                    <div className="grid grid-cols-2 gap-4">
                      <Button variant="outline" className="gap-2">
                        <Download className="h-4 w-4" />
                        Export Employee Data
                      </Button>
                      <Button variant="outline" className="gap-2">
                        <Download className="h-4 w-4" />
                        Export Attendance Records
                      </Button>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <Button variant="outline" className="gap-2">
                        <Download className="h-4 w-4" />
                        Export Payroll Data
                      </Button>
                      <Button variant="outline" className="gap-2">
                        <Download className="h-4 w-4" />
                        Export Leave Records
                      </Button>
                    </div>
                  </div>
                  <Separator />
                  <div className="space-y-4">
                    <Label className="text-destructive">Danger Zone</Label>
                    <div className="p-4 border border-destructive rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-destructive">Delete All Data</p>
                          <p className="text-sm text-muted-foreground">Permanently delete all company data. This action cannot be undone.</p>
                        </div>
                        <Button variant="destructive" className="gap-2">
                          <Trash2 className="h-4 w-4" />
                          Delete All Data
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            </TabsContent>
          </>
        )}
      </Tabs>
    </div>
  );
}