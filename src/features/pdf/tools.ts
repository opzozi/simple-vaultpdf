import { ImageDown, Layers, LayoutGrid, ScanText } from 'lucide-react';

export const tools = [
  { title: 'Organize pages', icon: LayoutGrid, color: 'bg-blue-50 text-blue-600', mode: 'grid',
    description: 'Drag pages to reorder them. Use the buttons below each page to rotate or delete it. To split your document, select pages and choose Extract to New PDF.' },
  { title: 'Merge PDFs', icon: Layers, color: 'bg-violet-50 text-violet-600', mode: 'grid',
    description: 'Select multiple PDFs together or use Add PDF to append files. Drag the pages into order and choose Save PDF.' },
  { title: 'Extract text', icon: ScanText, color: 'bg-teal-50 text-teal-700', mode: 'reader',
    description: 'Open a PDF and choose the pages to recognize. Use the language button to change recognition settings. Check the result before copying it.' },
  { title: 'Export images', icon: ImageDown, color: 'bg-orange-50 text-orange-600', mode: 'reader',
    description: 'Scroll to the page you want to export. Open the image menu next to the zoom controls and choose PNG or JPG.' },
] as const;
