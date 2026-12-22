const dateTime = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });

export const formatDateTime = (value) => (value ? dateTime.format(new Date(value)) : 'Never');
