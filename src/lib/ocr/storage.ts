import { del, keys, set } from 'idb-keyval';

export const bundled = ['eng', 'hun'];
export const cachePath = 'vaultpdf';
export const names: Record<string, string> = {
  eng: 'English', hun: 'Hungarian', deu: 'German', fra: 'French', spa: 'Spanish',
  ita: 'Italian', por: 'Portuguese', rus: 'Russian', chi_sim: 'Chinese (Simplified)', jpn: 'Japanese',
};

export async function available() {
  const codes = (await keys<string>()).flatMap(key => {
    const match = /^vaultpdf\/([a-z_]+)\.traineddata$/.exec(key);
    return match ? [match[1]] : [];
  });
  return [...bundled, ...codes];
}

export async function selectedLanguages() {
  const { ocr_settings } = await chrome.storage.local.get('ocr_settings');
  const installed = await available();
  const selected = installed.filter(code => ocr_settings?.selectedLanguages?.includes(code));
  return selected.length ? selected : ['eng'];
}

export async function saveLanguages(selected: string[]) {
  await chrome.storage.local.set({ ocr_settings: { selectedLanguages: selected } });
}

// Tesseract.js reads its local language cache from idb-keyval.
export async function importLanguage(file: File) {
  const code = /^([a-z_]{3,30})\.traineddata(?:\.gz)?$/.exec(file.name)?.[1];
  if (!code || bundled.includes(code)) throw new Error('Choose a new model such as deu.traineddata or fra.traineddata.gz.');
  const stream = file.name.endsWith('.gz') ? file.stream().pipeThrough(new DecompressionStream('gzip')) : file.stream();
  const bytes = new Uint8Array(await new Response(stream).arrayBuffer());
  const view = new DataView(bytes.buffer);
  if (bytes.length < 1024 || view.getInt32(0, true) < 18 || view.getInt32(0, true) > 100 ||
    view.getInt32(4 + 17 * 8, true) < 0) throw new Error('Choose a valid Tesseract LSTM language model.');
  await set(cachePath + '/' + code + '.traineddata', bytes);
  return code;
}

export async function removeLanguage(code: string) {
  await del(cachePath + '/' + code + '.traineddata');
}
