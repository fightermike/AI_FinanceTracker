import { useState, useRef } from 'react';
import { UploadCloud, CheckCircle2, XCircle, FileSpreadsheet } from 'lucide-react';
import api from '../api/client';

export default function Upload() {
  const [dragging, setDragging] = useState(false);
  const [accountName, setAccountName] = useState('');
  const [status, setStatus] = useState(null); // { type: 'success'|'error', message }
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef(null);

  async function handleFile(file) {
    if (!file) return;
    setUploading(true);
    setStatus(null);

    const formData = new FormData();
    formData.append('file', file);
    if (accountName) formData.append('accountName', accountName);

    try {
      const res = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const { inserted, skippedDuplicates, format, rowsInFile } = res.data;
      setStatus({
        type: 'success',
        message: `Imported ${inserted} new transaction${inserted === 1 ? '' : 's'} (${format.replace('_', ' ')} format, ${rowsInFile} rows in file${skippedDuplicates ? `, ${skippedDuplicates} duplicates skipped` : ''}).`,
      });
    } catch (err) {
      setStatus({
        type: 'error',
        message: err.response?.data?.error || 'Upload failed. Please try again.',
      });
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <h1 className="font-display font-semibold text-2xl mb-2">Import Transactions</h1>
      <p className="text-sm text-[var(--color-muted)] mb-8">
        Export your transactions from Chase (Account &rarr; Download account activity) as a spreadsheet or CSV,
        then drop the file below. Works with both credit card and checking/savings exports. Duplicate
        transactions are detected automatically, so it's safe to re-upload overlapping date ranges.
      </p>

      <label className="block text-xs font-medium uppercase tracking-wider text-[var(--color-muted)] mb-2">
        Account name (optional, helps distinguish multiple Chase accounts)
      </label>
      <input
        value={accountName}
        onChange={(e) => setAccountName(e.target.value)}
        placeholder="e.g. Chase Sapphire, Chase Checking"
        className="w-full mb-6 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg px-4 py-2.5 text-sm placeholder:text-[var(--color-muted)] focus:border-[var(--color-teal)] transition-colors"
      />

      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFile(e.dataTransfer.files?.[0]);
        }}
        onClick={() => inputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-12 flex flex-col items-center justify-center gap-3 cursor-pointer transition-colors ${
          dragging ? 'border-[var(--color-teal)] bg-[var(--color-teal-dim)]' : 'border-[var(--color-border)] bg-[var(--color-surface)]'
        }`}
      >
        <UploadCloud size={32} className="text-[var(--color-teal)]" />
        <div className="text-sm font-medium">Drop your Chase export here, or click to browse</div>
        <div className="text-xs text-[var(--color-muted)]">Accepts .xlsx, .xls, and .csv</div>
        <input
          ref={inputRef}
          type="file"
          accept=".xlsx,.xls,.csv"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
      </div>

      {uploading && (
        <div className="mt-4 flex items-center gap-2 text-sm text-[var(--color-muted)]">
          <FileSpreadsheet size={16} className="animate-pulse" /> Processing file...
        </div>
      )}

      {status && (
        <div
          className={`mt-4 flex items-start gap-2 rounded-lg px-4 py-3 text-sm ${
            status.type === 'success'
              ? 'bg-[var(--color-teal-dim)] text-[var(--color-teal)]'
              : 'bg-[#3a1f1f] text-[var(--color-expense)]'
          }`}
        >
          {status.type === 'success' ? <CheckCircle2 size={18} className="shrink-0 mt-0.5" /> : <XCircle size={18} className="shrink-0 mt-0.5" />}
          <span>{status.message}</span>
        </div>
      )}

      <div className="mt-10 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-5 text-xs text-[var(--color-muted)] space-y-2">
        <div className="font-medium text-[var(--color-text)] mb-1">How to export from Chase:</div>
        <ol className="list-decimal list-inside space-y-1">
          <li>Log into chase.com and open the account you want to export</li>
          <li>Click "Download account activity"</li>
          <li>Choose a date range and select "Microsoft Excel" or "Spreadsheet" as the file type</li>
          <li>Upload the downloaded file here — no need to edit it first</li>
        </ol>
      </div>
    </div>
  );
}
