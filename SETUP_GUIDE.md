# Guide de Configuration et Installation

## État actuel du projet

✅ **Complété:**
- Structure complète du projet (frontend + backend)
- Base de données PostgreSQL avec Prisma (schéma complet)
- Système d'authentification (JWT + bcrypt)
- Backend complet avec toutes les routes API
- Services et utilitaires backend (email, cron, generators)
- Tâches cron pour notifications automatiques
- Frontend React + TypeScript + TailwindCSS
- Composants de base et pages principales
- Système de routing et layout
- Store Zustand pour l'authentification

🚧 **En cours / À compléter:**
- Pages frontend détaillées (Devis, Factures, Todo, etc.)
- Composants UI avancés
- Formulaires de création/édition
- Calendrier visuel
- Import Excel avec interface
- Tests

## Installation

### 1. Prérequis

- Node.js 18+ et npm
- PostgreSQL 14+
- Git

### 2. Installation des dépendances

```bash
# Dépendances racine
npm install

# Dépendances backend
cd server
npm install

# Dépendances frontend
cd ../client
npm install
```

### 3. Configuration de la base de données

```bash
# Créer la base de données PostgreSQL
createdb gestion_facturation

# Ou via psql
psql -U postgres
CREATE DATABASE gestion_facturation;
\q
```

### 4. Variables d'environnement

```bash
# Copier le fichier d'exemple
cd server
cp .env.example .env

# Éditer server/.env et configurer :
```

**server/.env:**
```env
DATABASE_URL="postgresql://USERNAME:PASSWORD@localhost:5432/gestion_facturation"
JWT_SECRET="GENERER_UNE_CLE_SECURISEE_ICI"
PORT=3000
NODE_ENV=development
FRONTEND_URL="http://localhost:5173"
ENABLE_CRON=true
NOTIFICATION_HOUR=8
```

**Générer un JWT secret sécurisé:**
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### 5. Initialiser la base de données

```bash
cd server

# Générer le client Prisma
npx prisma generate

# Exécuter les migrations
npx prisma migrate dev --name init

# (Optionnel) Ouvrir Prisma Studio pour visualiser la DB
npx prisma studio
```

### 6. Lancer l'application

**Option 1: Tout en même temps (recommandé)**
```bash
# Depuis la racine du projet
npm run dev
```

**Option 2: Séparément**
```bash
# Terminal 1: Backend
cd server
npm run dev

# Terminal 2: Frontend
cd client
npm run dev
```

L'application sera accessible sur:
- Frontend: http://localhost:5173
- Backend: http://localhost:3000
- API: http://localhost:3000/api

## Structure du projet

```
gestion-facturation/
├── client/                 # Frontend React
│   ├── src/
│   │   ├── components/     # Composants réutilisables
│   │   ├── pages/          # Pages principales
│   │   ├── store/          # Zustand stores
│   │   ├── lib/            # API client
│   │   ├── types/          # Types TypeScript
│   │   ├── utils/          # Utilitaires
│   │   ├── App.tsx
│   │   └── main.tsx
│   └── package.json
│
├── server/                 # Backend Node.js
│   ├── routes/             # Routes API
│   ├── middleware/         # Middlewares
│   ├── services/           # Services métier
│   ├── cron/               # Tâches planifiées
│   ├── utils/              # Utilitaires
│   ├── prisma/             # Schéma et migrations
│   └── index.js
│
└── package.json            # Scripts globaux
```

## Fonctionnalités implémentées (Backend)

### API Endpoints disponibles

**Authentification:**
- `POST /api/auth/register` - Créer un compte
- `POST /api/auth/login` - Se connecter
- `GET /api/auth/me` - Utilisateur connecté

**Devis:**
- `GET /api/devis` - Liste des devis
- `POST /api/devis` - Créer un devis
- `GET /api/devis/:id` - Détails
- `PATCH /api/devis/:id` - Modifier
- `DELETE /api/devis/:id` - Supprimer
- `POST /api/devis/:id/generer-facture` - Générer facture

**Factures:**
- `GET /api/factures` - Liste des factures
- `POST /api/factures` - Créer
- `GET /api/factures/:id` - Détails
- `PATCH /api/factures/:id` - Modifier
- `DELETE /api/factures/:id` - Supprimer
- `PATCH /api/factures/:id/reglee` - Marquer payée
- `POST /api/factures/:id/generer-email-relance` - Email relance

**Tâches:**
- `GET /api/taches` - Liste
- `POST /api/taches` - Créer
- `PATCH /api/taches/:id` - Modifier
- `DELETE /api/taches/:id` - Supprimer

**Notifications:**
- `GET /api/notifications` - Liste
- `GET /api/notifications/unread/count` - Nombre non lues
- `PATCH /api/notifications/:id/lue` - Marquer lue
- `DELETE /api/notifications/:id` - Supprimer

**Dashboard:**
- `GET /api/dashboard/stats` - Statistiques

**Événements:**
- `GET /api/events` - Événements calendrier

**Import:**
- `GET /api/import/template/:type` - Télécharger modèle
- `POST /api/import/validate` - Valider données
- `POST /api/import/execute` - Exécuter import

**Paramètres:**
- `PATCH /api/settings/profile` - Modifier profil
- `GET /api/settings/email-templates` - Modèles emails
- `GET /api/settings/export/json` - Exporter données

### Tâches cron automatiques

- **8h00 chaque jour:** Génération notifications facturation (J+1) et relances (J-7, J-3, J, J+7)
- **2h00 chaque jour:** Nettoyage tâches complètes et anciennes notifications

## Prochaines étapes de développement

### Frontend à compléter:

1. **Pages Devis:**
   - Liste avec tableau filtrable et code couleur
   - Formulaire création/édition
   - Page détail avec bouton "Générer facture"

2. **Pages Factures:**
   - Liste avec code couleur et filtres
   - Formulaire création/édition
   - Bouton "Marquer comme réglée"
   - Génération email de relance

3. **To-Do List:**
   - Liste avec cases à cocher
   - Ajout/édition/suppression
   - Filtres par catégorie et priorité

4. **Calendrier:**
   - Vue calendrier avec react-big-calendar
   - Affichage devis, factures, relances
   - Filtres par type d'événement

5. **Import Excel:**
   - Interface upload fichier
   - Prévisualisation et validation
   - Correction erreurs
   - Confirmation import

6. **Notifications:**
   - Centre de notifications (dropdown)
   - Liste avec actions
   - Marquage lu/non lu

7. **Paramètres:**
   - Modification profil
   - Gestion modèles emails
   - Export de données

## Tests

```bash
# À implémenter
npm run test
```

## Déploiement

### Build production

```bash
# Build frontend
cd client
npm run build

# Le dossier dist/ contient les fichiers statiques
```

### Déploiement recommandé

- **Backend:** Heroku, Railway, Render, VPS
- **Frontend:** Vercel, Netlify, Cloudflare Pages
- **Base de données:** Heroku Postgres, Supabase, Railway

## Support

Pour toute question ou problème:
1. Vérifier les logs du serveur
2. Vérifier la connexion à la base de données
3. Vérifier les variables d'environnement
4. Consulter la documentation Prisma: https://www.prisma.io/docs

## Licence

ISC
