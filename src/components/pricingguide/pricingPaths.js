// Shared option data for the pricing guide page: selector, panels and quote form.
export const PATHS = [
  { value: 'website', label: 'A website', need: 'Website redesign' },
  { value: 'retainer', label: 'A marketing team', need: 'Marketing retainer' },
  { value: 'cold_email', label: 'Cold email outreach', need: 'Cold email' },
  { value: 'not_sure', label: 'Not sure yet', need: 'Not sure yet' },
];

export const NEEDS = PATHS.map((p) => p.need);

export const needForPath = (path) => PATHS.find((p) => p.value === path)?.need || '';

export const scrollToQuote = () => {
  document.getElementById('quote')?.scrollIntoView({ behavior: 'smooth' });
};