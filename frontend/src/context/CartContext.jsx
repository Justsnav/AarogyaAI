import React, { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';

const CartContext = createContext(null);
const MAX_QUANTITY = 10;

const readCart = (key) => {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
};

const CartStore = ({ storageKey, children }) => {
  const [items, setItems] = useState(() => readCart(storageKey));

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(items));
  }, [storageKey, items]);

  const addItem = (med) =>
    setItems((prev) =>
      prev.some((i) => i.id === med._id)
        ? prev
        : [
            ...prev,
            {
              id: med._id,
              name: med.name,
              strength: med.standardStrength,
              packSize: med.packSize,
              dosageForm: med.dosageForm,
              price: med.price,
              quantity: 1,
            },
          ]
    );

  // A quantity of zero removes the medicine.
  const setQuantity = (id, quantity) =>
    setItems((prev) =>
      quantity < 1
        ? prev.filter((i) => i.id !== id)
        : prev.map((i) => (i.id === id ? { ...i, quantity: Math.min(quantity, MAX_QUANTITY) } : i))
    );

  const value = {
    items,
    addItem,
    setQuantity,
    clearCart: () => setItems([]),
    count: items.reduce((sum, i) => sum + i.quantity, 0),
    total: items.reduce((sum, i) => sum + i.price * i.quantity, 0),
    maxQuantity: MAX_QUANTITY,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

// Each signed-in user keeps a separate cart on this device.
export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const storageKey = `aarogya_cart_${user?._id || user?.id || 'guest'}`;
  return (
    <CartStore key={storageKey} storageKey={storageKey}>
      {children}
    </CartStore>
  );
};

export const useCart = () => useContext(CartContext);
