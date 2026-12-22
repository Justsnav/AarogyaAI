const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });

export const formatINR = (amount) => (Number.isFinite(amount) ? inr.format(amount) : 'Price unavailable');
