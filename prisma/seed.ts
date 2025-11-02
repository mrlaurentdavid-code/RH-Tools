import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcrypt'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Créer l'utilisateur admin par défaut
  const hashedPassword = await bcrypt.hash('ApexHorizon2025!', 10)

  const user = await prisma.user.upsert({
    where: { email: 'admin@apex-horizon.com' },
    update: {},
    create: {
      email: 'admin@apex-horizon.com',
      password: hashedPassword,
      name: 'Admin Apex Horizon',
    },
  })

  console.log('✅ Created user:', user.email)

  // Créer le template par défaut
  const template = await prisma.template.upsert({
    where: { name: 'default' },
    update: {},
    create: {
      name: 'default',
      content: `Employé: {firstName} {lastName}
Prime CA: {commissionCA}€
Prime produit: {commissionProducts}€
Pourboire: {tips}€
Congés: {leaves}`,
      isActive: true,
    },
  })

  console.log('✅ Created template:', template.name)

  console.log('✨ Database seeded successfully!')
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
