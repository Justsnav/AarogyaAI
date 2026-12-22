import React, { useState } from 'react';
import { History } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { useFetch } from '../../hooks/useFetch';
import { formatINR } from '../../utils/currency';
import { formatDateTime } from '../../utils/date';
import { PageHeader } from '../../components/common/PageHeader';
import { FilterPills } from '../../components/common/FilterPills';
import { Badge } from '../../components/common/Badge';
import { EmptyState, LoadingSkeleton } from '../../components/common/Tabs';
import { Table, TableCell, TableRow } from '../../components/common/Table';

const LIMIT = 200;

const ACTIONS = {
  USER_LOGIN: 'Signed in',
  USER_REGISTER: 'Created an account',
  PROFILE_UPDATE: 'Updated profile',
  VCF_UPLOAD_ANALYZED: 'Uploaded a DNA file',
  SAFETY_EVALUATION: 'Checked a medicine',
  ML_ADR_PREDICTION: 'Ran a risk prediction',
  ORDER_PLACED: 'Placed an order',
  PRESCRIPTION_CREATED: 'Wrote a prescription',
  REPORT_GENERATED: 'Created a report',
};

const STATUSES = {
  SUCCESS: { label: 'Done', variant: 'safe' },
  WARNING: { label: 'Warning', variant: 'warning' },
  FAILURE: { label: 'Failed', variant: 'critical' },
  SECURITY_BLOCK: { label: 'Blocked', variant: 'critical' },
};

const FILTERS = [
  { id: 'all', label: 'All', actions: null },
  { id: 'accounts', label: 'Accounts', actions: ['USER_LOGIN', 'USER_REGISTER', 'PROFILE_UPDATE'] },
  { id: 'checks', label: 'Medicine checks', actions: ['SAFETY_EVALUATION', 'ML_ADR_PREDICTION'] },
  { id: 'orders', label: 'Orders and prescriptions', actions: ['ORDER_PLACED', 'PRESCRIPTION_CREATED'] },
  { id: 'dna', label: 'DNA and reports', actions: ['VCF_UPLOAD_ANALYZED', 'REPORT_GENERATED'] },
];

const describe = ({ details = {} }) =>
  [details.drug || details.medication || details.fileName, Number.isFinite(details.totalAmount) && formatINR(details.totalAmount)]
    .filter(Boolean)
    .join(', ');

export const AdminAuditLogs = () => {
  const { data: logs, loading, error } = useFetch(
    () => adminService.getAuditLogs({ limit: LIMIT }).then((res) => res.data || []),
    []
  );
  const [filter, setFilter] = useState('all');
  const { actions } = FILTERS.find((f) => f.id === filter);
  const visible = actions ? logs.filter((log) => actions.includes(log.action)) : logs;

  return (
    <div className="space-y-6">
      <PageHeader title="Audit trail" description={`Who did what, newest first. Shows the latest ${LIMIT} entries.`} />
      <FilterPills label="Activity type" options={FILTERS} value={filter} onChange={setFilter} />

      {loading ? (
        <LoadingSkeleton count={6} height="h-14" />
      ) : visible.length === 0 ? (
        <EmptyState icon={History} title={error ? 'Activity could not be loaded' : 'No activity of this type'} description={error || 'Pick another type above.'} />
      ) : (
        <Table headers={['Time', 'Person', 'Activity', 'Result']}>
          {visible.map((log) => {
            const status = STATUSES[log.status] || { label: log.status, variant: 'neutral' };
            const detail = describe(log);
            return (
              <TableRow key={log._id}>
                <TableCell>{formatDateTime(log.createdAt)}</TableCell>
                <TableCell>
                  <p className="font-semibold text-slate-900">{log.user?.name || log.userEmail || 'Guest'}</p>
                  {log.user?.email && <p className="text-sm text-slate-600">{log.user.email}</p>}
                </TableCell>
                <TableCell>
                  <p className="text-slate-900">{ACTIONS[log.action] || log.action}</p>
                  {detail && <p className="text-sm text-slate-600">{detail}</p>}
                </TableCell>
                <TableCell>
                  <Badge variant={status.variant}>{status.label}</Badge>
                </TableCell>
              </TableRow>
            );
          })}
        </Table>
      )}
    </div>
  );
};
