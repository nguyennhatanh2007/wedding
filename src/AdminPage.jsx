import { useEffect, useMemo, useRef, useState } from 'react';

const sectionAnchors = [
  { id: 'overview', label: 'Tổng quan' },
  { id: 'fixed-content', label: 'Nội dung cố định' },
  { id: 'couple', label: 'Cô dâu - Chú rể' },
  { id: 'events', label: 'Lịch trình' },
  { id: 'gallery', label: 'Album ảnh' },
  { id: 'bank', label: 'Chuyển khoản' },
  { id: 'rsvps', label: 'Lời chúc đã nhận' },
];

const emptyWedding = {
  wedding_date: '',
  hero_title: '',
  hero_subtitle: '',
  quote_text: '',
  quote_label: '',
  countdown_label: 'Đếm ngược',
  welcome_text: '',
  music_url: '',
};

function createEmptyData() {
  return {
    wedding: { ...emptyWedding },
    couple: [],
    events: [],
    family: [],
    gallery: [],
    qrSections: [],
    rsvps: [],
  };
}

function dedupeBySide(items, allowedSides) {
  const bySide = new Map();
  for (const item of Array.isArray(items) ? items : []) {
    if (!item || !allowedSides.includes(item.side)) continue;
    bySide.set(item.side, item);
  }
  return allowedSides.filter((side) => bySide.has(side)).map((side) => bySide.get(side));
}

function normalizePayload(payload) {
  const wedding = payload?.wedding || {};
  return {
    wedding: { ...emptyWedding, ...wedding },
    couple: dedupeBySide(payload?.couple, ['groom', 'bride']),
    // enforce only up to 3 main events
    events: Array.isArray(payload?.events) ? payload.events.slice(0, 3) : [],
    family: dedupeBySide(payload?.family, ['groom_family', 'bride_family']),
    // gallery limited to 9 images
    gallery: Array.isArray(payload?.gallery) ? payload.gallery.slice(0, 9) : [],
    qrSections: dedupeBySide(payload?.qrSections, ['groom', 'bride']),
    rsvps: Array.isArray(payload?.rsvps) ? payload.rsvps : [],
  };
}

function Field({ label, hint, value, onChange, placeholder, type = 'text', readOnly = false, disabled = false }) {
  const isLocked = readOnly || disabled;
  return (
    <label className="block space-y-1.5">
      <div>
        <span className="text-sm font-medium text-text">{label}</span>
        {hint ? <p className="mt-1 text-xs leading-5 text-muted">{hint}</p> : null}
      </div>
      <input
        type={type}
        value={value}
        onChange={onChange}
        readOnly={readOnly}
        disabled={disabled}
        placeholder={placeholder}
        className={`w-full rounded-2xl border px-4 py-3 text-sm outline-none transition ${isLocked ? 'cursor-not-allowed border-divider bg-[#f7f5f2] text-muted' : 'border-divider bg-white focus:border-gold focus:ring-2 focus:ring-gold/15'}`}
      />
    </label>
  );
}

function TextAreaField({ label, hint, value, onChange, placeholder, rows = 4, readOnly = false, disabled = false }) {
  const isLocked = readOnly || disabled;
  return (
    <label className="block space-y-1.5">
      <div>
        <span className="text-sm font-medium text-text">{label}</span>
        {hint ? <p className="mt-1 text-xs leading-5 text-muted">{hint}</p> : null}
      </div>
      <textarea
        value={value}
        onChange={onChange}
        readOnly={readOnly}
        disabled={disabled}
        placeholder={placeholder}
        rows={rows}
        className={`w-full rounded-2xl border px-4 py-3 text-sm outline-none transition ${isLocked ? 'cursor-not-allowed border-divider bg-[#f7f5f2] text-muted' : 'border-divider bg-white focus:border-gold focus:ring-2 focus:ring-gold/15'}`}
      />
    </label>
  );
}

