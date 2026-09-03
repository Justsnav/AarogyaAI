import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Calendar, UserCheck, Clock, FileText, CheckCircle2 } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input, Select } from '../../components/common/Input';

export const AppointmentsPage = () => {
  const [searchParams] = useSearchParams();
  const initialSpecialist = searchParams.get('specialist') || 'Pharmacogeneticist';

  const [specialist, setSpecialist] = useState(initialSpecialist);
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('Morning (9AM - 12PM)');
  const [reason, setReason] = useState('Discuss alternative medications or genetic test results...');
  const [submitted, setSubmitted] = useState(false);
  const { showToast } = useToast();

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    showToast('Consultation request submitted successfully!', 'success');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-teal-50 text-teal-600 border border-teal-100">
            <Calendar className="w-7 h-7" />
          </div>
          Clinical Consultation Booking
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          Schedule a personalized session with a certified clinical pharmacogeneticist or cardiologist.
        </p>
      </div>

      <Card className="shadow-lg">
        <CardContent className="p-6 sm:p-8">
          {submitted ? (
            <div className="text-center py-10 space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900">Consultation Requested!</h3>
              <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                Your request for a <strong>{specialist}</strong> has been logged. Our clinical coordinator will confirm your appointment shortly.
              </p>
              <Button variant="outline" onClick={() => setSubmitted(false)}>
                Book Another Session
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <Input
                label="Required Specialist Type"
                value={specialist}
                onChange={(e) => setSpecialist(e.target.value)}
                placeholder="e.g. Cardiologist, Pharmacogeneticist"
                helperText="AI automatically pre-filled this based on your safety shield review."
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <Input
                  label="Preferred Date"
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />

                <Select
                  label="Time Preference"
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                >
                  <option>Morning (9AM - 12PM)</option>
                  <option>Afternoon (1PM - 4PM)</option>
                  <option>Evening (5PM - 8PM)</option>
                </Select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Reason for Visit & Clinical Notes
                </label>
                <textarea
                  rows={4}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 p-3.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
                />
              </div>

              <Button type="submit" variant="primary" size="lg" className="w-full shadow-md" icon={Calendar}>
                Confirm Booking Request
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
