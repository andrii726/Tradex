export interface Asset {
  symbol: string;
  name: string;
  category: 'Forex' | 'Indices' | 'Commodities' | 'Metals';
}

export const ASSETS: Asset[] = [
  // Forex
  { symbol: 'EUR/USD', name: 'Euro / US Dollar', category: 'Forex' },
  { symbol: 'GBP/USD', name: 'Pound / US Dollar', category: 'Forex' },
  { symbol: 'USD/JPY', name: 'US Dollar / Yen', category: 'Forex' },
  { symbol: 'AUD/USD', name: 'Aussie / US Dollar', category: 'Forex' },
  { symbol: 'USD/CAD', name: 'US Dollar / Loonie', category: 'Forex' },
  { symbol: 'USD/CHF', name: 'US Dollar / Swiss Franc', category: 'Forex' },
  { symbol: 'NZD/USD', name: 'Kiwi / US Dollar', category: 'Forex' },
  { symbol: 'EUR/GBP', name: 'Euro / Pound', category: 'Forex' },
  { symbol: 'EUR/JPY', name: 'Euro / Yen', category: 'Forex' },
  { symbol: 'GBP/JPY', name: 'Pound / Yen', category: 'Forex' },

  // Indices
  { symbol: 'NAS100', name: 'Nasdaq 100', category: 'Indices' },
  { symbol: 'SPX500', name: 'S&P 500', category: 'Indices' },
  { symbol: 'US30', name: 'Dow Jones 30', category: 'Indices' },
  { symbol: 'GER40', name: 'DAX 40', category: 'Indices' },
  { symbol: 'UK100', name: 'FTSE 100', category: 'Indices' },

  // Commodities
  { symbol: 'USOIL', name: 'WTI Crude Oil', category: 'Commodities' },
  { symbol: 'UKOIL', name: 'Brent Crude Oil', category: 'Commodities' },
  { symbol: 'NATGAS', name: 'Natural Gas', category: 'Commodities' },

  // Metals
  { symbol: 'XAU/USD', name: 'Gold / US Dollar', category: 'Metals' },
  { symbol: 'XAG/USD', name: 'Silver / US Dollar', category: 'Metals' },
  { symbol: 'XPT/USD', name: 'Platinum / US Dollar', category: 'Metals' },
];

export const ASSET_CATEGORIES = ['Forex', 'Indices', 'Commodities', 'Metals'] as const;
