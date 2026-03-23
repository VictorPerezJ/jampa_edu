const bcrypt = require('bcryptjs')

async function main() {
  const password = '09012016' // 👈 cambia por tu contraseña real
  const hash = await bcrypt.hash(password, 10)
  console.log('HASH:', hash)
}

main()