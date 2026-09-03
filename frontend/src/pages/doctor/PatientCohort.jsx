import React from 'react';
import { Users, Dna, FileText } from 'lucide-react';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Table, TableRow, TableCell } from '../../components/common/Table';

export const PatientCohort = () => {
  const sampleCohort = [
    { name: 'Aarav Sharma', email: 'patient@aarogya.ai', genotype: 'CYP2C19 *2/*2, CYP2D6 *4/*4', risk: 'Critical', status: 'High Risk' },
    { name: 'Rohan Mehta', email: 'rohan@example.com', genotype: 'CYP2C9 *1/*3, VKORC1 -1639A/A', risk: 'High', status: 'Warfarin Sensitivity' },
    { name: 'Sunita Patel', email: 'sunita@example.com', genotype: 'SLCO1B1 *5/*5', risk: 'Medium', status: 'Statin Myopathy Risk' },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-teal-50 text-teal-600 border border-teal-100">
            <Users className="w-7 h-7" />
          </div>
          Patient Cohort Directory
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          Monitor your assigned patient population and their active pharmacogenomic risk flags.
        </p>
      </div>

      <Card>
        <CardContent className="p-0 sm:p-6">
          <Table headers={['Patient Name', 'Genotype Profile Summary', 'Risk Category', 'Action']}>
            {sampleCohort.map((p, i) => (
              <TableRow key={i}>
                <TableCell>
                  <div className="font-bold text-slate-900">{p.name}</div>
                  <div className="text-xs text-slate-400">{p.email}</div>
                </TableCell>
                <TableCell className="font-mono text-xs text-teal-800 font-semibold">{p.genotype}</TableCell>
                <TableCell>
                  <Badge variant={p.risk.toLowerCase()} size="sm">
                    {p.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  <span className="text-xs font-bold text-teal-700 hover:underline cursor-pointer">
                    View Clinical Record
                  </span>
                </TableCell>
              </TableRow>
            ))}
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};
