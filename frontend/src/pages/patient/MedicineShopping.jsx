import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Pill } from 'lucide-react';
import { useMedicines } from '../../hooks/useMedicines';
import { CATEGORIES, getCategory } from '../../utils/categories';
import { PageHeader } from '../../components/common/PageHeader';
import { EmptyState, LoadingSkeleton } from '../../components/common/Tabs';
import { MedicineGrid } from '../../components/shop/MedicineGrid';

export const MedicineShopping = () => {
  const { medicines, loading, error } = useMedicines();
  const [params] = useSearchParams();
  const category = params.get('category') || '';
  const query = (params.get('q') || '').trim().toLowerCase();

  const visible = medicines.filter(
    (m) =>
      (!category || m.category === category) &&
      [m.name, m.genericName, m.description, getCategory(m.category).label, ...(m.primaryGenes || [])].some((text) =>
        text?.toLowerCase().includes(query)
      )
  );

  const title = query ? `Results for "${params.get('q').trim()}"` : category ? getCategory(category).label : 'All medicines';
  const filters = [{ id: '', label: 'All' }, ...CATEGORIES];

  return (
    <div className="space-y-6">
      <PageHeader title={title} description="Approximate MRP per pack. Each medicine is checked against your genes when you add it." />

      <nav aria-label="Health conditions" className="flex flex-wrap gap-2">
        {filters.map(({ id, label }) => {
          const active = !query && id === category;
          return (
            <Link
              key={label}
              to={id ? `/medicine-shopping?category=${encodeURIComponent(id)}` : '/medicine-shopping'}
              aria-current={active ? 'page' : undefined}
              className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                active ? 'border-teal-700 bg-teal-700 text-white' : 'border-slate-300 bg-white text-slate-700 hover:border-teal-700 hover:text-teal-800'
              }`}
            >
              {label}
            </Link>
          );
        })}
      </nav>

      {loading ? (
        <LoadingSkeleton count={3} height="h-48" />
      ) : visible.length > 0 ? (
        <MedicineGrid medicines={visible} />
      ) : (
        <EmptyState
          icon={Pill}
          title={error ? 'Medicines could not be loaded' : 'No medicines found'}
          description={error || 'Check the spelling, or pick a health condition above.'}
        />
      )}
    </div>
  );
};
