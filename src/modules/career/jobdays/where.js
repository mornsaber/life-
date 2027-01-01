/** Country groups the job-days tables gate on. */
export const EU = ['FR', 'DE', 'IT', 'ES', 'NL', 'BE', 'IE', 'PT', 'AT', 'SE', 'FI', 'DK', 'PL', 'CZ', 'GR', 'HU', 'RO', 'BG', 'SK', 'SI', 'HR', 'LT', 'LV', 'EE', 'LU', 'MT', 'CY'];
/** Where the GDPR (2018) reached: the EU, the EEA and Britain's copy of it. */
export const GDPR = [...EU, 'GB', 'NO', 'IS'];
export const ANGLO = ['US', 'GB', 'CA', 'AU', 'NZ', 'IE'];
export const NA = ['US', 'CA'];
export const WEST_AFRICA = ['GH', 'NG', 'SN', 'CI', 'ML', 'BF', 'TG', 'BJ', 'SL', 'LR', 'GM', 'GN', 'NE', 'CM'];
export const EAST_AFRICA = ['KE', 'UG', 'TZ', 'RW', 'ET', 'SO', 'SS', 'SD', 'MW', 'ZM'];
export const SOUTH_AFRICA = ['ZA', 'ZW', 'BW', 'NA', 'LS', 'SZ', 'MZ', 'MW', 'ZM'];
export const AFRICA = [...new Set([...WEST_AFRICA, ...EAST_AFRICA, ...SOUTH_AFRICA, 'EG', 'MA', 'DZ', 'TN', 'LY', 'AO', 'CD', 'CG', 'GA', 'MG'])];
export const SOUTH_ASIA = ['IN', 'PK', 'BD', 'LK', 'NP'];
export const EAST_ASIA = ['CN', 'JP', 'KR', 'TW', 'HK'];
export const SE_ASIA = ['ID', 'PH', 'VN', 'TH', 'MY', 'SG', 'MM', 'KH', 'LA'];
export const LATAM = ['MX', 'BR', 'AR', 'CL', 'PE', 'CO', 'VE', 'EC', 'BO', 'GT', 'CU', 'UY', 'PY', 'DO', 'HN', 'SV', 'NI', 'CR', 'PA'];
export const SOVIET = ['RU', 'UA', 'BY', 'KZ', 'UZ', 'GE', 'AM', 'AZ', 'LT', 'LV', 'EE', 'MD', 'KG', 'TJ', 'TM'];
export const EAST_BLOC = ['PL', 'CZ', 'SK', 'HU', 'RO', 'BG', 'DD'];
