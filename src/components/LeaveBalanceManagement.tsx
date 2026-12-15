import React, { useEffect, useMemo, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';
import { CalendarCheck, Edit, Search, Users, CalendarDays, CheckCircle2 } from 'lucide-react';
import { MorphingInfinity } from './ui/morphing-infinity';
import { toast } from 'sonner';
import { getEmployees, getLeaveRequests, updateEmployee } from '../services/api';

interface EmployeeLeaveRow {
  _id: string;
  id?: string;
  name: string;
  email: string;
  employeeCode?: string;
  department?: string;
  position?: string;
  role?: string;
  casualLeaveBalance?: number;
  sickLeaveBalance?: number;
  paidLeaveBalance?: number;
}

export function LeaveBalanceManagement() {
  const [employees, setEmployees] = useState<EmployeeLeaveRow[]>([]);
  const [leaveRequests, setLeaveRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedEmpId, setSelectedEmpId] = useState<string>('');
  const [clInput, setClInput] = useState('6');
  const [slInput, setSlInput] = useState('6');
  const [plInput, setPlInput] = useState('6');
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [emps, leaves] = await Promise.all([
        getEmployees(),
        getLeaveRequests().catch(() => []),
      ]);
      let nonSuperAdminEmps = (Array.isArray(emps) ? emps : []).filter(
        (e: EmployeeLeaveRow) => (e.role || '').toLowerCase() !== 'superadmin'
      );
      try {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
          const parsedUser = JSON.parse(storedUser);
          if (parsedUser?.role === 'hr' || parsedUser?.role === 'admin') {
            const allowed = Array.isArray(parsedUser.assignedCompanies) && parsedUser.assignedCompanies.length > 0
              ? parsedUser.assignedCompanies.map((c: string) => String(c).trim().toLowerCase()).filter(Boolean)
              : [String(parsedUser.companyName || 'Whiteswan TV News').trim().toLowerCase()];
            nonSuperAdminEmps = nonSuperAdminEmps.filter((e: any) =>
              allowed.includes(String(e.companyName || 'Whiteswan TV News').trim().toLowerCase())
            );
          }
        }
        const selectedComp = String(localStorage.getItem('selectedCompany') || 'all').trim().toLowerCase();
        if (selectedComp && selectedComp !== 'all') {
          nonSuperAdminEmps = nonSuperAdminEmps.filter((e: any) =>
            String(e.companyName || 'Whiteswan TV News').trim().toLowerCase() === selectedComp
          );
        }
      } catch {}
      setEmployees(nonSuperAdminEmps);
      setLeaveRequests(Array.isArray(leaves) ? leaves : []);
    } catch (err: any) {
      toast.error(err?.message || 'Failed to load leave balances');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const getLeaveDaysCount = (l: any) => {
    const lt = (l.leaveType || l.type || '').toLowerCase();
    if (lt.includes('half')) return 0.5;
    if (typeof l.days === 'number' && l.days > 0) return l.days;
    if (typeof l.duration === 'number' && l.duration > 0) return l.duration;
    if (l.startDate && l.endDate) {
      const s = new Date(l.startDate);
      const e = new Date(l.endDate);
      if (!isNaN(s.getTime()) && !isNaN(e.getTime())) {
        const diff = Math.round((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24)) + 1;
        if (diff > 0) return diff;
      }
    }
    return 1;
  };

  const getTakenCounts = (empId: string) => {
    const now = new Date();
    const currentMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const approved = leaveRequests.filter((l: any) => {
      const lid = String(l.employeeId?._id || l.employeeId || '');
      if (lid !== String(empId) || l.status !== 'Approved') return false;
      const rawDate = String(l.startDate || l.date || l.createdAt || '').split('T')[0];
      return rawDate.startsWith(currentMonthKey);
    });
    const clTaken = approved.filter((l: any) => (l.leaveType || '').toLowerCase().includes('casual')).reduce((acc, l) => acc + getLeaveDaysCount(l), 0);
    const slTaken = approved.filter((l: any) => (l.leaveType || '').toLowerCase().includes('sick')).reduce((acc, l) => acc + getLeaveDaysCount(l), 0);
    const plTaken = approved.filter((l: any) => (l.leaveType || '').toLowerCase().includes('paid')).reduce((acc, l) => acc + getLeaveDaysCount(l), 0);
    return { clTaken, slTaken, plTaken };
  };

  const filteredEmployees = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return employees;
    return employees.filter((e) =>
      (e.name || '').toLowerCase().includes(q) ||
      (e.email || '').toLowerCase().includes(q) ||
      (e.department || '').toLowerCase().includes(q) ||
      (e.employeeCode || '').toLowerCase().includes(q)
    );
  }, [employees, searchTerm]);

  const summaryStats = useMemo(() => {
    let totalQuota = 0;
    let totalRemaining = 0;
    for (const emp of employees) {
      const id = emp._id || emp.id || '';
      const clQ = Number(emp.casualLeaveBalance ?? 6);
      const slQ = Number(emp.sickLeaveBalance ?? 6);
      const plQ = Number(emp.paidLeaveBalance ?? 6);
      const { clTaken, slTaken, plTaken } = getTakenCounts(id);
      totalQuota += clQ + slQ + plQ;
      totalRemaining += Math.max(0, clQ - clTaken) + Math.max(0, slQ - slTaken) + Math.max(0, plQ - plTaken);
    }
    return { totalQuota, totalRemaining };
  }, [employees, leaveRequests]);

  const openEditForEmployee = (emp: EmployeeLeaveRow) => {
    const id = emp._id || emp.id || '';
    setSelectedEmpId(id);
    setClInput(String(emp.casualLeaveBalance ?? 6));
    setSlInput(String(emp.sickLeaveBalance ?? 6));
    setPlInput(String(emp.paidLeaveBalance ?? 6));
    setEditModalOpen(true);
  };

  const handleSelectedEmpChange = (id: string) => {
    setSelectedEmpId(id);
    const emp = employees.find((e) => (e._id || e.id) === id);
    if (emp) {
      setClInput(String(emp.casualLeaveBalance ?? 6));
      setSlInput(String(emp.sickLeaveBalance ?? 6));
      setPlInput(String(emp.paidLeaveBalance ?? 6));
    }
  };

  const handleSave = async () => {
    if (!selectedEmpId) {
      toast.error('Please select an employee');
      return;
    }
    setSaving(true);
    try {
      const casualLeaveBalance = Math.max(0, Number(clInput) || 0);
      const sickLeaveBalance = Math.max(0, Number(slInput) || 0);
      const paidLeaveBalance = Math.max(0, Number(plInput) || 0);

      await updateEmployee(selectedEmpId, {
        casualLeaveBalance,
        sickLeaveBalance,
        paidLeaveBalance,
      });

      setEmployees((prev) =>
        prev.map((e) =>
          (e._id || e.id) === selectedEmpId
            ? { ...e, casualLeaveBalance, sickLeaveBalance, paidLeaveBalance }
            : e
        )
      );
      toast.success('Leave balance updated successfully');
      setEditModalOpen(false);
    } catch (err: any) {
      toast.error(err?.message || 'Failed to update leave balance');
    } finally {
      setSaving(false);
    }
  };

  const selectedEmp = employees.find((e) => (e._id || e.id) === selectedEmpId);

  return (
    <div className="p-6 pt-8 space-y-6">
      {/* Classic Header */}
      <div className="pb-4 border-b border-border">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground flex items-center gap-2.5">
          <CalendarCheck className="h-6 w-6 text-foreground" />
          Leave Balance Management
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Configure annual Casual (CL), Sick (SL), and Paid (PL) leave quotas per employee.
        </p>
      </div>

      {/* Classic KPI Summary Strip - 3 Boxes in Single Row */}
      <div
        className="grid grid-cols-3 gap-4"
        style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '16px' }}
      >
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Eligible Employees</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tabular-nums">{employees.length}</div>
            <p className="text-xs text-muted-foreground mt-0.5">Active staff on leave policy</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Allocated Days</CardTitle>
            <CalendarDays className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tabular-nums">{Number.isInteger(summaryStats.totalQuota) ? summaryStats.totalQuota : Number(summaryStats.totalQuota.toFixed(1))}</div>
            <p className="text-xs text-muted-foreground mt-0.5">Combined CL, SL & PL quota</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Remaining Balance</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tabular-nums">{Number.isInteger(summaryStats.totalRemaining) ? summaryStats.totalRemaining : Number(summaryStats.totalRemaining.toFixed(1))}</div>
            <p className="text-xs text-muted-foreground mt-0.5">Available leave days across team</p>
          </CardContent>
        </Card>
      </div>

      {/* Classic Directory Table Card */}
      <Card>
        <CardHeader className="pb-4">
          <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px', width: '100%' }}>
            <div style={{ minWidth: '220px' }}>
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                Employee Leave Quotas
                <Badge variant="secondary" className="font-medium tabular-nums">
                  {filteredEmployees.length}
                </Badge>
              </CardTitle>
              <CardDescription className="mt-1">
                Remaining days for {new Date().toLocaleString('default', { month: 'long', year: 'numeric' })} (Remaining / Monthly Quota).
              </CardDescription>
            </div>
            <div
              className="relative flex items-center"
              style={{ width: '280px', maxWidth: '100%', flexShrink: 0 }}
            >
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none z-10" />
              <Input
                placeholder="Search name, email, department..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 w-full"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-2 text-sm text-muted-foreground">
              <MorphingInfinity className="h-7 w-7 text-primary" />
              <span>Loading employees...</span>
            </div>
          ) : filteredEmployees.length === 0 ? (
            <div className="py-12 text-center text-sm text-muted-foreground">No matching employees found.</div>
          ) : (
            <div className="rounded-md border border-border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40">
                    <TableHead className="font-semibold">Employee</TableHead>
                    <TableHead className="font-semibold">Department</TableHead>
                    <TableHead className="text-center font-semibold">Casual (CL)</TableHead>
                    <TableHead className="text-center font-semibold">Sick (SL)</TableHead>
                    <TableHead className="text-center font-semibold">Paid (PL)</TableHead>
                    <TableHead className="text-center font-semibold">Total Left</TableHead>
                    <TableHead className="text-right font-semibold">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredEmployees.map((emp) => {
                    const id = emp._id || emp.id || '';
                    const clQuota = Number(emp.casualLeaveBalance ?? 6);
                    const slQuota = Number(emp.sickLeaveBalance ?? 6);
                    const plQuota = Number(emp.paidLeaveBalance ?? 6);
                    const { clTaken, slTaken, plTaken } = getTakenCounts(id);
                    const clLeft = Math.max(0, clQuota - clTaken);
                    const slLeft = Math.max(0, slQuota - slTaken);
                    const plLeft = Math.max(0, plQuota - plTaken);
                    const totalLeft = clLeft + slLeft + plLeft;

                    return (
                      <TableRow key={id}>
                        <TableCell>
                          <div className="font-medium text-foreground">{emp.name}</div>
                          <div className="text-xs text-muted-foreground">{emp.email}</div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm text-foreground">{emp.department || '-'}</div>
                          <div className="text-xs text-muted-foreground">{emp.position || '-'}</div>
                        </TableCell>
                        <TableCell className="text-center tabular-nums font-medium">
                          {clLeft} / {clQuota}
                        </TableCell>
                        <TableCell className="text-center tabular-nums font-medium">
                          {slLeft} / {slQuota}
                        </TableCell>
                        <TableCell className="text-center tabular-nums font-medium">
                          {plLeft} / {plQuota}
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge variant="outline" className="tabular-nums font-semibold">
                            {totalLeft} Days
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            className="gap-1.5 cursor-pointer"
                            onClick={() => openEditForEmployee(emp)}
                          >
                            <Edit className="h-3.5 w-3.5" />
                            Edit
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={editModalOpen} onOpenChange={setEditModalOpen}>
        <DialogContent
          style={{
            width: 'min(92vw, 480px)',
            maxWidth: '480px',
            padding: 0,
            overflow: 'hidden',
          }}
          className="rounded-2xl shadow-2xl border border-border bg-background overflow-hidden"
        >
          <DialogHeader className="p-6 pb-4 border-b border-border bg-muted/30">
            <DialogTitle className="text-lg font-bold">Edit Employee Leave Balance</DialogTitle>
            <DialogDescription>
              Set annual Casual (CL), Sick (SL), and Paid (PL) leave days for the selected employee.
            </DialogDescription>
          </DialogHeader>

          <div className="p-6 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="leave-emp-select">Employee</Label>
              <select
                id="leave-emp-select"
                value={selectedEmpId}
                onChange={(e) => handleSelectedEmpChange(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {employees.map((emp) => {
                  const id = emp._id || emp.id || '';
                  return (
                    <option key={id} value={id}>
                      {emp.name} ({emp.department || 'Staff'})
                    </option>
                  );
                })}
              </select>
            </div>

            {selectedEmp && (
              <div className="text-xs text-muted-foreground bg-muted/40 rounded-md px-3 py-2 border border-border">
                {selectedEmp.email} • {selectedEmp.position || 'Employee'}
              </div>
            )}

            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="cl-balance">Casual (CL)</Label>
                <Input
                  id="cl-balance"
                  type="number"
                  min="0"
                  step="0.5"
                  value={clInput}
                  onChange={(e) => setClInput(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="sl-balance">Sick (SL)</Label>
                <Input
                  id="sl-balance"
                  type="number"
                  min="0"
                  step="0.5"
                  value={slInput}
                  onChange={(e) => setSlInput(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pl-balance">Paid (PL)</Label>
                <Input
                  id="pl-balance"
                  type="number"
                  min="0"
                  step="0.5"
                  value={plInput}
                  onChange={(e) => setPlInput(e.target.value)}
                />
              </div>
            </div>
          </div>

          <DialogFooter className="p-6 pt-4 border-t border-border bg-muted/20 flex flex-row justify-end gap-2">
            <Button variant="outline" onClick={() => setEditModalOpen(false)} disabled={saving} className="cursor-pointer">
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={saving} className="cursor-pointer">
              {saving ? 'Saving...' : 'Save Leave Balance'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
