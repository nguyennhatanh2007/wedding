import { createPoolFromEnv } from './db.js';

(async ()=>{
  const pool = createPoolFromEnv();
  try{
    const [rows] = await pool.query("SHOW TABLES");
    console.log(rows);
  }catch(e){
    console.error('err', e);
  }finally{ process.exit(0); }
})();
