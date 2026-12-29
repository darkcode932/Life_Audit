import type { Locale } from "@/types/audit";

export interface CurrencyOption {
  code: string;
  symbol: string;
  name: string;
  priority: boolean;
}

export const PRIORITY_CURRENCY_CODES = ["XOF", "XAF", "EUR", "USD"] as const;

const SYMBOL_OVERRIDES: Record<string, string> = {
  XOF: "F CFA",
  XAF: "F CFA",
  EUR: "€",
  USD: "$",
  GBP: "£",
  CAD: "CA$",
  CHF: "CHF",
  JPY: "¥",
  CNY: "¥",
  NGN: "₦",
  GHS: "₵",
  MAD: "MAD",
  TND: "DT",
  DZD: "DA",
  ZAR: "R",
  KES: "KSh",
  BRL: "R$",
  INR: "₹",
  AED: "AED",
  SAR: "SAR",
  AUD: "A$",
  NZD: "NZ$",
  MXN: "MX$",
  KRW: "₩",
  TRY: "₺",
  SEK: "kr",
  NOK: "kr",
  DKK: "kr",
  PLN: "zł",
  HTG: "G",
  MUR: "Rs",
  CDF: "FC",
  GNF: "FG",
  RWF: "FRw",
  MGA: "Ar",
};

const PRIORITY_NAMES: Record<string, Record<Locale, string>> = {
  XOF: {
    fr: "Franc CFA (BCEAO · Afrique de l'Ouest)",
    en: "CFA Franc (BCEAO · West Africa)",
  },
  XAF: {
    fr: "Franc CFA (BEAC · Afrique Centrale)",
    en: "CFA Franc (BEAC · Central Africa)",
  },
  EUR: { fr: "Euro", en: "Euro" },
  USD: { fr: "Dollar américain", en: "US Dollar" },
};

// Comprehensive ISO 4217 fallback if Intl.supportedValuesOf is unavailable
const FALLBACK_ISO_CURRENCIES = [
  "AED","AFN","ALL","AMD","ANG","AOA","ARS","AUD","AWG","AZN","BAM","BBD","BDT","BGN","BHD","BIF","BMD","BND","BOB","BRL","BSD","BTN","BWP","BYN","BZD",
  "CAD","CDF","CHF","CLP","CNY","COP","CRC","CUP","CVE","CZK","DJF","DKK","DOP","DZD","EGP","ERN","ETB","EUR","FJD","FKP","GBP","GEL","GHS","GIP","GMD",
  "GNF","GTQ","GYD","HKD","HNL","HTG","HUF","IDR","ILS","INR","IQD","IRR","ISK","JMD","JOD","JPY","KES","KGS","KHR","KMF","KPW","KRW","KWD","KYD","KZT",
  "LAK","LBP","LKR","LRD","LSL","LYD","MAD","MDL","MGA","MKD","MMK","MNT","MOP","MRU","MUR","MVR","MWK","MXN","MYR","MZN","NAD","NGN","NIO","NOK","NPR",
  "NZD","OMR","PAB","PEN","PGK","PHP","PKR","PLN","PYG","QAR","RON","RSD","RUB","RWF","SAR","SBD","SCR","SDG","SEK","SGD","SHP","SLE","SOS","SRD","SSP",
  "STN","SYP","SZL","THB","TJS","TMT","TND","TOP","TRY","TTD","TWD","TZS","UAH","UGX","USD","UYU","UZS","VES","VND","VUV","WST","XAF","XCD","XOF","XPF",
  "YER","ZAR","ZMW","ZWL",
];

function getAllIsoCodes(): string[] {
  try {
    const fn = (Intl as unknown as { supportedValuesOf?: (key: string) => string[] }).supportedValuesOf;
    if (typeof fn === "function") {
      const codes = fn("currency");
      if (Array.isArray(codes) && codes.length > 50) {
        return Array.from(new Set([...PRIORITY_CURRENCY_CODES, ...codes]));
      }
    }
  } catch {
    // fallback below
  }
  return Array.from(new Set([...PRIORITY_CURRENCY_CODES, ...FALLBACK_ISO_CURRENCIES]));
}

export function formatCurrencySymbol(code: string): string {
  const upper = code.trim().toUpperCase();
  if (SYMBOL_OVERRIDES[upper]) return SYMBOL_OVERRIDES[upper];
  try {
    const parts = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: upper,
      currencyDisplay: "narrowSymbol",
    }).formatToParts(0);
    const sym = parts.find((p) => p.type === "currency")?.value;
    return sym || upper;
  } catch {
    return upper;
  }
}

export function getWorldCurrencies(locale: Locale): CurrencyOption[] {
  const codes = getAllIsoCodes();
  let displayNames: Intl.DisplayNames | null = null;
  try {
    displayNames = new Intl.DisplayNames([locale === "fr" ? "fr-FR" : "en-US"], { type: "currency" });
  } catch {
    displayNames = null;
  }

  const prioritySet = new Set<string>(PRIORITY_CURRENCY_CODES);
  const priorityItems: CurrencyOption[] = PRIORITY_CURRENCY_CODES.map((code) => ({
    code,
    symbol: formatCurrencySymbol(code),
    name: PRIORITY_NAMES[code][locale],
    priority: true,
  }));

  const rest: CurrencyOption[] = codes
    .filter((c) => !prioritySet.has(c))
    .map((code) => {
      let name = code;
      try {
        name = displayNames?.of(code) || code;
      } catch {
        name = code;
      }
      return {
        code,
        symbol: formatCurrencySymbol(code),
        name,
        priority: false,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name, locale));

  return [...priorityItems, ...rest];
}

export function getDefaultFinancialIncrements(currencyCode: string): number[] {
  const upper = currencyCode.toUpperCase();
  if (upper === "XOF" || upper === "XAF" || upper === "GNF" || upper === "MGA" || upper === "CDF" || upper === "RWF" || upper === "NGN" || upper === "KRW" || upper === "JPY") {
    return [25000, 50000, 100000];
  }
  return [50, 100, 500];
}
