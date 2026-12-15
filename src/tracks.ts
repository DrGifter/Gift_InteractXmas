import fallbackCover from './asset/Logo.png';

export type Track = {
  id: string;
  title: string;
  src: string;
  cover: string;
};

const audioModules = import.meta.glob('./asset/sound/*.mp3', {
  eager: true,
  import: 'default',
}) as Record<string, string>;

const coverModules = import.meta.glob('./asset/sound/*.{jpg,jpeg,png,webp}', {
  eager: true,
  import: 'default',
}) as Record<string, string>;

function baseName(path: string) {
  const file = path.split('/').pop() ?? path;
  const dot = file.lastIndexOf('.');
  return dot >= 0 ? file.slice(0, dot) : file;
}

const coversByName = new Map<string, string>();
for (const [path, url] of Object.entries(coverModules)) {
  coversByName.set(baseName(path), url);
}

export const TRACKS: Track[] = Object.entries(audioModules)
  .map(([path, src]) => {
    const title = baseName(path);
    return {
      id: title,
      title,
      src,
      cover: coversByName.get(title) ?? fallbackCover,
    };
  })
  .sort((a, b) => {
    if (a.title.includes('Dáng Xink')) return -1;
    if (b.title.includes('Dáng Xink')) return 1;
    return a.title.localeCompare(b.title, 'vi');
  });
