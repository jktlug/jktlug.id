import { getCollection, type CollectionEntry } from 'astro:content';
import type { Language } from './site';

export type Meetup = CollectionEntry<'meetups'>;
export type MeetupTranslation = CollectionEntry<'meetupTranslations'>;

export interface MeetupMedia {
  src: string;
  caption: string;
  kind: 'image' | 'video';
}

const meetupMedia = import.meta.glob<string>(
  './content/meetups/*/media/*.{avif,jpeg,jpg,png,webp,mp4,webm}',
  { eager: true, query: '?url', import: 'default' },
);

const videoExtension = /\.(mp4|webm)$/i;

function formatMediaCaption(filename: string) {
  const cleaned = filename
    .replace(/^\d+[.\-_]\s*/, '')
    .replace(/\.[^.]+$/, '')
    .replace(/[-_]+/g, ' ')
    .trim();

  return cleaned ? cleaned[0].toUpperCase() + cleaned.slice(1) : filename;
}

export function getMeetupMedia(meetupId: string, captions?: Record<string, string>): MeetupMedia[] {
  const directory = `./content/meetups/${meetupId}/media/`;

  return Object.entries(meetupMedia)
    .filter(([path]) => path.startsWith(directory))
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([path, src]) => {
      const filename = path.slice(directory.length);
      return {
        src,
        caption: captions?.[filename] ?? formatMediaCaption(filename),
        kind: videoExtension.test(path) ? 'video' : 'image',
      };
    });
}

export async function getMeetups() {
  const [meetups, translations] = await Promise.all([
    getCollection('meetups'),
    getCollection('meetupTranslations'),
  ]);
  const translationsById = new Map(translations.map((entry) => [entry.id, entry]));

  return meetups.map((meetup) => {
    const translation = translationsById.get(meetup.id);
    if (!translation) throw new Error(`Missing Indonesian Markdown for meetup ${meetup.id}`);

    return {
      meetup,
      translation,
      start: Date.parse(meetup.data.start),
      end: Date.parse(meetup.data.end),
    };
  });
}

export function meetupDate(start: string, language: Language) {
  return new Intl.DateTimeFormat(language === 'id' ? 'id-ID' : 'en-GB', {
    dateStyle: 'long',
    timeZone: 'Asia/Jakarta',
  }).format(new Date(start));
}

export function meetupTime(start: string, end: string, language: Language) {
  const locale = language === 'id' ? 'id-ID' : 'en-GB';
  const startDate = new Date(start);
  const endDate = new Date(end);
  const differentDays = meetupDate(start, language) !== meetupDate(end, language);
  const formatter = new Intl.DateTimeFormat(locale, {
    timeStyle: 'short',
    dateStyle: differentDays ? 'medium' : undefined,
    timeZone: 'Asia/Jakarta',
  });

  return `${formatter.formatRange(startDate, endDate)} WIB`;
}
