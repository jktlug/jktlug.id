export const languages = ['en', 'id'] as const;
export type Language = typeof languages[number];

export const siteName = 'Jakarta Linux Users Group';
export const telegram = 'https://t.me/jktlug';
export const matrix = 'https://matrix.to/#/#JKTLUG.id:matrix.org';

const sourceRevision = '1d742e0ea193ee8303d89cee1bc881d285098842';

export function sitePath(language: Language, section = '') {
  const prefix = language === 'id' ? '/id/' : '/';
  return section ? `${prefix}${section}/` : prefix;
}

export function publicPath(language: Language, section = '') {
  return import.meta.env.BASE_URL.replace(/\/$/, '') + sitePath(language, section);
}

export function wikiSource(page: string, language: Language) {
  const suffix = language === 'id' ? '.id' : '';
  return `https://github.com/jktlug/jktlug.id/blob/${sourceRevision}/wiki/${encodeURIComponent(page)}${suffix}`;
}

export const copy = {
  en: {
    skip: 'Skip to content',
    navigation: 'Main navigation',
    wiki: 'Wiki',
    general: 'General',
    meetings: 'Meetings',
    supporters: 'Supporters',
    about: 'About JKTLUG',
    members: 'Members',
    memberIntro: 'JKTLUG members come from Jakarta and other regions of Indonesia.',
    administrativeMembers: 'Administrative members',
    comingEvents: 'Coming Events',
    moreInfo: 'More info',
    meetingCategory: 'Category: Meetings',
    language: 'Language',
    theme: 'Color theme',
    system: 'System',
    light: 'Light',
    dark: 'Dark',
    archive: 'Meetup archive',
    organization: 'Organization',
    conduct: 'Code of Conduct',
    description: 'We are a community of Linux enthusiasts and open-source supporters in Jakarta and across Indonesia. Our activities and content are in English and Indonesian.',
    telegram: 'Join on Telegram',
    matrix: 'Join on Matrix',
    next: 'Next meetup',
    empty: 'No meetup is scheduled yet.',
    announcements: 'Follow Telegram or Matrix for the next announcement.',
    past: 'Past meetup',
    noPast: 'No past meetups in this preview yet.',
    date: 'Date',
    time: 'Time',
    venue: 'Venue',
    registration: 'Registration',
    register: 'RSVP on Luma',
    eventListing: 'View event on Luma',
    gallery: 'Gallery',
    source: 'Adapted from the JKTLUG wiki',
  },
  id: {
    skip: 'Lewati ke konten',
    navigation: 'Navigasi utama',
    wiki: 'Wiki',
    general: 'Umum',
    meetings: 'Pertemuan',
    supporters: 'Pendukung',
    about: 'Tentang JKTLUG',
    members: 'Anggota',
    memberIntro: 'Anggota JKTLUG berasal dari Jakarta dan wilayah lain di Indonesia.',
    administrativeMembers: 'Anggota administratif',
    comingEvents: 'Acara Mendatang',
    moreInfo: 'Selengkapnya',
    meetingCategory: 'Kategori: Pertemuan',
    language: 'Bahasa',
    theme: 'Tema warna',
    system: 'Sistem',
    light: 'Terang',
    dark: 'Gelap',
    archive: 'Arsip pertemuan',
    organization: 'Organisasi',
    conduct: 'Kode Etik',
    description: 'Kami adalah komunitas penggemar Linux dan pendukung perangkat lunak sumber terbuka di Jakarta dan seluruh Indonesia. Kegiatan dan konten kami tersedia dalam bahasa Indonesia dan Inggris.',
    telegram: 'Gabung di Telegram',
    matrix: 'Gabung di Matrix',
    next: 'Pertemuan berikutnya',
    empty: 'Belum ada jadwal pertemuan.',
    announcements: 'Ikuti Telegram atau Matrix untuk pengumuman selanjutnya.',
    past: 'Pertemuan sebelumnya',
    noPast: 'Belum ada pertemuan sebelumnya dalam pratinjau ini.',
    date: 'Tanggal',
    time: 'Waktu',
    venue: 'Lokasi',
    registration: 'Pendaftaran',
    register: 'Daftar di Luma',
    eventListing: 'Lihat acara di Luma',
    gallery: 'Galeri',
    source: 'Diadaptasi dari wiki JKTLUG',
  },
};
