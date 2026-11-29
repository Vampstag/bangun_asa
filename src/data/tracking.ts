/**
 * ID pelacakan iklan dari src/data/content/tracking.json (diisi di admin, menu Pelacakan iklan).
 * Hanya aktif di situs live (bukan saat `npm run dev`) dan hanya bila formatnya benar. Dipakai oleh Analytics.astro
 * (memuat pixel setelah pengunjung setuju) dan Consent.astro (bilah izin cookie, hanya tampil bila ada pixel).
 */
import tracking from './content/tracking.json';

const clean = (v: string | undefined, re: RegExp) => {
  const s = (v ?? '').trim();
  return re.test(s) ? s : '';
};
const live = import.meta.env.PROD;

export const TRACKING = {
  ga4: live ? clean(tracking.ga4_id, /^G-[A-Z0-9]{6,14}$/) : '',
  tiktok: live ? clean(tracking.tiktok_pixel_id, /^[A-Z0-9]{15,30}$/) : '',
  meta: live ? clean(tracking.meta_pixel_id, /^[0-9]{8,20}$/) : '',
};
/** Ada pixel iklan yang memasang cookie: bilah izin tampil dan pixel menunggu persetujuan. */
export const HAS_PIXELS = Boolean(TRACKING.ga4 || TRACKING.tiktok || TRACKING.meta);
