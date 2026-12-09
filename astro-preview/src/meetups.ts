import { getCollection, type CollectionEntry } from 'astro:content';
import type { Language } from './site';

export type Meetup = CollectionEntry<'meetups'>;
export type MeetupTranslation = CollectionEntry<'meetupTranslations'>;

const meetupPhotos = import.meta.glob<string>(
  './content/meetups/*/photos/*.{avif,jpeg,jpg,png,webp}',
  { eager: true, query: '?url', import: 'default' },
);

export function getMeetupPhotos(meetupId: string) {
  const directory = `./content/meetups/${meetupId}/photos/`;

  return Object.entries(meetupPhotos)
    .filter(([path]) => path.startsWith(directory))
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([path, src]) => ({ src, caption: path.slice(directory.length) }));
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
