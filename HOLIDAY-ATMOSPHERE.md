# MIA Smart Holiday Atmosphere

## Deployment model
- Static client-side module; no server, paid API, cookie, or visitor-IP lookup.
- Loaded through the existing shared `assets/member-nav.js` file, which is already included by the site's catalogue, account/cart pages, and generated product detail pages.
- Country inference is best-effort from browser language and IANA time zone. It is not IP geolocation and may classify VPN users or travelers imperfectly. Visitors not identified as China or US receive a restrained global New Year theme only.
- Respects `prefers-reduced-motion`; decorative layer has no pointer events and does not intercept commerce controls.

## Included themes
China: New Year, Spring Festival, Qingming, Labour Day, Dragon Boat Festival, Mid-Autumn Festival, National Day (2026 and 2027 official holiday windows).
US: New Year, Valentine's Day, Easter, Memorial Day, Independence Day, Labor Day, Halloween, Thanksgiving, Black Friday, Cyber Monday, Christmas (calculated annually).

China's 2027 official public-holiday ranges are based on the State Council notice. US federal dates are calculated for recurring observances; commercial events are included as seasonal marketing themes, not claims of federal holidays.

## Preview
Append one of:
- `?mia-holiday-preview=christmas&mia-holiday-country=US`
- `?mia-holiday-preview=lunar-new-year&mia-holiday-country=CN`
- `?mia-holiday-preview=independence&mia-holiday-country=US`
- `?mia-holiday-preview=default` (no event)

Preview only changes the local browser view; it does not change the site's stored configuration.

## Maintenance
Chinese lunar-calendar holiday dates are explicitly maintained per year. Add the next year's official State Council dates to the `cn` table in `assets/holiday-atmosphere.js` after publication. US recurring federal dates are computed in code.