function SectionShell({ id, eyebrow, title, description, children, action, className = '' }) {
  return (
    <section id={id} className={`scroll-mt-6 rounded-[24px] border border-divider bg-white p-4 shadow-[0_18px_45px_rgba(63,44,42,0.06)] md:p-5 ${className}`}>
      <div className="mb-4 flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-gold">{eyebrow}</p>
          <h2 className="mt-1.5 font-display text-xl text-text md:text-2xl">{title}</h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">{description}</p>
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
      {children}
    </section>
  );
}

function SideButton({ active, children, ...props }) {
  return (
    <button
      type="button"
      {...props}
      className={`w-full rounded-2xl border px-4 py-3 text-left transition ${active ? 'border-gold bg-gold/10 text-text shadow-sm' : 'border-divider bg-white text-muted hover:border-gold/50 hover:text-text'}`}
    >
      {children}
    </button>
  );
}

export default function AdminPage({ onClose }) {
  const [data, setData] = useState(createEmptyData());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [loadError, setLoadError] = useState('');
  const [adminSecret, setAdminSecret] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [activeSection, setActiveSection] = useState('overview');

  useEffect(() => {
    let alive = true;

    async function loadData() {
      try {
        const response = await fetch('/api/wedding');
        const payload = await response.json().catch(() => null);

        if (!response.ok) {
          throw new Error(payload?.message || 'Không tải được dữ liệu hiện tại');
        }

        if (alive) {
          setData(normalizePayload(payload));
          setLoadError('');
        }
      } catch (error) {
        if (alive) {
          setLoadError(error?.message || 'Không tải được dữ liệu hiện tại');
          setData(createEmptyData());
        }
      } finally {
        if (alive) setLoading(false);
      }
    }

    loadData();
    return () => {
      alive = false;
    };
  }, []);

  const summary = useMemo(() => ({
    couples: data.couple.length,
    events: data.events.length,
    photos: data.gallery.length,
    messages: data.rsvps.length,
  }), [data.couple.length, data.events.length, data.gallery.length, data.rsvps.length]);

  const fixedContent = useMemo(() => ({
    hero_subtitle: data.wedding.hero_subtitle,
    welcome_text: data.wedding.welcome_text,
    quote_text: data.wedding.quote_text,
    quote_label: data.wedding.quote_label,
    countdown_label: data.wedding.countdown_label,
    music_url: data.wedding.music_url,
  }), [data.wedding]);

  function updateWeddingField(field, value) {
    setData((current) => ({
      ...current,
      wedding: {
        ...current.wedding,
        [field]: value,
      },
    }));
  }

  function updateArrayItem(arrayName, index, field, value) {
    setData((current) => {
      const nextArray = Array.isArray(current[arrayName]) ? [...current[arrayName]] : [];
      nextArray[index] = { ...nextArray[index], [field]: value };
      return { ...current, [arrayName]: nextArray };
    });
  }

  function addArrayItem(arrayName, item) {
    setData((current) => ({
      ...current,
      [arrayName]: [...(current[arrayName] || []), item],
    }));
  }

  function removeArrayItem(arrayName, index) {
    setData((current) => {
      const nextArray = [...(current[arrayName] || [])];
      nextArray.splice(index, 1);
      return { ...current, [arrayName]: nextArray };
    });
  }

  async function loadImageAsDataUrl(arrayName, index, file, fieldName = 'image_url') {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => updateArrayItem(arrayName, index, fieldName, reader.result || '');
    reader.readAsDataURL(file);
  }

  async function uploadFileToServer(file) {
    const fd = new FormData();
    fd.append('file', file, file.name);
    fd.append('title', file.name);
    if (data.wedding?.id) fd.append('wedding_id', String(data.wedding.id));

    const headers = {};
    if (adminSecret) headers['x-admin-secret'] = adminSecret;

    const resp = await fetch('/api/upload-only', { method: 'POST', body: fd, headers });
    const payload = await resp.json().catch(() => ({}));
    if (!resp.ok) throw new Error(payload?.message || 'Upload failed');
    return payload.image || {};
  }

  async function handleFieldFileUpload(arrayName, index, file, fieldName = 'image_url') {
    if (!file) return;
    // optimistic preview
    await loadImageAsDataUrl(arrayName, index, file, fieldName);
    setUploading(true);
    setStatusMessage('');
    try {
      const image = await uploadFileToServer(file);
      if (image.image_url) {
        updateArrayItem(arrayName, index, fieldName, image.image_url);
        // also set thumbnail if available
        if (image.thumbnail_url) updateArrayItem(arrayName, index, 'thumbnail_url', image.thumbnail_url);
      }

      // auto-save the entire wedding data (so avatar/qr change is persisted)
      await handleSave();
      setStatusMessage('Ảnh đã được tải lên và lưu tự động');
    } catch (err) {
      setStatusMessage(err?.message || 'Tải lên thất bại');
    } finally {
      setUploading(false);
    }
  }

  async function uploadFiles(fileList) {
    if (!fileList || fileList.length === 0) return;
    const MAX_BYTES = 5 * 1024 * 1024; // 5 MB
    setUploading(true);
    setStatusMessage('');
    setUploadProgress(0);
    try {
      const files = Array.from(fileList).slice(0, Math.max(0, 9 - (data.gallery?.length || 0)));
      const totalBytes = files.reduce((s, f) => s + f.size, 0);
      let prevUploaded = 0;

      for (const file of files) {
        if (file.size > MAX_BYTES) {
          throw new Error(`${file.name} vượt quá giới hạn 5 MB`);
        }

        await new Promise((resolve, reject) => {
          const xhr = new window.XMLHttpRequest();
          xhr.open('POST', '/api/upload');
          if (adminSecret) xhr.setRequestHeader('x-admin-secret', adminSecret);

          xhr.upload.onprogress = (e) => {
            if (e.lengthComputable) {
              const percent = Math.round(((prevUploaded + e.loaded) / totalBytes) * 100);
              setUploadProgress(percent);
            }
          };

          xhr.onload = () => {
            if (xhr.status >= 200 && xhr.status < 300) {
              prevUploaded += file.size;
              setUploadProgress(Math.round((prevUploaded / totalBytes) * 100));
              resolve();
            } else {
              try {
                const p = JSON.parse(xhr.responseText || '{}');
                reject(new Error(p.message || 'Upload failed'));
              } catch (e) {
                reject(new Error('Upload failed'));
              }
            }
          };

          xhr.onerror = () => reject(new Error('Upload failed'));

          const fd = new FormData();
          fd.append('file', file, file.name);
          fd.append('title', file.name);
          if (data.wedding?.id) fd.append('wedding_id', String(data.wedding.id));
          xhr.send(fd);
        });
      }

      // refresh data
      setUploadProgress(100);
      const refreshed = await fetch('/api/wedding');
      const json = await refreshed.json();
      setData(normalizePayload(json));
      setStatusMessage('Tải ảnh lên thành công');
    } catch (err) {
      setStatusMessage(err?.message || 'Tải lên thất bại');
    } finally {
      setUploading(false);
      setTimeout(() => setUploadProgress(0), 800);
    }
  }

  const fileInputRef = useRef(null);

  async function handleSave() {
    setSaving(true);
    setStatusMessage('');
    try {
      const response = await fetch('/api/wedding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(payload?.message || 'Lưu thay đổi thất bại');
      }

      setStatusMessage('Đã lưu xong. Nội dung trên trang cưới sẽ được cập nhật ngay.');
    } catch (error) {
      setStatusMessage(error?.message || 'Lưu thay đổi thất bại');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[linear-gradient(180deg,#fff0f6,#fff8fb)] p-6">
        <div className="mx-auto flex min-h-[70vh] max-w-6xl items-center justify-center rounded-[32px] border border-divider bg-white p-8 text-center shadow-[0_18px_45px_rgba(63,44,42,0.06)]">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.32em] text-gold">Đang mở trang quản trị</p>
            <h1 className="mt-3 font-display text-3xl text-text">Vui lòng chờ một chút</h1>
            <p className="mt-3 text-sm text-muted">Trang đang tải thông tin hiện tại để bạn có thể chỉnh sửa ngay.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#fff0f6,#fff8fb)] text-text">
      <div className="mx-auto max-w-7xl px-4 py-6 md:px-6 md:py-8">
        <header className="rounded-[28px] border border-divider bg-white/95 p-5 shadow-[0_24px_60px_rgba(63,44,42,0.08)] backdrop-blur md:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-4xl">
              <p className="text-xs font-semibold uppercase tracking-[0.32em] text-gold">Bảng điều khiển quản trị</p>
              <h1 className="mt-2 font-display text-2xl leading-tight md:text-4xl">Bố cục gọn 2 cột, ưu tiên thông tin cần thiết</h1>
              <p className="mt-3 text-sm leading-7 text-muted md:text-base">
                Chỉ các trường cá nhân, ngày giờ cụ thể, sự kiện và hình ảnh mới được phép chỉnh sửa trực tiếp.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => { history.pushState({}, '', '/'); onClose?.(); }}
                className="rounded-full border border-divider bg-white px-5 py-3 text-sm font-semibold text-text transition hover:border-gold hover:text-gold"
              >
                Quay lại trang cưới
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="rounded-full bg-gold px-5 py-3 text-sm font-semibold text-white transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
              </button>
            </div>
          </div>

          <div className="mt-5 grid gap-3 md:grid-cols-3">
            <div className="rounded-3xl border border-divider bg-[#fffaf5] p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-gold">Cho phép sửa</p>
              <p className="mt-1.5 text-sm leading-6 text-muted">Tên, vai trò, ngày giờ, địa điểm, ảnh cưới và QR.</p>
            </div>
            <div className="rounded-3xl border border-divider bg-[#fffaf5] p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-gold">Khóa chỉnh sửa</p>
              <p className="mt-1.5 text-sm leading-6 text-muted">Lời mời, quote, subtitle, nhạc nền và nhãn đếm ngược.</p>
            </div>
            <div className="rounded-3xl border border-divider bg-[#fffaf5] p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-gold">Lưu thay đổi</p>
              <p className="mt-1.5 text-sm leading-6 text-muted">Sau khi chỉnh dữ liệu hợp lệ, nhấn lưu để cập nhật ngay.</p>
            </div>
          </div>
        </header>

        {loadError ? (
          <div className="mt-5 rounded-[24px] border border-amber-200 bg-amber-50 px-5 py-4 text-sm leading-6 text-amber-900">
            <p className="font-semibold">Không tải được dữ liệu gốc.</p>
            <p className="mt-1">Bạn vẫn có thể chỉnh sửa nội dung hiện có và bấm lưu lại. Nếu cần, hãy tải lại trang sau.</p>
          </div>
        ) : null}

        {statusMessage ? (
          <div className="mt-5 rounded-[24px] border border-divider bg-white px-5 py-4 text-sm leading-6 text-muted shadow-sm">
            {statusMessage}
          </div>
        ) : null}

        <div className="mt-6 grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
          <aside className="space-y-4 lg:sticky lg:top-6 self-start">
            <div className="rounded-[24px] border border-divider bg-white p-4 shadow-[0_18px_45px_rgba(63,44,42,0.06)]">
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-gold">Đi tới phần</p>
              <div className="mt-4 space-y-2">
                {sectionAnchors.map((section) => (
                  <SideButton
                    key={section.id}
                    active={activeSection === section.id}
                    onClick={() => {
                      setActiveSection(section.id);
                      const target = document.getElementById(section.id);
                      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }}
                  >
                    <span className="block text-sm font-semibold">{section.label}</span>
                  </SideButton>
                ))}
              </div>
            </div>

            <div className="rounded-[24px] border border-divider bg-white p-4 shadow-[0_18px_45px_rgba(63,44,42,0.06)]">
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-gold">Tình trạng hiện tại</p>
              <div className="mt-4 grid grid-cols-2 gap-3 text-center">
                <div className="rounded-2xl bg-[#fffaf5] px-3 py-4">
                  <p className="text-2xl font-display text-text">{summary.events}</p>
                  <p className="mt-1 text-xs text-muted">Sự kiện</p>
                </div>
                <div className="rounded-2xl bg-[#fffaf5] px-3 py-4">
                  <p className="text-2xl font-display text-text">{summary.photos}</p>
                  <p className="mt-1 text-xs text-muted">Ảnh</p>
                </div>
                <div className="rounded-2xl bg-[#fffaf5] px-3 py-4">
                  <p className="text-2xl font-display text-text">{summary.couples}</p>
                  <p className="mt-1 text-xs text-muted">Người trong cặp đôi</p>
                </div>
                <div className="rounded-2xl bg-[#fffaf5] px-3 py-4">
                  <p className="text-2xl font-display text-text">{summary.messages}</p>
                  <p className="mt-1 text-xs text-muted">Lời chúc</p>
                </div>
              </div>
            </div>
          </aside>

          <main className="grid gap-4 md:grid-cols-2 md:items-start">
            <SectionShell
              id="overview"
              eyebrow="Sửa nhanh"
              title="Thông tin cốt lõi được phép chỉnh"
              description="Phần này chỉ giữ lại thông tin cá nhân và thời điểm chính của buổi lễ."
              className="md:col-span-1"
              action={(
                <button
                  type="button"
                  onClick={handleSave}
                  className="rounded-full border border-divider bg-white px-4 py-2 text-sm font-semibold text-text transition hover:border-gold hover:text-gold"
                >
                  Lưu nhanh
                </button>
              )}
            >
              <div className="grid gap-4 md:grid-cols-2">
                <Field
                  label="Tên cặp đôi"
                  hint="Ví dụ: Mạnh Hưng & Huyền Trang"
                  value={data.wedding.hero_title}
                  onChange={(event) => updateWeddingField('hero_title', event.target.value)}
                  placeholder="Nhập tên cặp đôi"
                />
                <Field
                  label="Ngày giờ tổ chức"
                  hint="Đây là thời điểm chính của buổi lễ."
                  value={data.wedding.wedding_date}
                  onChange={(event) => updateWeddingField('wedding_date', event.target.value)}
                  placeholder="2026-03-28 18:00:00"
                />
              </div>
            </SectionShell>

            <SectionShell
              id="fixed-content"
              eyebrow="Đã khóa"
              title="Nội dung cố định không cho chỉnh sửa"
              description="Các nội dung dưới đây không thuộc nhóm thông tin cá nhân hoặc ngày giờ cụ thể nên được để ở chế độ chỉ đọc."
              className="md:col-span-1"
            >
              <div className="grid gap-4 md:grid-cols-2">
                <TextAreaField
                  label="Lời mời gửi khách"
                  hint="Khóa chỉnh sửa"
                  value={fixedContent.welcome_text}
                  readOnly
                />
                <TextAreaField
                  label="Câu trích dẫn"
                  hint="Khóa chỉnh sửa"
                  value={fixedContent.quote_text}
                  readOnly
                />
                <Field
                  label="Tên nhỏ của câu trích dẫn"
                  hint="Khóa chỉnh sửa"
                  value={fixedContent.quote_label}
                  readOnly
                />
                <Field
                  label="Dòng phụ (hero subtitle)"
                  hint="Khóa chỉnh sửa"
                  value={fixedContent.hero_subtitle}
                  readOnly
                />
                <Field
                  label="Nhãn đếm ngược"
                  hint="Khóa chỉnh sửa"
                  value={fixedContent.countdown_label}
                  readOnly
                />
                <Field
                  label="Nhạc nền"
                  hint="Khóa chỉnh sửa"
                  value={fixedContent.music_url}
                  readOnly
                />
              </div>
            </SectionShell>

            <SectionShell
              id="couple"
              eyebrow="Cô dâu - Chú rể"
              title="Thông tin cô dâu và chú rể"
              description="Mỗi bên chỉ còn những ô cần thiết nhất: tên, vai trò, ảnh và một đoạn giới thiệu ngắn."
              className="md:col-span-1"
            >
              <div className="grid gap-5 md:grid-cols-2">
                {(data.couple || []).map((person, index) => (
                  <div key={`${person.side || 'couple'}-${index}`} className="rounded-[24px] border border-divider bg-[#fffaf5] p-4 md:p-5">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-gold">{person.side === 'bride' ? 'Cô dâu' : 'Chú rể'}</p>
                        <h3 className="mt-1 text-lg font-display text-text md:text-xl">{person.display_name || 'Chưa đặt tên'}</h3>
                      </div>
                    </div>
                    <div className="grid gap-3">
                      <Field
                        label="Tên hiển thị"
                        value={person.display_name || ''}
                        onChange={(event) => updateArrayItem('couple', index, 'display_name', event.target.value)}
                        placeholder={person.side === 'bride' ? 'Huyền Trang' : 'Mạnh Hưng'}
                      />
                      <Field
                        label="Vai trò"
                        value={person.role_label || ''}
                        onChange={(event) => updateArrayItem('couple', index, 'role_label', event.target.value)}
                        placeholder={person.side === 'bride' ? 'Cô dâu' : 'Chú rể'}
                      />
                      <Field
                        label="Ảnh đại diện"
                        value={person.avatar_url || ''}
                        onChange={(event) => updateArrayItem('couple', index, 'avatar_url', event.target.value)}
                        placeholder="https://..."
                      />
                      <label className="block space-y-2">
                        <span className="text-sm font-medium text-text">Tải ảnh từ máy</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(event) => handleFieldFileUpload('couple', index, event.target.files?.[0], 'avatar_url')}
                          className="block w-full cursor-pointer rounded-2xl border border-dashed border-divider bg-white px-4 py-3 text-sm text-muted file:mr-4 file:rounded-full file:border-0 file:bg-gold file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white"
                        />
                      </label>
                      <TextAreaField
                        label="Giới thiệu ngắn"
                        value={person.description || ''}
                        onChange={(event) => updateArrayItem('couple', index, 'description', event.target.value)}
                        placeholder="Người mang đến sự ấm áp..."
                        rows={3}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </SectionShell>

            <SectionShell
              id="events"
              eyebrow="Lịch trình"
              title="Sửa tên sự kiện, giờ và địa điểm"
              description="Mỗi khối bên dưới là một buổi lễ hoặc buổi tiệc. Bạn chỉ cần đổi tên, ngày, giờ và chỗ tổ chức."
              className="md:col-span-1"
              action={(
                <button
                  type="button"
                  onClick={() => {
                    if ((data.events?.length || 0) >= 3) return;
                    addArrayItem('events', {
                      title: 'Sự kiện mới',
                      event_date: '',
                      event_time: '',
                      location_name: '',
                      map_url: '',
                      icon_key: 'venue',
                      sort_order: (data.events?.length || 0) + 1,
                    });
                  }}
                  disabled={(data.events?.length || 0) >= 3}
                  className="rounded-full border border-divider bg-white px-4 py-2 text-sm font-semibold text-text transition hover:border-gold hover:text-gold disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {(data.events?.length || 0) >= 3 ? 'Đã đủ 3 sự kiện' : 'Thêm sự kiện'}
                </button>
              )}
            >
              <div className="space-y-4">
                {(data.events || []).map((event, index) => (
                  <div key={`${event.title || 'event'}-${index}`} className="rounded-[24px] border border-divider bg-[#fffaf5] p-5">
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-gold">Sự kiện {index + 1}</p>
                        <h3 className="mt-1 text-xl font-display text-text">{event.title || 'Chưa đặt tên'}</h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeArrayItem('events', index)}
                        className="rounded-full border border-divider bg-white px-4 py-2 text-sm font-semibold text-muted transition hover:border-rose-300 hover:text-rose-600"
                      >
                        Xóa
                      </button>
                    </div>
                    <div className="grid gap-4 md:grid-cols-2">
                      <Field
                        label="Tên sự kiện"
                        hint="Ví dụ: Lễ Vu Quy, Lễ Thành Hôn"
                        value={event.title || ''}
                        onChange={(e) => updateArrayItem('events', index, 'title', e.target.value)}
                        placeholder="Lễ Vu Quy"
                      />
                      <Field
                        label="Ngày"
                        hint="Viết theo cách dễ đọc, ví dụ: Thứ Bảy, 28/03/2026"
                        value={event.event_date || ''}
                        onChange={(e) => updateArrayItem('events', index, 'event_date', e.target.value)}
                        placeholder="Thứ Bảy, 28/03/2026"
                      />
                      <Field
                        label="Giờ"
                        hint="Ví dụ: 08:00 - 10:00"
                        value={event.event_time || ''}
                        onChange={(e) => updateArrayItem('events', index, 'event_time', e.target.value)}
                        placeholder="08:00 - 10:00"
                      />
                      <Field
                        label="Địa điểm"
                        hint="Địa chỉ hoặc tên nơi tổ chức."
                        value={event.location_name || ''}
                        onChange={(e) => updateArrayItem('events', index, 'location_name', e.target.value)}
                        placeholder="Tư gia nhà gái, Q. Gò Vấp, TP.HCM"
                      />
                      <TextAreaField
                        label="Link bản đồ"
                        hint="Dán đường link Google Maps nếu có."
                        value={event.map_url || ''}
                        onChange={(e) => updateArrayItem('events', index, 'map_url', e.target.value)}
                        placeholder="https://maps.google.com/..."
                        rows={3}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </SectionShell>

            <SectionShell
              id="gallery"
              eyebrow="Album ảnh"
              title="Album ảnh gọn hơn, chỉ chọn ảnh từ máy"
              description="Mỗi ảnh là một ô riêng. Bạn chỉ cần tải ảnh lên, không cần nhập caption hay dán link. Tối đa 9 ảnh để quản lý cho dễ."
              className="md:col-span-1"
              action={(
                <>
                <div className="flex items-center gap-3">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    disabled={uploading || data.gallery.length >= 9}
                    onChange={async (e) => {
                      const files = e.target.files;
                      if (!files || files.length === 0) return;
                      await uploadFiles(files);
                      e.target.value = null;
                    }}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading || data.gallery.length >= 9}
                    className="rounded-full border border-divider bg-white px-4 py-2 text-sm font-semibold text-text transition hover:border-gold hover:text-gold disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {data.gallery.length >= 9 ? 'Đã đủ 9 ảnh' : uploading ? 'Đang tải...' : 'Tải ảnh lên'}
                  </button>

                  <input
                    type="password"
                    placeholder="Admin token (tuỳ chọn)"
                    value={adminSecret}
                    onChange={(e) => setAdminSecret(e.target.value)}
                    className="rounded-2xl border border-divider bg-white px-3 py-2 text-sm outline-none"
                  />
                </div>

                {/* upload progress */}
                <div className="mt-2">
                  {uploading || uploadProgress > 0 ? (
                    <div className="w-48">
                      <div className="h-2 w-full rounded-full bg-divider">
                        <div className="h-2 rounded-full bg-rose-300 transition-all" style={{ width: `${uploadProgress}%` }} />
                      </div>
                      <p className="mt-1 text-xs text-muted">Đang tải: {uploadProgress}%</p>
                    </div>
                  ) : null}
                </div>
                </>
              )}
            >
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {(data.gallery || []).map((photo, index) => (
                  <div key={`${photo.title || 'photo'}-${index}`} className="rounded-[24px] border border-divider bg-[#fffaf5] p-4">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <p className="text-xs font-semibold uppercase tracking-[0.28em] text-gold">Ảnh {index + 1}</p>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => removeArrayItem('gallery', index)}
                          className="rounded-full border border-divider bg-white px-4 py-2 text-sm font-semibold text-muted transition hover:border-rose-300 hover:text-rose-600"
                        >
                          Xóa (chưa lưu)
                        </button>
                        {photo.id ? (
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                const resp = await fetch(`/api/gallery/${photo.id}`, { method: 'DELETE', headers: adminSecret ? { 'x-admin-secret': adminSecret } : {} });
                                const payload = await resp.json().catch(() => ({}));
                                if (!resp.ok) throw new Error(payload?.message || 'Xóa thất bại');
                                // reload data
                                const refreshed = await fetch('/api/wedding');
                                const json = await refreshed.json();
                                setData(normalizePayload(json));
                              } catch (err) {
                                setStatusMessage(err?.message || 'Xóa thất bại');
                              }
                            }}
                            className="rounded-full border border-divider bg-white px-4 py-2 text-sm font-semibold text-rose-600 transition hover:bg-rose-50"
                          >
                            Xóa (server)
                          </button>
                        ) : null}
                      </div>
                    </div>

                    <div className="space-y-4">
                      <img
                        src={photo.thumbnail_url || photo.image_url || 'https://placehold.co/320x320?text=Ảnh'}
                        alt={photo.title || 'Ảnh cưới'}
                        className="aspect-square w-full rounded-3xl border border-divider object-cover"
                      />
                      <label className="block space-y-2">
                        <span className="text-sm font-semibold text-text">Chọn ảnh từ máy tính</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(event) => loadImageAsDataUrl('gallery', index, event.target.files?.[0])}
                          className="block w-full cursor-pointer rounded-2xl border border-dashed border-divider bg-white px-4 py-3 text-sm text-muted file:mr-4 file:rounded-full file:border-0 file:bg-gold file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white"
                        />
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </SectionShell>

            <SectionShell
              id="bank"
              eyebrow="Chuyển khoản"
              title="Chỉ giữ QR của nhà trai và nhà gái"
              description="Phần này đã được rút gọn. Bạn chỉ cần thay ảnh QR cho từng bên, không cần sửa các thông tin dài dòng khác."
              className="md:col-span-1"
            >
              <div className="grid gap-5 lg:grid-cols-2">
                {(data.qrSections || []).map((section, index) => (
                  <div key={`${section.side || 'bank'}-${index}`} className="rounded-[24px] border border-divider bg-[#fffaf5] p-5">
                    <p className="text-xs font-semibold uppercase tracking-[0.28em] text-gold">{section.side === 'bride' ? 'Nhà gái' : 'Nhà trai'}</p>
                    <div className="mt-4 grid gap-4">
                      <img
                        src={section.qr_image_url || 'https://placehold.co/320x320?text=QR'}
                        alt={section.side === 'bride' ? 'QR nhà gái' : 'QR nhà trai'}
                        className="aspect-square w-full rounded-3xl border border-divider object-cover"
                      />
                      <label className="block space-y-2">
                        <span className="text-sm font-semibold text-text">Tải ảnh QR mới</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(event) => handleFieldFileUpload('qrSections', index, event.target.files?.[0], 'qr_image_url')}
                          className="block w-full cursor-pointer rounded-2xl border border-dashed border-divider bg-white px-4 py-3 text-sm text-muted file:mr-4 file:rounded-full file:border-0 file:bg-gold file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white"
                        />
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </SectionShell>

            <SectionShell
              id="rsvps"
              eyebrow="Lời chúc đã nhận"
              title="Xem khách đã phản hồi gì"
              description="Danh sách này chỉ để theo dõi. Bạn không cần sửa gì ở đây, nhưng có thể xem lại lời chúc của khách mời."
              className="md:col-span-2"
            >
              <div className="space-y-3">
                {(data.rsvps || []).length ? data.rsvps.map((rsvp) => (
                  <div key={rsvp.id || `${rsvp.guest_name}-${rsvp.created_at}`} className="rounded-2xl border border-divider bg-[#fffaf5] px-4 py-4">
                    <div className="flex flex-col gap-1 md:flex-row md:items-center md:justify-between">
                      <p className="font-semibold text-text">{rsvp.guest_name || 'Khách mời'}</p>
                      <p className="text-sm text-muted">{rsvp.option || 'Chưa chọn phản hồi'}</p>
                    </div>
                    {rsvp.message ? <p className="mt-2 text-sm leading-6 text-muted">{rsvp.message}</p> : null}
                  </div>
                )) : (
                  <p className="rounded-2xl border border-dashed border-divider bg-[#fffaf5] px-4 py-6 text-sm text-muted">
                    Chưa có lời chúc nào được gửi.
                  </p>
                )}
              </div>
            </SectionShell>

            <div className="flex justify-end pb-4 xl:col-span-2">
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="rounded-full bg-gold px-6 py-3 text-sm font-semibold text-white transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
              </button>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
