const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

test('migration protege user_favorites pelo uid em leitura e escrita', () => {
  const sql = fs.readFileSync('supabase/migrations/20261217170000_proteger_favoritos_por_usuario.sql', 'utf8');
  assert.match(sql, /ALTER TABLE public\.user_favorites ENABLE ROW LEVEL SECURITY/i);
  assert.match(sql, /AS PERMISSIVE[\s\S]*FOR ALL[\s\S]*TO authenticated[\s\S]*USING \(\(select auth\.uid\(\)\) = user_id\)[\s\S]*WITH CHECK \(\(select auth\.uid\(\)\) = user_id\)/i);
  assert.match(sql, /AS RESTRICTIVE[\s\S]*FOR ALL[\s\S]*TO authenticated[\s\S]*USING \(\(select auth\.uid\(\)\) = user_id\)[\s\S]*WITH CHECK \(\(select auth\.uid\(\)\) = user_id\)/i);
});
