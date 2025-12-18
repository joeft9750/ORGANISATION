import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Generate a unique devis number in format DAAAA-NNN
 * Example: D2024-001
 */
export async function generateDevisNumero() {
  const year = new Date().getFullYear();
  const prefix = `D${year}-`;

  // Find the last devis with this year's prefix
  const lastDevis = await prisma.devis.findFirst({
    where: {
      numero: {
        startsWith: prefix
      }
    },
    orderBy: {
      numero: 'desc'
    }
  });

  let nextNumber = 1;

  if (lastDevis) {
    // Extract number from format D2024-001
    const lastNumber = parseInt(lastDevis.numero.split('-')[1]);
    if (!isNaN(lastNumber)) {
      nextNumber = lastNumber + 1;
    }
  }

  // Format with leading zeros (001, 002, etc.)
  const numero = `${prefix}${String(nextNumber).padStart(3, '0')}`;

  return numero;
}

/**
 * Generate a unique facture number in format FAAAA-NNN
 * Example: F2024-001
 */
export async function generateFactureNumero() {
  const year = new Date().getFullYear();
  const prefix = `F${year}-`;

  // Find the last facture with this year's prefix
  const lastFacture = await prisma.facture.findFirst({
    where: {
      numero: {
        startsWith: prefix
      }
    },
    orderBy: {
      numero: 'desc'
    }
  });

  let nextNumber = 1;

  if (lastFacture) {
    // Extract number from format F2024-001
    const lastNumber = parseInt(lastFacture.numero.split('-')[1]);
    if (!isNaN(lastNumber)) {
      nextNumber = lastNumber + 1;
    }
  }

  // Format with leading zeros (001, 002, etc.)
  const numero = `${prefix}${String(nextNumber).padStart(3, '0')}`;

  return numero;
}
