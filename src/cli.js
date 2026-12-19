import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { openDb, upsert } from './db.js';
import { validateRecord } from './schema.js';

const [command, argument] = process.argv.slice(2);
const usage = 'Usage: node src/cli.js init|import <input.jsonl>|export <output.csv>|status|check-kobold';
function csv(value) { return '"' + String(value ?? '').replaceAll('"','""') + '"'; }
async function run() {
  if (command === 'check-kobold') {
    const base = (process.env.KOBOLD_URL || 'http://127.0.0.1:5001').replace(/[/]+$/, '');
    const url = new URL(base);
    if (!['127.0.0.1','localhost','::1','[::1]'].includes(url.hostname)) throw new Error('Phase 1 only permits local KoboldCpp connections');
    const res = await fetch(`${base}/v1/models`, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) throw new Error(`KoboldCpp HTTP ${res.status}`);
    const data = await res.json();
    console.log('KoboldCpp API reachable. Models:', (data.data || []).map(x => x.id));
    return;
  }
  if (!['init','import','export','status'].includes(command)) throw new Error(usage);
  const db = openDb();
  try {
    if (command === 'init') console.log('Database initialized.');
    if (command === 'status') console.log('Stored records:', db.prepare('SELECT count(*) AS n FROM posts').get().n);
    if (command === 'import') {
      if (!argument) throw new Error(usage);
      let n=0, failed=0, lineNumber=0;
      const input = readline.createInterface({ input: fs.createReadStream(argument, {encoding:'utf8'}), crlfDelay: Infinity });
      for await (const line of input) {
        lineNumber++; if (!line.trim()) continue;
        try { upsert(db, validateRecord(JSON.parse(line))); n++; }
        catch(e) { failed++; console.error(`Line ${lineNumber}: ${e.message}`); }
      }
      console.log(`Imported/updated: ${n}; rejected: ${failed}`);
      if (failed) process.exitCode=2;
    }
    if (command === 'export') {
      if (!argument) throw new Error(usage);
      const columns = ['platform','post_id','published_at','collected_at','content','source_url','language','topic','reply_to','engagement','classification','confidence'];
      const output = path.resolve(argument);
      fs.mkdirSync(path.dirname(output), {recursive:true});
      const rows = db.prepare('SELECT * FROM posts ORDER BY published_at, platform, post_id').all();
      fs.writeFileSync(output, [columns.map(csv).join(','),...rows.map(r => columns.map(c=>csv(r[c])).join(','))].join('\n')+'\n');
      console.log(`Exported ${rows.length} records to ${output}`);
    }
  } finally { db.close(); }
}
run().catch(e => { console.error(e.message); process.exitCode=1; });
