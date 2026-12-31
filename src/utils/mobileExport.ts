'use client';

import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

/**
 * Exports a text file (CSV, HTML, JSON) seamlessly on both Web browsers and
 * native Android/iOS Capacitor apps (via Filesystem + native Share sheet).
 */
export async function exportTextFile(
  filename: string,
  content: string,
  mimeType: string = 'text/csv;charset=utf-8;'
): Promise<boolean> {
  if (typeof window === 'undefined') return false;

  if (Capacitor.isNativePlatform()) {
    try {
      const result = await Filesystem.writeFile({
        path: filename,
        data: content,
        directory: Directory.Cache,
        encoding: Encoding.UTF8,
      });

      await Share.share({
        title: filename,
        text: `Exported ${filename}`,
        url: result.uri,
        dialogTitle: `Save or Share ${filename}`,
      });
      return true;
    } catch (err) {
      console.error('Native text export failed:', err);
      return false;
    }
  }

  // Standard Web browser download
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  return true;
}

/**
 * Exports a jsPDF document seamlessly on both Web browsers (`doc.save`) and
 * native Android/iOS Capacitor apps (writes base64 PDF to Cache + opens native Share sheet).
 */
export async function exportPdfDoc(doc: any, filename: string): Promise<boolean> {
  if (typeof window === 'undefined' || !doc) return false;

  if (Capacitor.isNativePlatform()) {
    try {
      const dataUri: string = doc.output('datauristring');
      const base64Data = dataUri.includes(',') ? dataUri.split(',')[1] : dataUri;

      const result = await Filesystem.writeFile({
        path: filename,
        data: base64Data,
        directory: Directory.Cache,
      });

      await Share.share({
        title: filename,
        text: `Exported ${filename}`,
        url: result.uri,
        dialogTitle: `Save or Share ${filename}`,
      });
      return true;
    } catch (err) {
      console.error('Native PDF export failed:', err);
      return false;
    }
  }

  // Standard Web browser download
  doc.save(filename);
  return true;
}
