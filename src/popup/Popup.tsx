import { useState } from 'react';
import { ArrowLeft, ArrowUpRight, ChevronRight, FolderOpen, Heart, Image, LockKeyhole, Palette,
  Settings, ShieldCheck, Star, Trash2 } from 'lucide-react';
import { clear, createStore } from 'idb-keyval';
import { Brand } from '@/components/Brand';
import { DocumentArt } from '@/features/pdf/DocumentArt';
import { tools } from '@/features/pdf/tools';
import packageJson from '../../package.json';

const links = [
  { title: 'Privacy policy', icon: ShieldCheck, url: 'https://github.com/opzozi/simple-vaultpdf/blob/main/PRIVACY.md' },
  { title: 'Rate Simple VaultPDF', icon: Star, url: 'https://chromewebstore.google.com/detail/simple-vaultpdf/nefkedjebfockbphoninolplkhgpakoh/reviews' },
  { title: 'Support on PayPal', icon: Heart, url: 'https://www.paypal.com/donate/?hosted_button_id=KSNA8YZWGMDFG' },
  { title: 'Simple Image Converter', icon: Image, url: 'https://chromewebstore.google.com/detail/simple-image-converter/clinbfiephmemllcffpddoabnknkaeki' },
  { title: 'Tailwind Color Picker', icon: Palette, url: 'https://chromewebstore.google.com/detail/tailwind-color-picker/iijbeejepebedocldehadgofaejcmbla' },
];

export default function Popup() {
  const [settings, setSettings] = useState(false);
  const [message, setMessage] = useState('');
  function launch(tool?: string) {
    const url = new URL(chrome.runtime.getURL('src/app/index.html'));
    if (tool) url.searchParams.set('tool', tool);
    void chrome.tabs.create({ url: url.href });
  }
  async function reset() {
    if (!confirm('Remove imported OCR models and reset preferences? Open PDFs will stay open.')) return;
    try {
      await Promise.all([chrome.storage.local.clear(), chrome.storage.sync.clear(), clear(), clear(createStore('vaultpdf-ocr', 'languages'))]);
      localStorage.clear();
      setMessage('Preferences reset.');
    } catch { setMessage('Unable to reset all preferences.'); }
  }

  return (
    <div className="w-[356px] bg-white text-slate-900 text-sm">
      <header className="px-5 py-4 flex justify-between items-center border-b border-slate-100">
        {settings ? (
          <button onClick={() => setSettings(false)} className="flex items-center gap-3 text-base font-semibold">
            <ArrowLeft size={18} /> Settings & support
          </button>
        ) : <>
          <Brand />
          <button className="icon-btn bg-slate-50" title="Settings & support" onClick={() => setSettings(true)}><Settings size={19} /></button>
        </>}
      </header>
      {settings ? (
        <main className="px-4 py-3">
          {links.map((link, index) => (
            <div key={link.title}>
              {index === 3 && <h2 className="mt-3 pt-4 border-t px-3 mb-2 font-semibold text-xs text-slate-500">More from the developer</h2>}
              <button onClick={() => chrome.tabs.create({ url: link.url })}
                className="action w-full hover:bg-slate-50 text-slate-700">
                <link.icon size={17} className="text-blue-600" /> {link.title}
                <ArrowUpRight size={15} className="ml-auto text-slate-400" />
              </button>
            </div>
          ))}
          <div className="border-t mt-3 pt-3">
            <button onClick={reset} className="action text-red-600 hover:bg-red-50"><Trash2 size={16} /> Reset preferences</button>
            <p role="status" className="text-xs px-3 text-slate-500">{message}</p>
          </div>
        </main>
      ) : (
        <main className="p-5">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-100 p-4 border border-blue-100">
            <div className="absolute w-[108px] right-1 top-3 [&>svg]:w-full"><DocumentArt /></div>
            <h1 className="font-bold text-[19px] tracking-tight">PDF workspace</h1>
            <p className="text-[13px] leading-5 text-slate-600 mt-1 mb-4 max-w-[174px]">Read, edit and combine files on your device.</p>
            <button className="primary-action w-full py-2.5 text-sm" onClick={() => launch()}>
              <FolderOpen size={17} /> Open workspace <ArrowUpRight size={16} />
            </button>
          </div>
          <h2 className="font-semibold mt-5 mb-3">Quick tools</h2>
          <div className="grid grid-cols-2 gap-2.5">
            {tools.map(tool => (
              <button key={tool.title} onClick={() => launch(tool.title)}
                className="tool-card p-3 gap-2 text-sm group">
                <tool.icon size={32} className={'p-1.5 rounded-lg ' + tool.color} />
                <ChevronRight className="absolute right-2 top-5 text-slate-400 group-hover:text-blue-600" size={15} />
                {tool.title}
              </button>
            ))}
          </div>
        </main>
      )}
      <footer className="flex justify-between px-5 py-3 border-t bg-slate-50 text-xs text-slate-500">
        <span className="flex gap-1.5 items-center text-emerald-700"><LockKeyhole size={13} /> Local processing</span>
        v{packageJson.version}
      </footer>
    </div>
  );
}
