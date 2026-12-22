import React, { useState } from 'react';
import { Search, Users } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { useAuth } from '../../hooks/useAuth';
import { useFetch } from '../../hooks/useFetch';
import { useToast } from '../../context/ToastContext';
import { formatDateTime } from '../../utils/date';
import { PageHeader } from '../../components/common/PageHeader';
import { FilterPills } from '../../components/common/FilterPills';
import { Input } from '../../components/common/Input';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { EmptyState, LoadingSkeleton } from '../../components/common/Tabs';
import { Table, TableCell, TableRow } from '../../components/common/Table';

const ROLES = [
  { id: '', label: 'All' },
  { id: 'PATIENT', label: 'Patients' },
  { id: 'DOCTOR', label: 'Doctors' },
  { id: 'ADMIN', label: 'Admins' },
];
const ROLE_NAMES = { PATIENT: 'Patient', DOCTOR: 'Doctor', ADMIN: 'Admin' };

export const AdminUsers = () => {
  const { user: me } = useAuth();
  const { showToast } = useToast();
  const { data: users, setData: setUsers, loading, error } = useFetch(
    () => adminService.getUsers().then((res) => res.data || []),
    []
  );
  const [role, setRole] = useState('');
  const [search, setSearch] = useState('');
  const [savingId, setSavingId] = useState(null);

  const query = search.trim().toLowerCase();
  const visible = users.filter(
    (u) => (!role || u.role === role) && [u.name, u.email, u.phone].some((text) => text?.toLowerCase().includes(query))
  );

  const toggleActive = async (user) => {
    const isActive = !user.isActive;
    setSavingId(user._id);
    try {
      await adminService.updateUser(user._id, { isActive });
      setUsers((prev) => prev.map((u) => (u._id === user._id ? { ...u, isActive } : u)));
      showToast(`${user.name} is now ${isActive ? 'active' : 'blocked'}.`, 'success');
    } catch (err) {
      showToast(err.message || 'The account could not be updated.', 'error');
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Users" description="Everyone with an account. A blocked user cannot use the app until you unblock them." />
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <FilterPills label="Role" options={ROLES} value={role} onChange={setRole} />
        <div className="w-full lg:max-w-xs">
          <Input
            icon={Search}
            aria-label="Search users"
            placeholder="Search name, email or phone"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <LoadingSkeleton count={5} height="h-14" />
      ) : visible.length === 0 ? (
        <EmptyState icon={Users} title={error ? 'Users could not be loaded' : 'No users found'} description={error || 'Try another name or role.'} />
      ) : (
        <Table headers={['Name', 'Role', 'Phone', 'Last sign-in', 'Status', '']}>
          {visible.map((u) => (
            <TableRow key={u._id}>
              <TableCell>
                <p className="font-semibold text-slate-900">{u.name}</p>
                <p className="text-sm text-slate-600">{u.email}</p>
              </TableCell>
              <TableCell>{ROLE_NAMES[u.role] || u.role}</TableCell>
              <TableCell>{u.phone || 'Not given'}</TableCell>
              <TableCell>{formatDateTime(u.lastLogin)}</TableCell>
              <TableCell>
                <Badge variant={u.isActive ? 'safe' : 'critical'}>{u.isActive ? 'Active' : 'Blocked'}</Badge>
              </TableCell>
              <TableCell className="text-right">
                {u.email === me?.email ? (
                  <span className="text-sm text-slate-500">You</span>
                ) : (
                  <Button variant="outline" size="sm" loading={savingId === u._id} onClick={() => toggleActive(u)}>
                    {u.isActive ? 'Block' : 'Unblock'}
                  </Button>
                )}
              </TableCell>
            </TableRow>
          ))}
        </Table>
      )}
    </div>
  );
};
