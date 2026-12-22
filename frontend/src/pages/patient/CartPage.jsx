import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ShoppingCart } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useOrders } from '../../hooks/useOrders';
import { formatINR } from '../../utils/currency';
import { PageHeader } from '../../components/common/PageHeader';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/Tabs';
import { DosageFormIcon } from '../../components/common/DosageFormIcon';
import { QuantityStepper } from '../../components/shop/QuantityStepper';

const shopLink =
  'inline-flex h-11 items-center rounded-lg bg-teal-700 px-5 text-base font-semibold text-white hover:bg-teal-800';

export const CartPage = () => {
  const { items, total, clearCart, setQuantity } = useCart();
  const { placeOrder, loading } = useOrders();
  const [placed, setPlaced] = useState(null);

  const handlePlaceOrder = async () => {
    try {
      const order = await placeOrder({
        items: items.map((i) => ({ medicationId: i.id, drugName: i.name, price: i.price, quantity: i.quantity })),
      });
      setPlaced({ number: order?.orderNumber, total: order?.totalAmount ?? total });
      clearCart();
    } catch {
      // useOrders has already shown the error; the cart is kept
    }
  };

  if (placed) {
    return (
      <div className="mx-auto max-w-lg rounded-xl border border-slate-200 bg-white p-8 text-center">
        <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
        <h1 className="mt-4 text-2xl font-bold text-slate-900">Order placed</h1>
        <p className="mt-2 text-base text-slate-600">
          {placed.number && <>Order {placed.number}. </>}Total {formatINR(placed.total)}.
        </p>
        <Link to="/medicine-shopping" className={`${shopLink} mt-6`}>
          Continue shopping
        </Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState
        icon={ShoppingCart}
        title="Your cart is empty"
        description="Medicines you add will appear here."
        action={<Link to="/medicine-shopping" className={shopLink}>Browse medicines</Link>}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Your cart" description="Your genes are checked once more when you place the order." />
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
        <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
          {items.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center gap-4 p-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-slate-100">
                <DosageFormIcon form={item.dosageForm} />
              </div>
              <div className="min-w-[10rem] flex-1">
                <p className="text-base font-semibold text-slate-900">
                  {item.name} {item.strength}
                </p>
                <p className="text-sm text-slate-600">{item.packSize}</p>
                <button
                  type="button"
                  onClick={() => setQuantity(item.id, 0)}
                  className="mt-1 text-sm font-medium text-rose-700 hover:underline"
                >
                  Remove
                </button>
              </div>
              <QuantityStepper id={item.id} name={item.name} />
              <p className="w-24 text-right text-lg font-bold tabular-nums text-slate-900">
                {formatINR(item.price * item.quantity)}
              </p>
            </li>
          ))}
        </ul>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-baseline justify-between">
            <h2 className="text-base font-semibold text-slate-900">Total</h2>
            <p className="text-2xl font-bold tabular-nums text-slate-900">{formatINR(total)}</p>
          </div>
          <Button size="lg" className="mt-5 w-full" loading={loading} onClick={handlePlaceOrder}>
            Place order
          </Button>
        </div>
      </div>
    </div>
  );
};
