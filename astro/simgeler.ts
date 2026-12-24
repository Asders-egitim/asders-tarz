// Paketin simge takımı: Lucide (ISC; lisans metni yanında, LUCIDE-LISANS.txt) çizimlerinden yalnız gerekenler,
// 24×24'lük kutuda yol (`d`) olarak. Çalışma zamanı bağımlılığı yoktur; rect, circle ve line şekilleri yola
// çevrildi. Yeni simge eklemeden önce docs/TASARIM-DILI.md "Simge" bölümüne bakın: sözsüz simge olmaz (tek istisna tema düğmesi).
export const SIMGELER = {
  // printer
  yazici: [
    'M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2',
    'M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6',
    'M7 14h10a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1z',
  ],
  // smartphone
  telefon: ['M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z', 'M12 18h.01'],
  // monitor
  bilgisayar: ['M4 3h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z', 'M8 21h8', 'M12 17v4'],
  // lock
  kilit: ['M5 11h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2z', 'M7 11V7a5 5 0 0 1 10 0v4'],
  // calendar
  takvim: ['M8 2v3', 'M16 2v3', 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z', 'M3 9h18'],
  // mail
  posta: ['m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7', 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z'],
  // download
  indir: ['M12 15V3', 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', 'm7 10 5 5 5-5'],
  // zoom-in
  buyut: ['M3 11a8 8 0 1 0 16 0a8 8 0 1 0-16 0', 'M21 21l-4.35-4.35', 'M11 8v6', 'M8 11h6'],
  // check
  onay: ['M20 6 9 17l-5-5'],
  // info
  bilgi: ['M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0', 'M12 16v-4', 'M12 8h.01'],
  // external-link
  'dis-baglanti': ['M15 3h6v6', 'M10 14 21 3', 'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6'],
  // chevron-down (açılır liste)
  ok: ['m6 9 6 6 6-6'],
  // sun (açık renk)
  gunes: [
    'M8 12a4 4 0 1 0 8 0a4 4 0 1 0-8 0',
    'M12 2v2',
    'M12 20v2',
    'm4.93 4.93 1.41 1.41',
    'm17.66 17.66 1.41 1.41',
    'M2 12h2',
    'M20 12h2',
    'm6.34 17.66-1.41 1.41',
    'm19.07 4.93-1.41 1.41',
  ],
  // moon (koyu renk)
  ay: ['M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z'],
} as const;

export type SimgeAdi = keyof typeof SIMGELER;
