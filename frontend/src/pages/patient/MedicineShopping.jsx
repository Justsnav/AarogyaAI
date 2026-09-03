import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Pill, Search, ShieldCheck, ShieldAlert, ShoppingBag, Filter, CheckCircle2 } from 'lucide-react';
import { medicationService } from '../../services/medicationService';
import { useMedicationSafety } from '../../hooks/useMedicationSafety';
import { useOrders } from '../../hooks/useOrders';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../context/ToastContext';
import { Card, CardContent } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Badge } from '../../components/common/Badge';
import { SafetyInterceptModal } from '../../components/common/SafetyInterceptModal';

export const MedicineShopping = () => {
  const [medications, setMedications] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  const { profile } = useAuth();
  const { checkingSafety, safetyResult, interceptModalOpen, evaluateMedication, closeInterceptModal } = useMedicationSafety();
  const { placeOrder } = useOrders();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [activeMed, setActiveMed] = useState(null);

  const categories = ['All', 'Cardiology', 'Pain Management', 'Oncology', 'Gastroenterology', 'Immunology', 'Infectious Disease'];

  const FALLBACK_MEDICATIONS = [
    { _id: '1', name: 'Clopidogrel', genericName: 'Clopidogrel Bisulfate', category: 'Cardiology', description: 'Antiplatelet prodrug bioactivated primarily by CYP2C19. Used to prevent stroke and arterial thrombosis.', price: 24.99, primaryGenes: ['CYP2C19'] },
    { _id: '2', name: 'Codeine', genericName: 'Codeine Phosphate', category: 'Pain Management', description: 'Opioid prodrug metabolized by CYP2D6 into active morphine for moderate-to-severe pain.', price: 15.50, primaryGenes: ['CYP2D6'] },
    { _id: '3', name: 'Simvastatin', genericName: 'Simvastatin', category: 'Cardiology', description: 'HMG-CoA reductase inhibitor for cholesterol. Hepatic uptake mediated by SLCO1B1.', price: 32.00, primaryGenes: ['SLCO1B1'] },
    { _id: '4', name: 'Warfarin', genericName: 'Warfarin Sodium', category: 'Cardiology', description: 'Anticoagulant with narrow therapeutic index regulated by CYP2C9 and VKORC1.', price: 18.50, primaryGenes: ['CYP2C9', 'VKORC1'] },
    { _id: '5', name: 'Azathioprine', genericName: 'Azathioprine', category: 'Immunology', description: 'Immunosuppressive prodrug metabolized by TPMT and NUDT15.', price: 45.00, primaryGenes: ['TPMT'] },
    { _id: '6', name: 'Fluorouracil', genericName: '5-Fluorouracil (5-FU)', category: 'Oncology', description: 'Chemotherapy antimetabolite degraded primarily by DPYD.', price: 120.00, primaryGenes: ['DPYD'] },
    { _id: '7', name: 'Omeprazole', genericName: 'Omeprazole Magnesium', category: 'Gastroenterology', description: 'Proton pump inhibitor for GERD and acid reflux, metabolized by CYP2C19.', price: 22.00, primaryGenes: ['CYP2C19'] },
    { _id: '8', name: 'Aspirin', genericName: 'Acetylsalicylic Acid', category: 'Cardiology', description: 'Standard cardioprotective and analgesic agent.', price: 8.99, primaryGenes: [] },
    { _id: '9', name: 'Amoxicillin', genericName: 'Amoxicillin Trihydrate', category: 'Infectious Disease', description: 'Broad-spectrum penicillin antibiotic for bacterial infections.', price: 12.00, primaryGenes: [] },
    { _id: '10', name: 'Metformin', genericName: 'Metformin Hydrochloride', category: 'Endocrinology', description: 'First-line biguanide oral agent for type 2 diabetes.', price: 10.25, primaryGenes: [] },
    { _id: '11', name: 'Lisinopril', genericName: 'Lisinopril', category: 'Cardiology', description: 'ACE inhibitor used to manage blood pressure and heart failure.', price: 18.50, primaryGenes: [] },
    { _id: '12', name: 'Levothyroxine', genericName: 'Levothyroxine Sodium', category: 'Endocrinology', description: 'Synthetic thyroid hormone replacement for hypothyroidism.', price: 14.99, primaryGenes: [] },
    { _id: '13', name: 'Albuterol', genericName: 'Albuterol Sulfate', category: 'Pulmonology', description: 'Inhaled bronchodilator for rapid relief of asthma attacks and COPD.', price: 28.00, primaryGenes: [] },
    { _id: '14', name: 'Tramadol', genericName: 'Tramadol Hydrochloride', category: 'Pain Management', description: 'Centrally acting analgesic requiring CYP2D6 bioactivation.', price: 21.00, primaryGenes: ['CYP2D6'] },
  ];

  useEffect(() => {
    loadMedications();
  }, [selectedCategory, search]);

  const loadMedications = async () => {
    setLoading(true);
    try {
      const res = await medicationService.getMedications({
        category: selectedCategory,
        search,
      });
      if (res.data && res.data.length > 0) {
        setMedications(res.data);
      } else {
        let filtered = FALLBACK_MEDICATIONS;
        if (selectedCategory && selectedCategory !== 'All') {
          filtered = filtered.filter((m) => m.category === selectedCategory);
        }
        if (search) {
          const s = search.toLowerCase();
          filtered = filtered.filter(
            (m) =>
              m.name.toLowerCase().includes(s) ||
              m.genericName.toLowerCase().includes(s) ||
              m.description.toLowerCase().includes(s)
          );
        }
        setMedications(filtered);
      }
    } catch (err) {
      console.warn('Failed to load medications from API, using catalog fallback:', err.message);
      setMedications(FALLBACK_MEDICATIONS);
    } finally {
      setLoading(false);
    }
  };

  const handlePurchaseRequest = async (med) => {
    setActiveMed(med);
    const genotype = profile?.genotypeSummary || 'CYP2C19 *2/*2, CYP2D6 *4/*4, SLCO1B1 *5/*5';

    try {
      const result = await evaluateMedication({
        genotype,
        requestedMedication: med.name,
      });

      if (result.allowPurchase) {
        // Place order directly
        await placeOrder({
          items: [{ medicationId: med._id || med.id, quantity: 1, drugName: med.name, price: med.price }],
        });
      }
    } catch (err) {
      console.warn('Purchase request failed:', err.message);
    }
  };

  const handleBookSpecialistFromModal = (specialistType) => {
    navigate(`/appointments?specialist=${encodeURIComponent(specialistType)}`);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-teal-50 text-teal-600 border border-teal-100">
            <Pill className="w-7 h-7" />
          </div>
          Medicine Catalog & PGx Safety Net
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          Select any medication. Our genomic safety engine verifies compatibility with your genome before checkout.
        </p>
      </div>

      {/* Search & Category Bar */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <Input
              icon={Search}
              placeholder="Search medication by name or gene (e.g., Clopidogrel, Codeine, CYP2D6)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                selectedCategory === cat
                  ? 'bg-teal-600 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Medications Catalog Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {medications.map((med) => (
          <Card key={med._id || med.id} hover className="flex flex-col h-full group">
            <CardContent className="p-6 flex-1 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 group-hover:text-teal-700 transition-colors">
                      {med.name}
                    </h3>
                    <p className="text-xs text-slate-500 font-medium">{med.genericName || med.category}</p>
                  </div>
                  <span className="text-sm font-mono font-bold text-teal-700 bg-teal-50 px-2.5 py-1 rounded-lg border border-teal-100">
                    ${med.price?.toFixed(2) || '19.99'}
                  </span>
                </div>

                <p className="text-xs text-slate-600 mt-3 leading-relaxed line-clamp-3">
                  {med.description}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 space-y-3">
                {med.primaryGenes && med.primaryGenes.length > 0 && (
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-semibold text-slate-400 uppercase">Target Genes:</span>
                    {med.primaryGenes.map((g) => (
                      <span key={g} className="text-xs font-mono font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                        {g}
                      </span>
                    ))}
                  </div>
                )}

                <Button
                  variant="primary"
                  size="md"
                  className="w-full"
                  loading={checkingSafety && activeMed?._id === med._id}
                  onClick={() => handlePurchaseRequest(med)}
                  icon={ShoppingBag}
                >
                  Request Order
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Safety Intercept Modal when genetic conflict detected */}
      <SafetyInterceptModal
        isOpen={interceptModalOpen}
        onClose={closeInterceptModal}
        data={safetyResult}
        onBookSpecialist={handleBookSpecialistFromModal}
      />
    </div>
  );
};
