import { useEffect, useState } from 'react';

export default function AdminEditor({ initialData, onSaved, onClose }) {
  const [text, setText] = useState('');
  const [status, setStatus] = useState(null);

  useEffect(() => {
    try {
      setText(JSON.stringify(initialData, null, 2));
    } catch (e) {
      setText('');
    }
  }, [initialData]);

  async function handleSave() {
    setStatus('saving');
    try {
      const parsed = JSON.parse(text);
      const res = await fetch('/api/wedding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        setStatus(`error: ${err.message || res.status}`);
        return;
      }
      const payload = await res.json();
      setStatus('saved');
      if (typeof onSaved === 'function') onSaved(parsed);
    } catch (error) {
      setStatus('invalid JSON or network error');
    }
  }

  function handleLoadDummy() {
    try {
      setText(JSON.stringify(initialData, null, 2));
      setStatus('loaded dummy');
    } catch (e) {
      setStatus('failed to load');
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-auto bg-black/50 p-6">
      <div className="mx-auto w-full max-w-4xl rounded-2xl bg-white p-6 shadow-lg">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold">Admin — Edit wedding JSON</h3>
          <div className="flex items-center gap-2">
            <button type="button" onClick={handleLoadDummy} className="rounded border px-3 py-1 text-sm">Load current</button>
            <button type="button" onClick={onClose} className="rounded border px-3 py-1 text-sm">Close</button>
          </div>
        </div>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={20}
          className="w-full resize-y rounded border p-3 font-mono text-sm"
        />

        <div className="mt-4 flex items-center justify-between">
          <div className="text-sm text-muted">{status}</div>
          <div className="flex items-center gap-3">
            <button type="button" onClick={handleSave} className="rounded bg-gold px-4 py-2 text-sm font-semibold text-white">Save to DB</button>
          </div>
        </div>
      </div>
    </div>
  );
}
