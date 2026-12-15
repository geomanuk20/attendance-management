import { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import {
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from 'recharts';
import {
  Clock,
  Users,
  DollarSign,
  Calendar,
  RefreshCw,
  UserCheck,
  CheckCircle2,
  TrendingUp,
  Activity,
  Cpu,
  ShieldCheck,
  Layers,
  ArrowUpRight,
  BarChart3,
  PieChart as PieChartIcon,
} from 'lucide-react';
import { getEmployees, getAttendance, getLeaveRequests } from '../services/api';
import { toast } from 'sonner';
import { format, subDays, startOfDay } from 'date-fns';
import { ModernSpinner } from './ui/ModernSpinner';
import { MorphingInfinity } from './ui/morphing-infinity';

interface DashboardProps {
  currency?: string;
}

export function Dashboard({ currency = 'USD' }: DashboardProps) {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isLiveSyncing, setIsLiveSyncing] = useState(false);
  const [chartView, setChartView] = useState<'headcount' | 'rate'>('headcount');
  const [activityFilter, setActivityFilter] = useState<'all' | 'attendance' | 'leave'>('all');

  const [stats, setStats] = useState({
    totalEmployees: 0,
    presentToday: 0,
    absentToday: 0,
    monthlyPayroll: 0,
    pendingRequests: 0,
    attendanceRate: 0,
  });

  const [weeklyData, setWeeklyData] = useState<any[]>([]);
  const [leaveDistribution, setLeaveDistribution] = useState<any[]>([]);
  const [recentActivities, setRecentActivities] = useState<any[]>([]);

  const fetchData = async (isManualRefresh = false, isSilent = false) => {
    try {
      if (isManualRefresh) {
        setRefreshing(true);
      } else if (isSilent) {
        setIsLiveSyncing(true);
      } else {
        setLoading(true);
      }

      const [employees, attendance, leaveRequests] = await Promise.all([
        getEmployees().catch(() => []),
        getAttendance().catch(() => []),
        getLeaveRequests().catch(() => []),
      ]);

      const totalEmployees = employees.length;
      const monthlyPayroll = employees.reduce(
        (sum: number, emp: any) => sum + (Number(emp.salary) || 0),
        0
      );

      // --- Present Today ---
      const today = new Date().toISOString().split('T')[0];
      const todayRecords = attendance.filter((a: any) => {
        const d = a.date ? String(a.date).split('T')[0] : '';
        return d === today;
      });

      const presentEmployeesToday = new Set();
      todayRecords.forEach((a: any) => {
        if (
          a.status === 'Present' ||
          a.status === 'Attendance' ||
          a.status === 'Half-Day' ||
          a.status === 'Half Day' ||
          a.status === 'On Time' ||
          a.status === 'Late'
        ) {
          const empId = a.employeeId?._id || a.employeeId?.id || a.employeeId;
          if (empId) presentEmployeesToday.add(empId.toString());
        }
      });

      const presentToday = presentEmployeesToday.size;
      const absentToday = Math.max(0, totalEmployees - presentToday);
      const attendanceRate = totalEmployees > 0 ? Math.round((presentToday / totalEmployees) * 100) : 0;

      // --- Pending Leave Requests ---
      const pendingRequests = leaveRequests.filter((r: any) => r.status === 'Pending').length;

      setStats({
        totalEmployees,
        presentToday,
        absentToday,
        monthlyPayroll,
        pendingRequests,
        attendanceRate,
      });

      // --- Weekly Attendance Chart (last 7 days) ---
      const weekly = Array.from({ length: 7 }, (_, i) => {
        const day = subDays(startOfDay(new Date()), 6 - i);
        const dayLabel = format(day, 'EEE');
        const fullDate = format(day, 'MMM dd');

        let presentCount = 0;
        const presentEmployees = new Set();

        attendance.forEach((a: any) => {
          if (
            a.date &&
            (a.status === 'Present' ||
              a.status === 'Attendance' ||
              a.status === 'Half-Day' ||
              a.status === 'Half Day' ||
              a.status === 'On Time' ||
              a.status === 'Late')
          ) {
            const recordDate = new Date(a.date);
            recordDate.setHours(0, 0, 0, 0);
            const compareDay = new Date(day);
            compareDay.setHours(0, 0, 0, 0);

            if (recordDate.getTime() === compareDay.getTime()) {
              const empId = a.employeeId?._id || a.employeeId?.id || a.employeeId;
              if (empId) presentEmployees.add(empId.toString());
            }
          }
        });

        presentCount = presentEmployees.size;
        const absent = Math.max(0, totalEmployees - presentCount);
        const dayRate = totalEmployees > 0 ? Math.round((presentCount / totalEmployees) * 100) : 0;

        return {
          name: dayLabel,
          fullDate,
          Present: presentCount,
          Absent: absent,
          Rate: dayRate,
        };
      });
      setWeeklyData(weekly);

      // --- Leave Distribution (from all leave requests) ---
      const leaveTypes: Record<string, number> = {};
      leaveRequests.forEach((r: any) => {
        const type = r.leaveType || 'Casual Leave';
        leaveTypes[type] = (leaveTypes[type] || 0) + 1;
      });

      const leaveColors: Record<string, string> = {
        'Casual Leave': '#3B82F6', // Blue
        'Week Off': '#0284C7', // Sky Blue
        'Sick Leave': '#10B981', // Emerald
        'Annual Leave': '#F59E0B', // Amber
        'Emergency Leave': '#EF4444', // Red
        'Vacation': '#8B5CF6', // Purple
        'Personal': '#EC4899', // Pink
        'Maternity': '#D946EF', // Fuchsia
        'Other': '#64748B', // Slate
      };

      const totalLeaves = Object.values(leaveTypes).reduce((a, b) => a + b, 0) || 1;
      const distData = Object.entries(leaveTypes).map(([name, value]) => ({
        name,
        value,
        percentage: Math.round((value / totalLeaves) * 100),
        color: leaveColors[name] || '#64748B',
      }));
      setLeaveDistribution(distData);

      // --- Recent Activities ---
      const activityList: any[] = [];

      // Attendance events
      attendance
        .filter((a: any) => a.clockIn)
        .sort(
          (a: any, b: any) =>
            new Date(b.createdAt || b.date).getTime() - new Date(a.createdAt || a.date).getTime()
        )
        .slice(0, 10)
        .forEach((a: any) => {
          const name = a.employeeId?.name || 'Employee';
          const dateStr = a.date ? format(new Date(a.date), 'MMM dd') : 'Today';
          if (a.clockIn) {
            activityList.push({
              id: `ci-${a._id}`,
              type: 'attendance',
              user: name,
              action: `Clocked in at ${a.clockIn}`,
              time: dateStr,
              timestamp: new Date(a.createdAt || a.date).getTime(),
            });
          }
          if (a.clockOut) {
            activityList.push({
              id: `co-${a._id}`,
              type: 'attendance',
              user: name,
              action: `Clocked out at ${a.clockOut}`,
              time: dateStr,
              timestamp: new Date(a.createdAt || a.date).getTime() + 1000,
            });
          }
        });

      // Leave request events
      leaveRequests
        .sort(
          (a: any, b: any) =>
            new Date(b.createdAt || b.startDate).getTime() -
            new Date(a.createdAt || a.startDate).getTime()
        )
        .slice(0, 6)
        .forEach((l: any) => {
          const name = l.employeeId?.name || 'Employee';
          const dateStr = l.startDate ? format(new Date(l.startDate), 'MMM dd') : 'Pending';
          activityList.push({
            id: `lr-${l._id}`,
            type: 'leave',
            user: name,
            action: `Requested ${l.leaveType || 'Leave'} (${l.days || 1} day${(l.days || 1) > 1 ? 's' : ''})`,
            time: dateStr,
            status: l.status || 'Pending',
            timestamp: new Date(l.createdAt || l.startDate).getTime(),
          });
        });

      activityList.sort((a, b) => b.timestamp - a.timestamp);
      setRecentActivities(activityList.slice(0, 8));

      if (isManualRefresh) {
        toast.success('Dashboard metrics updated');
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
      setRefreshing(false);
      setIsLiveSyncing(false);
    }
  };

  useEffect(() => {
    fetchData();
    const pollInterval = setInterval(() => {
      fetchData(false, true);
    }, 10000);
    const onFocus = () => fetchData(false, true);
    window.addEventListener('focus', onFocus);
    return () => {
      clearInterval(pollInterval);
      window.removeEventListener('focus', onFocus);
    };
  }, []);

  const formatCurrency = (amount: number) => {
    const locales: { [key: string]: string } = {
      USD: 'en-US',
      INR: 'en-IN',
      EUR: 'de-DE',
      GBP: 'en-GB',
      AED: 'en-AE',
      SAR: 'en-SA',
      EGP: 'en-EG',
      CAD: 'en-CA',
      AUD: 'en-AU',
      SGD: 'en-SG',
      JPY: 'ja-JP',
    };
    try {
      return new Intl.NumberFormat(locales[currency] || 'en-US', {
        style: 'currency',
        currency: currency,
        maximumFractionDigits: 0,
      }).format(amount || 0);
    } catch {
      return `${currency} ${(amount || 0).toLocaleString()}`;
    }
  };

  if (loading) {
    return <ModernSpinner label="Loading Executive Dashboard..." size="lg" />;
  }

  const totalLeaveRequests = leaveDistribution.reduce((sum, item) => sum + (item.value || 0), 0);
  const weeklyAvg =
    weeklyData.length > 0
      ? Math.round(
          weeklyData.reduce((acc, curr) => acc + (curr.Rate || 0), 0) / weeklyData.length
        )
      : 0;

  const filteredActivities = recentActivities.filter((item) => {
    if (activityFilter === 'all') return true;
    return item.type === activityFilter;
  });

  return (
    <div className="dashboard-container">
      {/* 1. Header Row - Fully Aligned */}
      <div className="dashboard-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <h1 style={{ fontSize: '24px', fontWeight: '800', letterSpacing: '-0.025em', margin: 0 }} className="text-foreground">
              Dashboard Overview
            </h1>
            <span
              style={{
                fontSize: '11px',
                fontWeight: '700',
                padding: '2px 9px',
                borderRadius: '9999px',
                backgroundColor: 'rgba(2, 132, 199, 0.1)',
                color: '#0284C7',
                border: '1px solid rgba(2, 132, 199, 0.25)',
                display: 'inline-flex',
                alignItems: 'center',
              }}
            >
              Executive
            </span>
          </div>
          <p style={{ fontSize: '13px', margin: '4px 0 0 0' }} className="text-muted-foreground">
            Real-time workforce management & attendance insights • {format(new Date(), 'EEEE, MMMM d, yyyy')}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
          <button
            onClick={() => fetchData(true)}
            disabled={refreshing}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              padding: '8px 16px',
              fontSize: '12px',
              fontWeight: '600',
              borderRadius: '10px',
              border: '1px solid #E2E8F0',
              cursor: 'pointer',
              backgroundColor: '#FFFFFF',
              boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
              transition: 'all 0.2s',
            }}
            className="text-foreground hover:bg-muted dark:bg-card dark:border-border"
            title="Refresh dashboard metrics"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin text-primary' : ''}`} />
            <span>{refreshing ? 'Syncing...' : 'Sync Data'}</span>
          </button>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 14px',
              fontSize: '12px',
              fontWeight: '600',
              borderRadius: '10px',
              backgroundColor: 'rgba(16, 185, 129, 0.1)',
              color: '#059669',
              border: '1px solid rgba(16, 185, 129, 0.25)',
            }}
          >
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#10B981', boxShadow: '0 0 0 2px rgba(16,185,129,0.25)' }} />
            <span>Live System</span>
          </div>
        </div>
      </div>

      {/* 2. Today's Workforce Pulse Ribbon */}
      <div className="dashboard-pulse-ribbon">
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', minWidth: '280px' }}>
          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '12px',
              backgroundColor: 'rgba(2, 132, 199, 0.12)',
              color: '#0284C7',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Activity style={{ width: '20px', height: '20px' }} />
          </div>
          <div>
            <div style={{ fontSize: '13px', fontWeight: '700', letterSpacing: '-0.01em' }} className="text-foreground">
              Today's Attendance Status
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', marginTop: '2px' }}>
              <span style={{ color: '#10B981', fontWeight: '700' }}>{stats.presentToday} Present</span>
              <span style={{ color: '#94A3B8' }}>•</span>
              <span style={{ color: '#64748B', fontWeight: '600' }}>{stats.absentToday} Absent</span>
              <span style={{ color: '#94A3B8' }}>•</span>
              <span style={{ color: '#0284C7', fontWeight: '700' }}>{stats.attendanceRate}% Attendance Rate</span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: 1, maxWidth: '420px', minWidth: '220px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '11px', fontWeight: '600' }}>
            <span className="text-muted-foreground uppercase tracking-wider">Fulfillment Ratio</span>
            <span className="text-foreground font-bold">{stats.presentToday} of {stats.totalEmployees} Checked In</span>
          </div>
          <div style={{ width: '100%', height: '8px', backgroundColor: 'rgba(203, 213, 225, 0.4)', borderRadius: '9999px', overflow: 'hidden' }}>
            <div
              style={{
                width: `${stats.attendanceRate > 0 ? stats.attendanceRate : stats.totalEmployees > 0 ? 3 : 0}%`,
                height: '100%',
                borderRadius: '9999px',
                background: stats.attendanceRate > 0 ? 'linear-gradient(90deg, #10B981, #059669)' : '#CBD5E1',
                transition: 'width 0.5s ease',
              }}
            />
          </div>
        </div>
      </div>

      {/* 3. 4 Key Metric Cards (KPI Grid) */}
      <div className="dashboard-kpi-grid">
        {/* Card 1: Total Workforce */}
        <div className="dashboard-kpi-card">
          <div className="dashboard-kpi-inner">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0 }}>
              <span style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }} className="text-muted-foreground">
                Total Workforce
              </span>
              <span style={{ fontSize: '32px', fontWeight: '800', lineHeight: 1 }} className="text-foreground">
                {stats.totalEmployees}
              </span>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '11px',
                  fontWeight: '600',
                  padding: '3px 8px',
                  borderRadius: '6px',
                  backgroundColor: 'rgba(2, 132, 199, 0.1)',
                  color: '#0284C7',
                  border: '1px solid rgba(2, 132, 199, 0.2)',
                  width: 'fit-content',
                }}
              >
                <TrendingUp className="h-3 w-3" />
                <span>100% Active Staff</span>
              </div>
            </div>
            <div
              className="dashboard-kpi-icon"
              style={{
                backgroundColor: 'rgba(2, 132, 199, 0.12)',
                color: '#0284C7',
              }}
            >
              <Users className="h-5 w-5" />
            </div>
          </div>
        </div>

        {/* Card 2: Present Today */}
        <div className="dashboard-kpi-card">
          <div className="dashboard-kpi-inner">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0 }}>
              <span style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }} className="text-muted-foreground">
                Present Today
              </span>
              <span style={{ fontSize: '32px', fontWeight: '800', lineHeight: 1 }} className="text-foreground">
                {stats.presentToday}
              </span>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '11px',
                  fontWeight: '600',
                  padding: '3px 8px',
                  borderRadius: '6px',
                  backgroundColor: 'rgba(16, 185, 129, 0.1)',
                  color: '#059669',
                  border: '1px solid rgba(16, 185, 129, 0.2)',
                  width: 'fit-content',
                }}
              >
                <UserCheck className="h-3 w-3" />
                <span>{stats.attendanceRate}% Attendance Rate</span>
              </div>
            </div>
            <div
              className="dashboard-kpi-icon"
              style={{
                backgroundColor: 'rgba(16, 185, 129, 0.12)',
                color: '#10B981',
              }}
            >
              <Clock className="h-5 w-5" />
            </div>
          </div>
        </div>

        {/* Card 3: Monthly Payroll */}
        <div className="dashboard-kpi-card">
          <div className="dashboard-kpi-inner">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0, flex: 1 }}>
              <span style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }} className="text-muted-foreground">
                Monthly Payroll
              </span>
              <span style={{ fontSize: '25px', fontWeight: '800', lineHeight: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} className="text-foreground">
                {formatCurrency(stats.monthlyPayroll)}
              </span>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '11px',
                  fontWeight: '600',
                  padding: '3px 8px',
                  borderRadius: '6px',
                  backgroundColor: 'rgba(139, 92, 246, 0.1)',
                  color: '#7C3AED',
                  border: '1px solid rgba(139, 92, 246, 0.2)',
                  width: 'fit-content',
                  whiteSpace: 'nowrap',
                }}
              >
                <DollarSign className="h-3 w-3 shrink-0" />
                <span>Active Compensation</span>
              </div>
            </div>
            <div
              className="dashboard-kpi-icon"
              style={{
                backgroundColor: 'rgba(139, 92, 246, 0.12)',
                color: '#8B5CF6',
              }}
            >
              <DollarSign className="h-5 w-5" />
            </div>
          </div>
        </div>

        {/* Card 4: Pending Requests */}
        <div className="dashboard-kpi-card">
          <div className="dashboard-kpi-inner">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0 }}>
              <span style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }} className="text-muted-foreground">
                Pending Requests
              </span>
              <span style={{ fontSize: '32px', fontWeight: '800', lineHeight: 1 }} className="text-foreground">
                {stats.pendingRequests}
              </span>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '11px',
                  fontWeight: '600',
                  padding: '3px 8px',
                  borderRadius: '6px',
                  backgroundColor: stats.pendingRequests === 0 ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                  color: stats.pendingRequests === 0 ? '#059669' : '#D97706',
                  border: stats.pendingRequests === 0 ? '1px solid rgba(16, 185, 129, 0.2)' : '1px solid rgba(245, 158, 11, 0.2)',
                  width: 'fit-content',
                  whiteSpace: 'nowrap',
                }}
              >
                {stats.pendingRequests === 0 ? (
                  <>
                    <CheckCircle2 className="h-3 w-3" />
                    <span>All Caught Up</span>
                  </>
                ) : (
                  <span>Needs HR Review</span>
                )}
              </div>
            </div>
            <div
              className="dashboard-kpi-icon"
              style={{
                backgroundColor: 'rgba(245, 158, 11, 0.12)',
                color: '#F59E0B',
              }}
            >
              <Calendar className="h-5 w-5" />
            </div>
          </div>
        </div>
      </div>

      {/* 4. Interactive Analytics Charts (2 Equal Columns Side by Side) */}
      <div className="dashboard-charts-grid">
        {/* Card Left: Weekly Attendance Trend */}
        <Card className="p-6 border border-border/80 shadow-xs rounded-2xl bg-card">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '14px',
              paddingBottom: '12px',
              borderBottom: '1px solid rgba(229, 231, 235, 0.7)',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <BarChart3 className="h-4 w-4 text-primary" />
                <h3 style={{ fontSize: '15px', fontWeight: '700', margin: 0 }} className="text-foreground">
                  Weekly Attendance Trend
                </h3>
              </div>
              <p style={{ fontSize: '12px', margin: '2px 0 0 0' }} className="text-muted-foreground">
                Daily headcount & attendance breakdown for the current week
              </p>
            </div>

            {/* View Switcher Toggle */}
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                backgroundColor: '#F1F5F9',
                borderRadius: '8px',
                padding: '2px',
                border: '1px solid #E2E8F0',
              }}
              className="dark:bg-muted dark:border-border"
            >
              <button
                onClick={() => setChartView('headcount')}
                style={{
                  padding: '4px 10px',
                  fontSize: '11px',
                  fontWeight: '700',
                  borderRadius: '6px',
                  border: 'none',
                  cursor: 'pointer',
                  backgroundColor: chartView === 'headcount' ? '#FFFFFF' : 'transparent',
                  color: chartView === 'headcount' ? '#0F172A' : '#64748B',
                  boxShadow: chartView === 'headcount' ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
                  transition: 'all 0.2s',
                }}
              >
                Headcount
              </button>
              <button
                onClick={() => setChartView('rate')}
                style={{
                  padding: '4px 10px',
                  fontSize: '11px',
                  fontWeight: '700',
                  borderRadius: '6px',
                  border: 'none',
                  cursor: 'pointer',
                  backgroundColor: chartView === 'rate' ? '#FFFFFF' : 'transparent',
                  color: chartView === 'rate' ? '#0F172A' : '#64748B',
                  boxShadow: chartView === 'rate' ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
                  transition: 'all 0.2s',
                }}
              >
                Rate %
              </button>
            </div>
          </div>

          {/* In-Card KPI Summary Bar */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              textAlign: 'center',
              padding: '10px 14px',
              backgroundColor: 'rgba(241, 245, 249, 0.6)',
              borderRadius: '12px',
              marginBottom: '16px',
              border: '1px solid rgba(226, 232, 240, 0.7)',
            }}
            className="dark:bg-muted/40 dark:border-border/60"
          >
            <div>
              <div style={{ fontSize: '11px', fontWeight: '600' }} className="text-muted-foreground">Weekly Avg</div>
              <div style={{ fontSize: '15px', fontWeight: '800', marginTop: '2px' }} className="text-foreground">{weeklyAvg}%</div>
            </div>
            <div style={{ borderLeft: '1px solid rgba(226, 232, 240, 0.8)', borderRight: '1px solid rgba(226, 232, 240, 0.8)' }}>
              <div style={{ fontSize: '11px', fontWeight: '600' }} className="text-muted-foreground">Total Staff</div>
              <div style={{ fontSize: '15px', fontWeight: '800', marginTop: '2px' }} className="text-foreground">{stats.totalEmployees}</div>
            </div>
            <div>
              <div style={{ fontSize: '11px', fontWeight: '600' }} className="text-muted-foreground">Today's Rate</div>
              <div style={{ fontSize: '15px', fontWeight: '800', marginTop: '2px', color: stats.attendanceRate > 0 ? '#10B981' : '#64748B' }}>
                {stats.attendanceRate}%
              </div>
            </div>
          </div>

          {weeklyData.some((d) => d.Present > 0 || d.Absent > 0) ? (
            <div style={{ width: '100%', height: '240px' }}>
              <ResponsiveContainer width="100%" height={240}>
                {chartView === 'headcount' ? (
                  <BarChart data={weeklyData} margin={{ top: 10, right: 15, left: -20, bottom: 5 }} barGap={6}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" opacity={0.7} />
                    <XAxis dataKey="name" fontSize={12} stroke="#64748B" tickLine={false} />
                    <YAxis fontSize={12} stroke="#64748B" allowDecimals={false} tickLine={false} />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const item = payload[0].payload;
                          return (
                            <div style={{ backgroundColor: '#0F172A', color: '#FFFFFF', padding: '10px 14px', borderRadius: '10px', fontSize: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.2)' }}>
                              <div style={{ fontWeight: '700', marginBottom: '6px', borderBottom: '1px solid rgba(255,255,255,0.15)', paddingBottom: '4px' }}>
                                {item.name} ({item.fullDate})
                              </div>
                              <div style={{ color: '#34D399', fontWeight: '600' }}>Present: {item.Present} employees</div>
                              <div style={{ color: '#CBD5E1', marginTop: '2px' }}>Absent: {item.Absent} employees</div>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Bar dataKey="Present" fill="#10B981" radius={[4, 4, 0, 0]} maxBarSize={28} />
                    <Bar dataKey="Absent" fill="#94A3B8" radius={[4, 4, 0, 0]} maxBarSize={28} />
                  </BarChart>
                ) : (
                  <AreaChart data={weeklyData} margin={{ top: 10, right: 15, left: -20, bottom: 5 }}>
                    <defs>
                      <linearGradient id="rateGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0284C7" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#0284C7" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" opacity={0.7} />
                    <XAxis dataKey="name" fontSize={12} stroke="#64748B" tickLine={false} />
                    <YAxis fontSize={12} stroke="#64748B" unit="%" tickLine={false} domain={[0, 100]} />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const item = payload[0].payload;
                          return (
                            <div style={{ backgroundColor: '#0F172A', color: '#FFFFFF', padding: '10px 14px', borderRadius: '10px', fontSize: '12px' }}>
                              <div style={{ fontWeight: '700', marginBottom: '4px' }}>{item.name} ({item.fullDate})</div>
                              <div style={{ color: '#38BDF8', fontWeight: '600' }}>Attendance Rate: {item.Rate}%</div>
                              <div style={{ color: '#94A3B8', fontSize: '11px', marginTop: '2px' }}>{item.Present} of {stats.totalEmployees} Present</div>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Area type="monotone" dataKey="Rate" stroke="#0284C7" strokeWidth={2.5} fillOpacity={1} fill="url(#rateGradient)" />
                  </AreaChart>
                )}
              </ResponsiveContainer>
            </div>
          ) : (
            <div style={{ height: '240px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px' }} className="text-muted-foreground">
              No attendance data recorded for this week yet
            </div>
          )}

          {/* Legend row */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '20px', fontSize: '12px', fontWeight: '600', marginTop: '14px', paddingTop: '10px', borderTop: '1px solid rgba(229, 231, 235, 0.7)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#10B981' }} />
              <span className="text-muted-foreground">Present Staff</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#94A3B8' }} />
              <span className="text-muted-foreground">Absent / Off</span>
            </div>
          </div>
        </Card>

        {/* Card Right: Leave Distribution (Side-by-Side Donut & Breakdown) */}
        <Card className="p-6 border border-border/80 shadow-xs rounded-2xl bg-card">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '14px',
              paddingBottom: '12px',
              borderBottom: '1px solid rgba(229, 231, 235, 0.7)',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <PieChartIcon className="h-4 w-4 text-primary" />
                <h3 style={{ fontSize: '15px', fontWeight: '700', margin: 0 }} className="text-foreground">
                  Leave Distribution
                </h3>
              </div>
              <p style={{ fontSize: '12px', margin: '2px 0 0 0' }} className="text-muted-foreground">
                Categorical breakdown of employee requested time off
              </p>
            </div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: '28px',
                padding: '0 10px',
                borderRadius: '8px',
                fontSize: '11px',
                fontWeight: '700',
                backgroundColor: '#FFFFFF',
                border: '1px solid #E2E8F0',
                color: '#0F172A',
                boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
                whiteSpace: 'nowrap',
              }}
              className="dark:bg-card dark:border-border dark:text-foreground"
            >
              <span style={{ color: '#0284C7', marginRight: '4px', fontWeight: '800' }}>
                {totalLeaveRequests}
              </span>
              <span>Total</span>
            </div>
          </div>

          {leaveDistribution.length > 0 ? (
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '16px',
                  minHeight: '235px',
                }}
              >
                {/* Donut Chart with Center Metric (Left) */}
                <div style={{ position: 'relative', width: '200px', height: '200px', flexShrink: 0, margin: '0 auto' }}>
                  <ResponsiveContainer width={200} height={200}>
                    <PieChart>
                      <Pie
                        data={leaveDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={52}
                        outerRadius={78}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {leaveDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} stroke="transparent" />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value: any, name: any) => [`${value} requests`, name]}
                        contentStyle={{
                          backgroundColor: '#0F172A',
                          color: '#FFFFFF',
                          borderRadius: '10px',
                          border: '1px solid #334155',
                          fontSize: '12px',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>

                  {/* Donut Center Display */}
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      pointerEvents: 'none',
                      textAlign: 'center',
                    }}
                  >
                    <span style={{ fontSize: '26px', fontWeight: '800', lineHeight: 1 }} className="text-foreground">
                      {totalLeaveRequests}
                    </span>
                    <span style={{ fontSize: '10px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: '3px' }} className="text-muted-foreground">
                      Leaves
                    </span>
                  </div>
                </div>

                {/* Categorical List with Progress Bars (Right) */}
                <div
                  style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                    backgroundColor: 'rgba(248, 250, 252, 0.8)',
                    padding: '14px',
                    borderRadius: '14px',
                    border: '1px solid #E2E8F0',
                    maxHeight: '235px',
                    overflowY: 'auto',
                  }}
                  className="dark:bg-muted/30 dark:border-border/60"
                >
                  {leaveDistribution.map((item, index) => (
                    <div key={index} style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '12px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                          <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: item.color, flexShrink: 0 }} />
                          <span style={{ fontWeight: '600' }} className="text-foreground truncate">
                            {item.name}
                          </span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <span style={{ fontWeight: '700' }} className="text-foreground">{item.value}</span>
                          <span style={{ fontSize: '11px' }} className="text-muted-foreground">({item.percentage}%)</span>
                        </div>
                      </div>
                      <div style={{ width: '100%', height: '5px', backgroundColor: '#E2E8F0', borderRadius: '9999px', overflow: 'hidden' }}>
                        <div
                          style={{
                            height: '100%',
                            width: `${item.percentage || 10}%`,
                            backgroundColor: item.color,
                            borderRadius: '9999px',
                            transition: 'width 0.4s ease',
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bottom footer text */}
              <div
                style={{
                  fontSize: '11px',
                  textAlign: 'center',
                  marginTop: '14px',
                  paddingTop: '10px',
                  borderTop: '1px solid rgba(229, 231, 235, 0.7)',
                }}
                className="text-muted-foreground"
              >
                Total active leave records in workforce database: <strong className="text-foreground">{totalLeaveRequests}</strong>
              </div>
            </div>
          ) : (
            <div style={{ height: '240px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px' }} className="text-muted-foreground">
              No leave requests found in database
            </div>
          )}
        </Card>
      </div>

      {/* 5. System Health & Quick Action Status Strip */}
      <div className="dashboard-status-strip">
        {/* Terminal Status */}
        <Card className="p-4 border border-border/80 shadow-xs rounded-xl bg-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '10px',
                  backgroundColor: 'rgba(2, 132, 199, 0.12)',
                  color: '#0284C7',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Cpu className="h-5 w-5" />
              </div>
              <div>
                <h4 style={{ fontSize: '13px', fontWeight: '700', margin: 0 }} className="text-foreground">
                  Biometric Terminals
                </h4>
                <p style={{ fontSize: '11px', margin: '2px 0 0 0' }} className="text-muted-foreground">
                  Facial AI & terminal gateway
                </p>
              </div>
            </div>
            <span
              style={{
                fontSize: '11px',
                fontWeight: '700',
                padding: '3px 8px',
                borderRadius: '6px',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                color: '#059669',
                border: '1px solid rgba(16, 185, 129, 0.25)',
              }}
            >
              Synced
            </span>
          </div>
        </Card>

        {/* Policy Compliance */}
        <Card className="p-4 border border-border/80 shadow-xs rounded-xl bg-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '10px',
                  backgroundColor: 'rgba(16, 185, 129, 0.12)',
                  color: '#10B981',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h4 style={{ fontSize: '13px', fontWeight: '700', margin: 0 }} className="text-foreground">
                  Compliance & Policy
                </h4>
                <p style={{ fontSize: '11px', margin: '2px 0 0 0' }} className="text-muted-foreground">
                  Company attendance & leave guidelines
                </p>
              </div>
            </div>
            <span
              style={{
                fontSize: '11px',
                fontWeight: '700',
                padding: '3px 8px',
                borderRadius: '6px',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                color: '#059669',
                border: '1px solid rgba(16, 185, 129, 0.25)',
              }}
            >
              100% Pass
            </span>
          </div>
        </Card>

        {/* Quick Shortcuts */}
        <Card className="p-4 border border-border/80 shadow-xs rounded-xl bg-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '10px',
                  backgroundColor: 'rgba(139, 92, 246, 0.12)',
                  color: '#8B5CF6',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Layers className="h-5 w-5" />
              </div>
              <div>
                <h4 style={{ fontSize: '13px', fontWeight: '700', margin: 0 }} className="text-foreground">
                  Quick Shortcuts
                </h4>
                <p style={{ fontSize: '11px', margin: '2px 0 0 0' }} className="text-muted-foreground">
                  Fast access management actions
                </p>
              </div>
            </div>
            <span
              style={{
                fontSize: '11px',
                fontWeight: '700',
                padding: '3px 8px',
                borderRadius: '6px',
                backgroundColor: 'rgba(2, 132, 199, 0.1)',
                color: '#0284C7',
                border: '1px solid rgba(2, 132, 199, 0.25)',
              }}
            >
              Active
            </span>
          </div>
        </Card>
      </div>

      {/* 6. Recent Activities Row */}
      <Card className="p-6 border border-border/80 shadow-xs rounded-2xl bg-card">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '16px',
            paddingBottom: '12px',
            borderBottom: '1px solid rgba(229, 231, 235, 0.7)',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <div>
            <h3 style={{ fontSize: '15px', fontWeight: '700', margin: 0 }} className="text-foreground">
              Recent Activities
            </h3>
            <p style={{ fontSize: '12px', margin: '2px 0 0 0' }} className="text-muted-foreground">
              Real-time biometric attendance and leave workflow updates
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {/* Filter Tabs */}
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                height: '28px',
                backgroundColor: '#F1F5F9',
                borderRadius: '8px',
                padding: '2px',
                border: '1px solid #E2E8F0',
              }}
              className="dark:bg-muted dark:border-border"
            >
              {(['all', 'attendance', 'leave'] as const).map((filter) => (
                <button
                  key={filter}
                  onClick={() => setActivityFilter(filter)}
                  style={{
                    height: '22px',
                    padding: '0 10px',
                    fontSize: '11px',
                    fontWeight: '700',
                    textTransform: 'capitalize',
                    borderRadius: '6px',
                    border: 'none',
                    cursor: 'pointer',
                    backgroundColor: activityFilter === filter ? '#FFFFFF' : 'transparent',
                    color: activityFilter === filter ? '#0F172A' : '#64748B',
                    boxShadow: activityFilter === filter ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
                    transition: 'all 0.15s ease',
                    display: 'inline-flex',
                    alignItems: 'center',
                  }}
                >
                  {filter}
                </button>
              ))}
            </div>

            {/* Aligned Badge with matching 28px height & 8px radius */}
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: '28px',
                padding: '0 10px',
                borderRadius: '8px',
                fontSize: '11px',
                fontWeight: '700',
                backgroundColor: '#FFFFFF',
                border: '1px solid #E2E8F0',
                color: '#0F172A',
                boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
                whiteSpace: 'nowrap',
              }}
              className="dark:bg-card dark:border-border dark:text-foreground"
            >
              <span style={{ color: '#0284C7', marginRight: '4px', fontWeight: '800' }}>
                {filteredActivities.length}
              </span>
              <span>{filteredActivities.length === 1 ? 'Log' : 'Logs'}</span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {filteredActivities.length > 0 ? (
            filteredActivities.map((activity) => (
              <div
                key={activity.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 14px',
                  borderRadius: '12px',
                  border: '1px solid rgba(229, 231, 235, 0.6)',
                  backgroundColor: '#FFFFFF',
                  transition: 'background-color 0.2s',
                }}
                className="hover:bg-muted/40 dark:bg-card/60 dark:border-border/60"
              >
                <div style={{ display: 'flex', alignItems: 'center', minWidth: 0, flex: 1 }}>
                  <div
                    style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: '50%',
                      backgroundColor: activity.type === 'attendance' ? '#0D2B52' : '#F59E0B',
                      color: '#FFFFFF',
                      fontSize: '12px',
                      fontWeight: '700',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      marginRight: '12px',
                    }}
                  >
                    {activity.user
                      .split(' ')
                      .map((n: string) => n[0])
                      .join('')
                      .toUpperCase()
                      .slice(0, 2)}
                  </div>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <p style={{ fontSize: '13px', fontWeight: '700', margin: 0 }} className="text-foreground truncate">
                      {activity.user}
                    </p>
                    <p style={{ fontSize: '12px', margin: '2px 0 0 0' }} className="text-muted-foreground truncate">
                      {activity.action}
                    </p>
                  </div>
                </div>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: '600',
                    padding: '4px 10px',
                    borderRadius: '6px',
                    backgroundColor: '#F3F4F6',
                    border: '1px solid #E5E7EB',
                    whiteSpace: 'nowrap',
                    marginLeft: '12px',
                  }}
                  className="text-muted-foreground dark:bg-muted dark:border-border"
                >
                  {activity.time}
                </span>
              </div>
            ))
          ) : (
            <p style={{ fontSize: '13px', textAlign: 'center', padding: '24px 0', margin: 0 }} className="text-muted-foreground">
              No activities found for this filter.
            </p>
          )}
        </div>
      </Card>
    </div>
  );
}