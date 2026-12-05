import { createServer } from 'node:http';
import handler from '../api/index.ts';
createServer(handler).listen(5099, '127.0.0.1', () => {
  console.log('Momentum Supabase API listening on http://127.0.0.1:5099');
});
