import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, FileText, ShieldAlert, Stethoscope, ArrowRight, Dna, Activity } from 'lucide-react';
import { doctorService } from '../../services/doctorService';
import { useAuth } from '../../hooks/useAuth';
import { HeroBanner } from '../../components/common/HeroBanner';
import { GenotypeSummary } from '../../components/common/GenotypeSummary';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';

export const DoctorDashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const res = await doctorService.getDashboard();
      setData(res.data);
    } catch (err) {
      console.warn('Failed to load doctor dashboard:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const stats = data?.stats || { totalPatients: 1, totalPrescriptions: 1, flaggedPrescriptions: 1 };
  const recentAnalyses = data?.recentAnalyses || [];

  return (
    <div className="space-y-8 animate-fade-in">
      <HeroBanner
        title={user?.name || 'Doctor'}
        description="Review genomic submissions and issue prescriptions that are checked against each patient's genes."
      >
        <Link to="/doctor/prescriptions/new">
          <Button variant="secondary" size="lg" icon={Stethoscope}>
            Write a prescription
          </Button>
        </Link>
      </HeroBanner>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <Card hover>
          <CardContent className="p-6">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold uppercase text-slate-500">Active Patients</span>
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
            </div>
            <p className="text-3xl font-black text-slate-900 mt-2">{stats.totalPatients}</p>
          </CardContent>
        </Card>

        <Card hover>
          <CardContent className="p-6">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold uppercase text-slate-500">Issued Prescriptions</span>
              <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
            </div>
            <p className="text-3xl font-black text-slate-900 mt-2">{stats.totalPrescriptions}</p>
          </CardContent>
        </Card>

        <Card hover>
          <CardContent className="p-6">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold uppercase text-slate-500">Gene risk warnings</span>
              <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                <ShieldAlert className="w-5 h-5" />
              </div>
            </div>
            <p className="text-3xl font-black text-rose-600 mt-2">{stats.flaggedPrescriptions}</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Genomic Patient Panel */}
      <Card>
        <CardHeader
          title="Recent DNA files"
          subtitle="Ready for your review"
          action={
            <Link to="/doctor/patients">
              <Button variant="outline" size="sm" icon={ArrowRight}>
                View All Patients
              </Button>
            </Link>
          }
        />
        <CardContent className="p-6">
          {recentAnalyses.length > 0 ? (
            <div className="space-y-3">
              {recentAnalyses.map((item) => (
                <div key={item._id} className="p-4 rounded-xl border border-slate-200 bg-white flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-teal-50 text-teal-600">
                      <Dna className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-slate-900">{item.patient?.name || 'Patient'}</h4>
                      <GenotypeSummary summary={item.genotypeSummary} className="mt-1.5" />
                    </div>
                  </div>
                  <Badge variant="neutral" size="sm">
                    {item.variantsCount} variants read
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400 text-center py-6">No recent submissions pending review.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
