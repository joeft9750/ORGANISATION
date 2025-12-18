import express from 'express';
import { PrismaClient } from '@prisma/client';
import XLSX from 'xlsx';
import { authenticateToken } from '../middleware/auth.js';
import { generateDevisNumero, generateFactureNumero } from '../utils/generators.js';
import { parseExcelDate } from '../utils/dateHelpers.js';

const router = express.Router();
const prisma = new PrismaClient();

// All routes require authentication
router.use(authenticateToken);

// Download template
router.get('/template/:type', async (req, res, next) => {
  try {
    const { type } = req.params;

    if (type !== 'factures' && type !== 'devis') {
      return res.status(400).json({ error: 'Type invalide. Utilisez "factures" ou "devis".' });
    }

    // Create workbook
    const wb = XLSX.utils.book_new();

    // Instructions sheet
    const instructions = type === 'factures'
      ? [
          ['Guide d\'importation de factures'],
          [],
          ['Instructions:'],
          ['1. Remplissez les colonnes ci-dessous avec vos données'],
          ['2. Les colonnes avec * sont obligatoires'],
          ['3. Les dates doivent être au format JJ/MM/AAAA (ex: 15/01/2024)'],
          ['4. Les montants sont en euros (ex: 1500.50)'],
          ['5. Sauvegardez ce fichier et importez-le dans l\'application'],
          [],
          ['Variables disponibles pour les emails:'],
          ['{numero} - Numéro de facture'],
          ['{client_nom} - Nom du client'],
          ['{montant} - Montant TTC'],
          ['{date_emission} - Date d\'émission'],
          ['{date_echeance} - Date d\'échéance'],
          ['{objet} - Objet de la facture']
        ]
      : [
          ['Guide d\'importation de devis'],
          [],
          ['Instructions:'],
          ['1. Remplissez les colonnes ci-dessous avec vos données'],
          ['2. Les colonnes avec * sont obligatoires'],
          ['3. Les dates doivent être au format JJ/MM/AAAA (ex: 15/01/2024)'],
          ['4. Les montants sont en euros (ex: 1500.50)'],
          ['5. Sauvegardez ce fichier et importez-le dans l\'application']
        ];

    const wsInstructions = XLSX.utils.aoa_to_sheet(instructions);
    XLSX.utils.book_append_sheet(wb, wsInstructions, 'Instructions');

    // Data sheet
    const dataHeaders = type === 'factures'
      ? [['N° Facture*', 'Nom Formation*', 'Date Règlement (JJ/MM/AAAA)*', 'Montant (€)*', 'Client*', 'Email Client']]
      : [['N° Devis*', 'Formation/Séminaire*', 'Date Début*', 'Date Fin*', 'Montant (€)*', 'Client*', 'Email Client', 'Entreprise']];

    const exampleRow = type === 'factures'
      ? [['F2024-001', 'Formation Management', '15/02/2024', '1500', 'SARL FormaPro', 'contact@formapro.fr']]
      : [['D2024-001', 'Séminaire Leadership', '10/03/2024', '12/03/2024', '3000', 'SARL FormaPro', 'contact@formapro.fr', 'FormaPro SARL']];

    const wsData = XLSX.utils.aoa_to_sheet([...dataHeaders, ...exampleRow]);
    XLSX.utils.book_append_sheet(wb, wsData, 'Données');

    // Generate buffer
    const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

    // Send file
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=Modele_${type === 'factures' ? 'Factures' : 'Devis'}.xlsx`);
    res.send(buffer);
  } catch (error) {
    next(error);
  }
});

// Validate uploaded file
router.post('/validate', async (req, res, next) => {
  try {
    const { data, type } = req.body;

    if (!data || !type) {
      return res.status(400).json({ error: 'Données et type requis.' });
    }

    const errors = [];
    const validated = [];

    for (let i = 0; i < data.length; i++) {
      const row = data[i];
      const rowErrors = [];

      if (type === 'factures') {
        if (!row.numero) rowErrors.push('Numéro de facture manquant');
        if (!row.formation) rowErrors.push('Nom de formation manquant');
        if (!row.date_reglement) rowErrors.push('Date de règlement manquante');
        if (!row.montant) rowErrors.push('Montant manquant');
        if (!row.client) rowErrors.push('Nom du client manquant');

        // Validate date format
        if (row.date_reglement) {
          const parsedDate = parseExcelDate(row.date_reglement);
          if (!parsedDate) {
            rowErrors.push('Format de date invalide (utilisez JJ/MM/AAAA)');
          }
        }

        // Validate montant is a number
        if (row.montant && isNaN(parseFloat(row.montant))) {
          rowErrors.push('Montant invalide (utilisez un nombre)');
        }
      } else {
        if (!row.numero) rowErrors.push('Numéro de devis manquant');
        if (!row.formation) rowErrors.push('Nom de formation manquant');
        if (!row.date_debut) rowErrors.push('Date de début manquante');
        if (!row.date_fin) rowErrors.push('Date de fin manquante');
        if (!row.montant) rowErrors.push('Montant manquant');
        if (!row.client) rowErrors.push('Nom du client manquant');

        // Validate dates
        if (row.date_debut && !parseExcelDate(row.date_debut)) {
          rowErrors.push('Format de date de début invalide');
        }
        if (row.date_fin && !parseExcelDate(row.date_fin)) {
          rowErrors.push('Format de date de fin invalide');
        }

        // Validate montant
        if (row.montant && isNaN(parseFloat(row.montant))) {
          rowErrors.push('Montant invalide');
        }
      }

      if (rowErrors.length > 0) {
        errors.push({
          row: i + 1,
          errors: rowErrors,
          data: row
        });
      } else {
        validated.push(row);
      }
    }

    res.json({
      valid: errors.length === 0,
      totalRows: data.length,
      validRows: validated.length,
      errorRows: errors.length,
      errors,
      validated
    });
  } catch (error) {
    next(error);
  }
});

// Execute import
router.post('/execute', async (req, res, next) => {
  try {
    const { data, type } = req.body;
    const userId = req.user.userId;

    if (!data || !type) {
      return res.status(400).json({ error: 'Données et type requis.' });
    }

    const results = {
      success: 0,
      errors: [],
      created: []
    };

    for (const row of data) {
      try {
        if (type === 'factures') {
          const facture = await prisma.facture.create({
            data: {
              userId,
              numero: row.numero,
              clientNom: row.client || 'Client inconnu',
              clientEmail: row.email || null,
              objet: row.formation,
              dateEmission: new Date(),
              dateEcheance: parseExcelDate(row.date_reglement),
              montantTtc: parseFloat(row.montant) || 0,
              statut: 'en_attente'
            }
          });

          results.created.push(facture);
          results.success++;
        } else {
          const devis = await prisma.devis.create({
            data: {
              userId,
              numero: row.numero,
              clientNom: row.client || 'Client inconnu',
              clientEmail: row.email || null,
              clientEntreprise: row.entreprise || null,
              objet: row.formation,
              dateDebut: parseExcelDate(row.date_debut),
              dateFin: parseExcelDate(row.date_fin),
              montantTtc: parseFloat(row.montant) || 0,
              statut: 'accepte'
            }
          });

          results.created.push(devis);
          results.success++;
        }
      } catch (error) {
        results.errors.push({
          row,
          error: error.message
        });
      }
    }

    res.json(results);
  } catch (error) {
    next(error);
  }
});

export default router;
