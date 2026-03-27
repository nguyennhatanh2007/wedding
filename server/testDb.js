import { createPoolFromEnv } from './db.js';

(async function(){
  const pool = createPoolFromEnv();
  try{
    const [weddingRows] = await pool.query('SELECT * FROM weddings ORDER BY id ASC LIMIT 1');
    console.log('weddingRows length', weddingRows.length);
    console.log(weddingRows[0]);
    const weddingId = weddingRows[0]?.id;
    const [coupleRows] = await pool.query('SELECT * FROM couple_profiles WHERE wedding_id = ? ORDER BY side ASC', [weddingId]);
    console.log('coupleRows length', coupleRows.length);
    const [eventRows] = await pool.query('SELECT * FROM wedding_events WHERE wedding_id = ? ORDER BY sort_order ASC', [weddingId]);
    console.log('eventRows length', eventRows.length);
    const [rsvpRows] = await pool.query('SELECT id, guest_name, `option`, message, created_at FROM rsvps WHERE wedding_id = ? ORDER BY created_at DESC', [weddingId]);
    console.log('rsvps length', rsvpRows.length);
  }catch(e){
    console.error('DB test error', e && e.stack ? e.stack : e);
  } finally{
    process.exit(0);
  }
})();
