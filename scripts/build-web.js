const fs = require('node:fs');

fs.cpSync('app/src/main/assets', 'web-dist', { recursive: true });
fs.writeFileSync(
	'web-dist/supabase-config.js',
	`export const SUPABASE_URL = ${JSON.stringify(process.env.SUPABASE_URL || '')};\n` +
	`export const SUPABASE_ANON_KEY = ${JSON.stringify(process.env.SUPABASE_ANON_KEY || '')};\n`
);
