import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { CalendarDays, CheckCircle2, Plus, Save, XCircle } from 'lucide-react';
import { MorphingInfinity } from './ui/morphing-infinity';
import { toast } from 'sonner';
import { getCompanySettings, saveCompanySettings } from '../services/api';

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

export function HolidayManagement() {
  const [holidays, setHolidays] = useState<any[]>(DEFAULT_COMPANY_HOLIDAYS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDate, setNewDate] = useState('');
  const [newType, setNewType] = useState('Company Holiday');

  useEffect(() => {
    getCompanySettings()
      .then((data: any) => {
        if (data && Array.isArray(data.holidays) && data.holidays.length > 0) {
          setHolidays(data.holidays);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const enabledCount = holidays.filter((h) => h.enabled !== false).length;
  const disabledCount = holidays.length - enabledCount;

  const persistHolidays = async (nextList: any[], msg = 'Company holidays saved') => {
    setSaving(true);
    try {
      await saveCompanySettings({ holidays: nextList });
      toast.success(msg);
    } catch (err: any) {
      toast.error(err?.message || 'Failed to save holidays');
    } finally {
      setSaving(false);
    }
  };

  const toggleHoliday = (key: string) => {
    setHolidays((prev) =>
      prev.map((h) =>
        (h.id || `${h.name}-${h.date}`) === key
          ? { ...h, enabled: h.enabled === false }
          : h
      )
    );
  };

  const handleAddHoliday = () => {
    if (!newName.trim() || !newDate) {
      toast.error('Please enter holiday name and date');
      return;
    }
    const d = new Date(`${newDate}T00:00:00`);
    const day = !isNaN(d.getTime()) ? d.toLocaleDateString('en-US', { weekday: 'long' }) : '';
    const next = [
      ...holidays,
      {
        id: String(Date.now()),
        name: newName.trim(),
        date: newDate,
        day,
        type: newType.trim() || 'Company Holiday',
        icon: '🎉',
        enabled: true,
      },
    ];
    setHolidays(next);
    setNewName('');
    setNewDate('');
    toast.success('Holiday added — click Save Changes to apply');
  };

  return (
    <div className="p-6 pt-8 space-y-6">
      {/* Classic Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground flex items-center gap-2.5">
            <CalendarDays className="h-6 w-6 text-foreground" />
            Company Holidays
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Select which holidays are provided to employees across web and mobile.
          </p>
        </div>
        <Button onClick={() => persistHolidays(holidays)} disabled={saving} className="gap-2 shrink-0 cursor-pointer">
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>

      {/* 3 KPI Boxes in Single Row */}
      <div
        className="grid grid-cols-3 gap-4"
        style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '16px' }}
      >
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Listed</CardTitle>
            <CalendarDays className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tabular-nums">{holidays.length}</div>
            <p className="text-xs text-muted-foreground mt-0.5">Configured holidays</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Provided (Selected)</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tabular-nums">{enabledCount}</div>
            <p className="text-xs text-muted-foreground mt-0.5">Active for employees</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Not Provided</CardTitle>
            <XCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tabular-nums">{disabledCount}</div>
            <p className="text-xs text-muted-foreground mt-0.5">Hidden from employees</p>
          </CardContent>
        </Card>
      </div>

      {/* Add Custom Holiday */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">Add Custom Holiday</CardTitle>
          <CardDescription>Add a company-specific holiday to the schedule.</CardDescription>
        </CardHeader>
        <CardContent>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(200px, 2fr) minmax(150px, 1fr) minmax(160px, 1fr) auto',
              gap: '14px',
              alignItems: 'end',
            }}
          >
            <div>
              <Label htmlFor="hol-name" style={{ display: 'block', marginBottom: '6px' }}>Holiday Name</Label>
              <Input
                id="hol-name"
                placeholder="e.g. Company Foundation Day"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                style={{ height: '40px' }}
              />
            </div>
            <div>
              <Label htmlFor="hol-date" style={{ display: 'block', marginBottom: '6px' }}>Date</Label>
              <Input
                id="hol-date"
                type="date"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                style={{ height: '40px' }}
              />
            </div>
            <div>
              <Label htmlFor="hol-type" style={{ display: 'block', marginBottom: '6px' }}>Category</Label>
              <Input
                id="hol-type"
                placeholder="Company Holiday"
                value={newType}
                onChange={(e) => setNewType(e.target.value)}
                style={{ height: '40px' }}
              />
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={handleAddHoliday}
              className="gap-1.5 cursor-pointer"
              style={{ height: '40px', whiteSpace: 'nowrap' }}
            >
              <Plus className="h-4 w-4" />
              Add Holiday
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Holiday Table */}
      <Card>
        <CardHeader className="pb-4">
          <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                Holiday Schedule
                <Badge variant="secondary" className="font-medium tabular-nums">
                  {enabledCount} / {holidays.length} Selected
                </Badge>
              </CardTitle>
              <CardDescription className="mt-1">
                Check the holidays your company provides, then click Save Changes.
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                className="cursor-pointer"
                onClick={() => setHolidays((prev) => prev.map((h) => ({ ...h, enabled: true })))}
              >
                Select All
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="cursor-pointer"
                onClick={() => setHolidays((prev) => prev.map((h) => ({ ...h, enabled: false })))}
              >
                Clear All
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="py-10 flex flex-col items-center justify-center gap-2 text-sm text-muted-foreground">
              <MorphingInfinity className="h-7 w-7 text-primary" />
              <span>Loading holidays...</span>
            </div>
          ) : (
            <div className="rounded-md border border-border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40">
                    <TableHead className="w-16 text-center font-semibold">Provide</TableHead>
                    <TableHead className="font-semibold">Holiday</TableHead>
                    <TableHead className="font-semibold">Date</TableHead>
                    <TableHead className="font-semibold">Day</TableHead>
                    <TableHead className="font-semibold">Type</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {holidays.map((h) => {
                    const key = h.id || `${h.name}-${h.date}`;
                    const isEnabled = h.enabled !== false;
                    return (
                      <TableRow key={key} className={!isEnabled ? 'opacity-55' : ''}>
                        <TableCell className="text-center">
                          <input
                            type="checkbox"
                            checked={isEnabled}
                            onChange={() => toggleHoliday(key)}
                            className="h-4 w-4 accent-primary cursor-pointer"
                          />
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2.5 font-medium text-foreground">
                            <span>{h.icon || '📅'}</span>
                            <span>{h.name}</span>
                          </div>
                        </TableCell>
                        <TableCell className="tabular-nums text-sm">{h.date}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{h.day || '-'}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="font-normal">
                            {h.type || 'Public Holiday'}
                          </Badge>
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
    </div>
  );
}
