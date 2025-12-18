# Application de Gestion et Facturation

Application web complète de gestion d'activité et de facturation pour professionnels organisant des séminaires et formations.

## 🎯 Fonctionnalités

- **Gestion des devis** avec code couleur dynamique et rappels automatiques
- **Gestion des factures** avec système de relances intelligent (J-7, J-3, J, J+7)
- **To-Do List** dynamique avec catégorisation et priorités
- **Calendrier visuel** des échéances et formations
- **Dashboard** avec statistiques en temps réel
- **Notifications** automatiques pour éviter les oublis
- **Génération d'emails** de relance personnalisables
- **Import Excel** pour migration de données existantes

## 🛠️ Stack Technique

### Frontend
- React 18 avec TypeScript
- TailwindCSS pour le design
- React Router pour la navigation
- Zustand pour la gestion d'état
- React Query pour les requêtes API
- date-fns pour la gestion des dates

### Backend
- Node.js avec Express
- PostgreSQL comme base de données
- Prisma comme ORM
- JWT pour l'authentification
- node-cron pour les tâches planifiées

## 🚀 Installation

### Prérequis
- Node.js 18+ et npm
- PostgreSQL 14+

### Setup

1. Cloner le projet
```bash
git clone <repository-url>
cd gestion-facturation
```

2. Installer les dépendances
```bash
npm install
cd client && npm install
cd ../server && npm install
```

3. Configurer la base de données
```bash
# Créer une base de données PostgreSQL
createdb gestion_facturation

# Copier le fichier d'environnement
cp server/.env.example server/.env

# Éditer server/.env avec vos paramètres
# DATABASE_URL="postgresql://user:password@localhost:5432/gestion_facturation"
# JWT_SECRET="your-secret-key"
```

4. Initialiser la base de données
```bash
npm run prisma:migrate
npm run prisma:generate
npm run prisma:seed  # Optionnel: données de test
```

5. Lancer l'application
```bash
npm run dev
```

L'application sera accessible sur :
- Frontend: http://localhost:5173
- Backend: http://localhost:3000

## 📁 Structure du Projet

```
gestion-facturation/
├── client/                 # Frontend React
│   ├── src/
│   │   ├── components/     # Composants réutilisables
│   │   ├── pages/          # Pages principales
│   │   ├── hooks/          # Custom hooks
│   │   ├── utils/          # Fonctions utilitaires
│   │   └── types/          # Types TypeScript
│   └── package.json
│
├── server/                 # Backend Node.js
│   ├── routes/             # Routes API
│   ├── middleware/         # Middlewares Express
│   ├── services/           # Logique métier
│   ├── cron/               # Tâches planifiées
│   ├── prisma/             # Schéma et migrations
│   └── package.json
│
└── package.json            # Scripts globaux
```

## 🔑 Fonctionnalités Clés

### Code Couleur Dynamique

Les devis et factures utilisent un système de code couleur intelligent :
- 🟢 **VERT** : Plus de 7 jours avant échéance
- 🟡 **ORANGE** : 3-7 jours avant échéance
- 🔴 **ROUGE** : Moins de 3 jours ou dépassé

### Système de Relances Automatiques

- **J+1** après fin de formation : Rappel de facturation
- **J-7** avant échéance : Relance préventive
- **J-3** avant échéance : Alerte échéance proche
- **J** (échéance) : Notification jour d'échéance
- **J+7** après échéance : Alerte retard de paiement

### Import Excel

Import massif de données depuis Excel avec :
- Modèles téléchargeables pré-formatés
- Validation automatique des données
- Correction d'erreurs avant import
- Génération automatique des rappels

## 📊 API Endpoints

### Authentification
- `POST /api/auth/register` - Créer un compte
- `POST /api/auth/login` - Se connecter
- `GET /api/auth/me` - Utilisateur connecté

### Devis
- `GET /api/devis` - Liste des devis
- `POST /api/devis` - Créer un devis
- `GET /api/devis/:id` - Détails d'un devis
- `PATCH /api/devis/:id` - Modifier un devis
- `DELETE /api/devis/:id` - Supprimer un devis
- `POST /api/devis/:id/generer-facture` - Générer facture

### Factures
- `GET /api/factures` - Liste des factures
- `POST /api/factures` - Créer une facture
- `GET /api/factures/:id` - Détails d'une facture
- `PATCH /api/factures/:id` - Modifier une facture
- `DELETE /api/factures/:id` - Supprimer une facture
- `PATCH /api/factures/:id/reglee` - Marquer comme réglée
- `POST /api/factures/:id/generer-email-relance` - Générer email

### Notifications
- `GET /api/notifications` - Liste des notifications
- `PATCH /api/notifications/:id/lue` - Marquer comme lue
- `DELETE /api/notifications/:id` - Archiver

### Tâches
- `GET /api/taches` - Liste des tâches
- `POST /api/taches` - Créer une tâche
- `PATCH /api/taches/:id` - Modifier une tâche
- `PATCH /api/taches/:id/complete` - Marquer comme complète
- `DELETE /api/taches/:id` - Supprimer une tâche

## 🧪 Tests

```bash
# Tests unitaires
npm run test

# Tests avec coverage
npm run test:coverage
```

## 📦 Déploiement

```bash
# Build du frontend
npm run build

# Lancer en production
npm start
```

## 📝 Licence

ISC

## 👥 Support

Pour toute question ou assistance, veuillez ouvrir une issue sur GitHub.
