import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import path from 'path';
import fs from 'fs';
import multer from 'multer';
import sharp from 'sharp';
import { createPoolFromEnv } from './db.js';
import { requestLogger, errorHandler, logErrorLine } from './logger.js';

dotenv.config();

const app = express();
const pool = createPoolFromEnv();
const port = Number(process.env.API_PORT || 3001);

app.use(cors());
app.use(express.json());
app.use(requestLogger);

// ensure uploads dir exists and serve it statically
const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
fs.mkdirSync(uploadsDir, { recursive: true });
app.use('/uploads', express.static(uploadsDir));

// multer setup — store files in public/uploads and keep original extension
// accept only common image types
const allowedMime = new Set(['image/jpeg', 'image/png', 'image/webp']);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const safe = file.originalname.replace(/[^a-zA-Z0-9.-_]/g, '_');
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}-${safe}`;
    cb(null, unique);
  },
});

const fileFilter = (_req, file, cb) => {
  if (!allowedMime.has(file.mimetype)) {
    return cb(new Error('invalid_file_type'));
  }
  return cb(null, true);
};

const upload = multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } });

app.get('/api/wedding', async (_request, response) => {
  try {
    const [weddingRows] = await pool.query('SELECT * FROM weddings ORDER BY id ASC LIMIT 1');
    const wedding = weddingRows[0];

    if (!wedding) {
      return response.status(404).json({ message: 'No wedding data found' });
    }

    const [coupleRows] = await pool.query('SELECT * FROM couple_profiles WHERE wedding_id = ? ORDER BY side ASC', [wedding.id]);
    const [eventRows] = await pool.query('SELECT * FROM wedding_events WHERE wedding_id = ? ORDER BY sort_order ASC', [wedding.id]);
    const [familyRows] = await pool.query('SELECT * FROM family_sections WHERE wedding_id = ? ORDER BY side ASC', [wedding.id]);
    const [galleryRows] = await pool.query('SELECT * FROM gallery_images WHERE wedding_id = ? ORDER BY sort_order ASC', [wedding.id]);
    const [qrRows] = await pool.query('SELECT * FROM bank_qr_sections WHERE wedding_id = ? ORDER BY side ASC', [wedding.id]);
    const [rsvpRows] = await pool.query('SELECT id, guest_name, `option`, message, created_at FROM rsvps WHERE wedding_id = ? ORDER BY created_at DESC', [wedding.id]);

    return response.json({
      wedding,
      couple: coupleRows,
      events: eventRows,
      family: familyRows,
      gallery: galleryRows,
      qrSections: qrRows,
      rsvps: rsvpRows,
    });
  } catch (error) {
    console.error('Failed to load wedding data:', error);
    try { logErrorLine(`GET /api/wedding error: ${error && error.stack ? error.stack : String(error)}`); } catch (_) {}
    return response.status(500).json({ message: 'Failed to load wedding data' });
  }
});

app.get('/api/health', (_request, response) => {
  response.json({ ok: true });
});

// Upload endpoint — accepts multipart form with `file` and optional `wedding_id` and `title`
app.post('/api/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'no file uploaded' });

    // determine wedding id: prefer provided, else use first wedding row
    let weddingId = Number(req.body.wedding_id) || null;
    if (!weddingId) {
      const [rows] = await pool.query('SELECT id FROM weddings ORDER BY id ASC LIMIT 1');
      if (!rows || rows.length === 0) {
        return res.status(400).json({ message: 'no wedding configured on server' });
      }
      weddingId = rows[0].id;
    }

    // compute public URL for the uploaded file (full URL so frontend can load directly)
    const host = req.get('host');
    const protocol = req.protocol;
    const imageUrl = `${protocol}://${host}/uploads/${req.file.filename}`;

    // generate thumbnail (400px wide) and save
    const thumbDir = path.join(uploadsDir, 'thumbs');
    fs.mkdirSync(thumbDir, { recursive: true });
    const thumbName = `thumb-${req.file.filename}`;
    const thumbPath = path.join(thumbDir, thumbName);
    try {
      await sharp(req.file.path).resize({ width: 400 }).jpeg({ quality: 80 }).toFile(thumbPath);
    } catch (thumbErr) {
      console.warn('Failed to generate thumbnail', thumbErr);
    }
    const thumbUrl = `${protocol}://${host}/uploads/thumbs/${thumbName}`;

    // compute next sort_order for gallery
    const [existing] = await pool.query('SELECT COALESCE(MAX(sort_order), 0) AS mx FROM gallery_images WHERE wedding_id = ?', [weddingId]);
    const nextOrder = (existing && existing[0] && existing[0].mx ? existing[0].mx : 0) + 1;

    const title = (req.body.title || req.body.name || '').slice(0, 255);

    let insertRes;
    try {
      [insertRes] = await pool.query(
        'INSERT INTO gallery_images (wedding_id, image_url, thumbnail_url, title, sort_order) VALUES (?, ?, ?, ?, ?)',
        [weddingId, imageUrl, thumbUrl, title, nextOrder]
      );
    } catch (insErr) {
      // fallback for older schemas without thumbnail_url column
      [insertRes] = await pool.query(
        'INSERT INTO gallery_images (wedding_id, image_url, title, sort_order) VALUES (?, ?, ?, ?)',
        [weddingId, imageUrl, title, nextOrder]
      );
    }

    const record = {
      id: insertRes.insertId,
      wedding_id: weddingId,
      image_url: imageUrl,
      thumbnail_url: thumbUrl,
      title,
      sort_order: nextOrder,
    };

    return res.json({ ok: true, image: record });
  } catch (err) {
    console.error('Upload failed', err);
    try { logErrorLine(`POST /api/upload error: ${err && err.stack ? err.stack : String(err)}`); } catch (_) {}
    if (err && err.message === 'invalid_file_type') {
      return res.status(400).json({ message: 'invalid_file_type' });
    }
    return res.status(500).json({ message: 'upload failed' });
  }
});

