import React from 'react';
import { Minus, Plus } from 'lucide-react';
import { useCart } from '../../context/CartContext';

export const QuantityStepper = ({ id, name }) => {
  const { items, setQuantity, maxQuantity } = useCart();
  const quantity = items.find((i) => i.id === id)?.quantity || 0;
  const button =
    'flex h-10 w-10 items-center justify-center text-teal-800 hover:bg-teal-50 disabled:text-slate-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600';

  return (
    <div className="inline-flex items-center overflow-hidden rounded-lg border border-teal-700">
      <button type="button" className={button} aria-label={`Remove one ${name}`} onClick={() => setQuantity(id, quantity - 1)}>
        <Minus className="h-4 w-4" />
      </button>
      <span className="w-8 text-center text-base font-semibold tabular-nums text-slate-900">{quantity}</span>
      <button
        type="button"
        className={button}
        aria-label={`Add one ${name}`}
        disabled={quantity >= maxQuantity}
        onClick={() => setQuantity(id, quantity + 1)}
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
};
