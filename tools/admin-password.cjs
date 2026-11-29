/**
 * Membuat hash password untuk akun admin (password tidak disimpan di mana pun).
 *   node tools/admin-password.cjs "password-baru-minimal-10"
 * Hasilnya ditempel di admin-config.php pada 'users' => [ 'nama' => ['hash' => '...'] ].
 * Format sama dengan public/admin/api/lib/core.php: pbkdf2$sha256$ITERASI$GARAM$HASH.
 */
const crypto = require('crypto');

function hash(password) {
  const salt = crypto.randomBytes(16);
  const iter = 210000;
  const out = crypto.pbkdf2Sync(password, salt, iter, 32, 'sha256');
  return `pbkdf2$sha256$${iter}$${salt.toString('base64')}$${out.toString('base64')}`;
}

module.exports = { hash };

if (require.main === module) {
  const pw = process.argv[2];
  if (!pw || pw.length < 10) {
    console.error('Pemakaian: node tools/admin-password.cjs "password-minimal-10-karakter"');
    process.exit(1);
  }
  console.log(hash(pw));
}