// Upload-only: store file, generate thumbnail, but do NOT insert into gallery DB
app.post('/api/upload-only', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'no file uploaded' });

    const host = req.get('host');
    const protocol = req.protocol;
    const imageUrl = `${protocol}://${host}/uploads/${req.file.filename}`;

    // generate thumbnail
    const thumbDir = path.join(uploadsDir, 'thumbs');
    fs.mkdirSync(thumbDir, { recursive: true });
    const thumbName = `thumb-${req.file.filename}`;
    const thumbPath = path.join(thumbDir, thumbName);
    try {
      await sharp(req.file.path).resize({ width: 400 }).jpeg({ quality: 80 }).toFile(thumbPath);
    } catch (thumbErr) {
      console.warn('Failed to generate thumbnail', thumbErr);
    }
    const thumbUrl = `${protocol}://${host}/uploads/thumbs/${thumbName}`;

    return res.json({ ok: true, image: { image_url: imageUrl, thumbnail_url: thumbUrl } });
  } catch (err) {
    console.error('Upload-only failed', err);
    if (err && err.message === 'invalid_file_type') {
      return res.status(400).json({ message: 'invalid_file_type' });
    }
    return res.status(500).json({ message: 'upload failed' });
  }
});

app.post('/api/wedding', async (request, response) => {
  const payload = request.body;
  let conn;
  try {
    const dedupeBySide = (items, allowedSides) => {
      const bySide = new Map();
      for (const item of Array.isArray(items) ? items : []) {
        if (!item || !allowedSides.includes(item.side)) continue;
        bySide.set(item.side, item);
      }
      return allowedSides.filter((side) => bySide.has(side)).map((side) => bySide.get(side));
    };

    // enforce sensible limits server-side to avoid DB growth
    const safeCouple = dedupeBySide(payload.couple, ['groom', 'bride']);
    const safeFamily = dedupeBySide(payload.family, ['groom_family', 'bride_family']);
    const safeEvents = (Array.isArray(payload.events) ? payload.events.slice(0, 3) : []).map((event, index) => ({
      ...event,
      sort_order: index + 1,
    }));
    const safeGallery = (Array.isArray(payload.gallery) ? payload.gallery.slice(0, 9) : []).map((photo, index) => ({
      ...photo,
      sort_order: index + 1,
    }));
    // keep only groom/bride qr sections and limit to 2
    const safeQrSections = dedupeBySide(payload.qrSections, ['groom', 'bride']);
    conn = await pool.getConnection();
    await conn.beginTransaction();

    // Upsert wedding (single row assumed)
    const [existing] = await conn.query('SELECT id FROM weddings ORDER BY id ASC LIMIT 1');
    let weddingId;
    if (existing.length > 0) {
      weddingId = existing[0].id;
      await conn.query(
        `UPDATE weddings SET wedding_date = ?, hero_title = ?, hero_subtitle = ?, quote_text = ?, quote_label = ?, countdown_label = ?, welcome_text = ?, music_url = ? WHERE id = ?`,
        [
          payload.wedding?.wedding_date || payload.wedding_date || null,
          payload.wedding?.hero_title || payload.hero_title || null,
          payload.wedding?.hero_subtitle || payload.hero_subtitle || null,
          payload.wedding?.quote_text || payload.quote_text || null,
          payload.wedding?.quote_label || payload.quote_label || null,
          payload.wedding?.countdown_label || payload.countdown_label || 'Countdown',
          payload.wedding?.welcome_text || payload.welcome_text || null,
          payload.wedding?.music_url || payload.music_url || null,
          weddingId,
        ]
      );
    } else {
      const [insertRes] = await conn.query(
        `INSERT INTO weddings (wedding_date, hero_title, hero_subtitle, quote_text, quote_label, countdown_label, welcome_text, music_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          payload.wedding?.wedding_date || payload.wedding_date || new Date().toISOString().slice(0,19).replace('T',' '),
          payload.wedding?.hero_title || payload.hero_title || null,
          payload.wedding?.hero_subtitle || payload.hero_subtitle || null,
          payload.wedding?.quote_text || payload.quote_text || null,
          payload.wedding?.quote_label || payload.quote_label || null,
          payload.wedding?.countdown_label || payload.countdown_label || 'Countdown',
          payload.wedding?.welcome_text || payload.welcome_text || null,
          payload.wedding?.music_url || payload.music_url || null,
        ]
      );
      weddingId = insertRes.insertId;
    }

    // Replace related collections: simple strategy - delete then insert
    await conn.query('DELETE FROM couple_profiles WHERE wedding_id = ?', [weddingId]);
    if (Array.isArray(safeCouple)) {
      for (const item of safeCouple) {
        await conn.query(
          `INSERT INTO couple_profiles (wedding_id, side, display_name, role_label, avatar_url, description, couple_prelude, ornament_note) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [weddingId, item.side, item.display_name, item.role_label, item.avatar_url, item.description, item.couple_prelude, item.ornament_note]
        );
      }
    }

    await conn.query('DELETE FROM wedding_events WHERE wedding_id = ?', [weddingId]);
    if (Array.isArray(safeEvents)) {
      let order = 1;
      for (const ev of safeEvents) {
        await conn.query(
          `INSERT INTO wedding_events (wedding_id, title, event_date, event_time, location_name, map_url, icon_key, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [weddingId, ev.title, ev.event_date, ev.event_time, ev.location_name || ev.location, ev.map_url || ev.mapUrl || ev.map_url, ev.icon_key || ev.icon || 'venue', ev.sort_order || order]
        );
        order += 1;
      }
    }

    await conn.query('DELETE FROM family_sections WHERE wedding_id = ?', [weddingId]);
    if (Array.isArray(safeFamily)) {
      for (const fam of safeFamily) {
        await conn.query(
          `INSERT INTO family_sections (wedding_id, side, title, subtitle, notes) VALUES (?, ?, ?, ?, ?)`,
          [weddingId, fam.side, fam.title, fam.subtitle, fam.notes]
        );
      }
    }

    await conn.query('DELETE FROM gallery_images WHERE wedding_id = ?', [weddingId]);
    if (Array.isArray(safeGallery)) {
      let idx = 1;
      for (const g of safeGallery) {
        try {
          await conn.query(
            `INSERT INTO gallery_images (wedding_id, image_url, thumbnail_url, title, sort_order) VALUES (?, ?, ?, ?, ?)`,
            [weddingId, g.image_url || g.src || g.imageUrl, g.thumbnail_url || null, g.title || g.name || '', g.sort_order || idx]
          );
        } catch (innerErr) {
          // fallback for schemas without thumbnail_url
          await conn.query(
            `INSERT INTO gallery_images (wedding_id, image_url, title, sort_order) VALUES (?, ?, ?, ?)`,
            [weddingId, g.image_url || g.src || g.imageUrl, g.title || g.name || '', g.sort_order || idx]
          );
        }
        idx += 1;
      }
    }

    await conn.query('DELETE FROM bank_qr_sections WHERE wedding_id = ?', [weddingId]);
    if (Array.isArray(safeQrSections)) {
      for (const q of safeQrSections) {
        await conn.query(
          `INSERT INTO bank_qr_sections (wedding_id, side, beneficiary_name, bank_name, account_number, qr_image_url) VALUES (?, ?, ?, ?, ?, ?)`,
          [weddingId, q.side, q.beneficiary_name, q.bank_name, q.account_number, q.qr_image_url]
        );
      }
    }

    await conn.commit();
    conn.release();

    return response.json({ ok: true, weddingId });
  } catch (error) {
    console.error('Failed to save wedding data:', error);
    try { logErrorLine(`POST /api/wedding error: ${error && error.stack ? error.stack : String(error)}`); } catch (_) {}
    try {
      if (conn) await conn.rollback();
      if (conn) conn.release();
    } catch (_) {}
    return response.status(500).json({ message: 'Failed to save wedding data' });
  }
});

// DELETE gallery image (admin-only if ADMIN_SECRET is set)
app.delete('/api/gallery/:id', async (req, res) => {
  try {
    const adminSecret = process.env.ADMIN_SECRET || '';
    if (adminSecret) {
      const provided = req.get('x-admin-secret') || '';
      if (!provided || provided !== adminSecret) {
        return res.status(403).json({ message: 'forbidden' });
      }
    }

    const id = Number(req.params.id);
    if (!id) return res.status(400).json({ message: 'invalid id' });

    const [rows] = await pool.query('SELECT image_url, thumbnail_url FROM gallery_images WHERE id = ?', [id]);
    if (!rows || rows.length === 0) return res.status(404).json({ message: 'not found' });
    const row = rows[0];

    await pool.query('DELETE FROM gallery_images WHERE id = ?', [id]);

    // remove files from disk if they are in our uploads dir
    try {
      const removeIfLocal = (url) => {
        if (!url) return;
        try {
          const parsed = new URL(url);
          const filename = path.basename(parsed.pathname);
          const candidate = path.join(uploadsDir, parsed.pathname.replace(/^\//, '').replace(/^uploads\//, ''));
          if (candidate.startsWith(uploadsDir)) {
            fs.unlink(candidate, () => {});
          }
        } catch (_) {
          // ignore invalid URL parsing
        }
      };
      removeIfLocal(row.image_url);
      removeIfLocal(row.thumbnail_url);
    } catch (fsErr) {
      console.warn('Failed to remove files during gallery delete', fsErr);
    }

    return res.json({ ok: true });
  } catch (err) {
    console.error('Failed to delete gallery image', err);
    return res.status(500).json({ message: 'failed' });
  }
});

// Upsert bank QR info for a side (groom/bride)
app.post('/api/qr', async (req, res) => {
  try {
    const payload = req.body || {};
    const side = payload.side;
    if (!side) return res.status(400).json({ message: 'missing side' });

    // determine wedding id
    let weddingId = Number(payload.wedding_id) || null;
    if (!weddingId) {
      const [rows] = await pool.query('SELECT id FROM weddings ORDER BY id ASC LIMIT 1');
      if (!rows || rows.length === 0) return res.status(400).json({ message: 'no wedding configured on server' });
      weddingId = rows[0].id;
    }

    // check if exists
    const [existing] = await pool.query('SELECT id FROM bank_qr_sections WHERE wedding_id = ? AND side = ?', [weddingId, side]);
    if (existing && existing.length > 0) {
      const id = existing[0].id;
      await pool.query(
        'UPDATE bank_qr_sections SET beneficiary_name = ?, bank_name = ?, account_number = ?, qr_image_url = ? WHERE id = ?',
        [payload.beneficiary_name || '', payload.bank_name || '', payload.account_number || '', payload.qr_image_url || '', id]
      );
      return res.json({ ok: true });
    }

    await pool.query(
      'INSERT INTO bank_qr_sections (wedding_id, side, beneficiary_name, bank_name, account_number, qr_image_url) VALUES (?, ?, ?, ?, ?, ?)',
      [weddingId, side, payload.beneficiary_name || '', payload.bank_name || '', payload.account_number || '', payload.qr_image_url || '']
    );

    return res.json({ ok: true });
  } catch (err) {
    console.error('Failed to upsert QR info', err);
    return res.status(500).json({ message: 'failed' });
  }
});

app.listen(port, () => {
  console.log(`Wedding API running on http://localhost:${port}`);
});

app.post('/api/rsvps', async (req, res) => {
  const payload = req.body;
  if (!payload || !payload.wedding_id || !payload.guest_name) {
    return res.status(400).json({ message: 'invalid payload' });
  }

  try {
    const [result] = await pool.query(
      'INSERT INTO rsvps (wedding_id, guest_name, `option`, message) VALUES (?, ?, ?, ?)',
      [payload.wedding_id, payload.guest_name, payload.option || '', payload.message || '']
    );
    return res.json({ ok: true, id: result.insertId });
  } catch (err) {
    console.error('Failed to insert rsvp', err);
    return res.status(500).json({ message: 'failed' });
  }
});

// central error logger / handler (logs to error.log and returns 500)
app.use(errorHandler);