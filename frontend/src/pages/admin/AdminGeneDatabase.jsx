import React, { useState } from 'react';
import { Database, Search } from 'lucide-react';
import { genomicService } from '../../services/genomicService';
import { medicationService } from '../../services/medicationService';
import { useFetch } from '../../hooks/useFetch';
import { PageHeader } from '../../components/common/PageHeader';
import { Input } from '../../components/common/Input';
import { Badge } from '../../components/common/Badge';
import { EmptyState, LoadingSkeleton } from '../../components/common/Tabs';

const loadGenes = async () => {
  const [genes, medicines] = await Promise.all([genomicService.getPharmacogenes(), medicationService.getMedications()]);
  const linked = (medicines.data || []).filter((m) => m.primaryGenes?.length > 0);
  const details = await Promise.all(linked.map((m) => medicationService.getMedicationById(m._id)));
  const rules = details.flatMap((res) => res.data?.interactions || []);

  return (genes.data || []).map((gene) => ({
    ...gene,
    rules: rules.filter((r) => r.gene === gene.symbol),
    medicines: linked.filter((m) => m.primaryGenes.includes(gene.symbol)).map((m) => m.name),
  }));
};

export const AdminGeneDatabase = () => {
  const { data: genes, loading, error } = useFetch(loadGenes, []);
  const [search, setSearch] = useState('');
  const query = search.trim().toLowerCase();
  const visible = genes.filter((g) => [g.symbol, g.name, ...g.medicines].some((text) => text?.toLowerCase().includes(query)));

  return (
    <div className="space-y-6">
      <PageHeader title="Gene database" description="The genes we check, the medicines they affect, and the CPIC rule used for each." />
      <div className="max-w-md">
        <Input
          icon={Search}
          aria-label="Search genes"
          placeholder="Search gene or medicine"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <LoadingSkeleton count={4} height="h-32" />
      ) : visible.length === 0 ? (
        <EmptyState icon={Database} title={error ? 'Genes could not be loaded' : 'No genes found'} description={error || 'Try another gene or medicine name.'} />
      ) : (
        <div className="grid items-start gap-4 lg:grid-cols-2">
          {visible.map((gene) => (
            <article key={gene._id} className="rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="text-xl font-bold text-slate-900">{gene.symbol}</h2>
              <p className="text-sm text-slate-600">
                {gene.name}, chromosome {gene.chromosome}
              </p>
              <p className="mt-3 text-base leading-relaxed text-slate-700">{gene.description}</p>
              <p className="mt-3 text-base text-slate-900">
                <span className="font-semibold">Medicines:</span> {gene.medicines.join(', ') || 'None in the catalogue'}
              </p>

              {gene.rules.map((rule) => (
                <div key={rule._id} className="mt-4 border-t border-slate-200 pt-4">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-base font-semibold text-slate-900">{rule.drugName} rule</h3>
                    <Badge variant={rule.riskLevel?.toLowerCase()}>{rule.riskLevel} risk</Badge>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{rule.dosingRecommendation}</p>
                </div>
              ))}
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
