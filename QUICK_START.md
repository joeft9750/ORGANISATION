# 🚀 Guide de Démarrage Rapide - 2ᵉ CERVEAU

## ⚠️ Prérequis Obligatoires

Avant de lancer l'application, vous devez avoir :

### 1. Node.js et npm
```bash
# Vérifier l'installation
node --version  # Doit être v18 ou supérieur
npm --version
```

Si Node.js n'est pas installé : https://nodejs.org/

### 2. PostgreSQL
```bash
# Vérifier l'installation
psql --version  # Doit être v14 ou supérieur
```

#### Installation PostgreSQL :

**Sur macOS (avec Homebrew) :**
```bash
brew install postgresql@15
brew services start postgresql@15
```

**Sur Ubuntu/Debian :**
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
```

**Sur Windows :**
- Télécharger depuis https://www.postgresql.org/download/windows/
- Ou utiliser Docker (voir section Docker ci-dessous)

### 3. Créer la base de données

```bash
# Se connecter à PostgreSQL
psql -U postgres

# Créer la base de données
CREATE DATABASE gestion_facturation;

# Quitter
\q
```

## 📦 Installation (Déjà fait ✅)

Les dépendances sont déjà installées :
- ✅ Dépendances racine
- ✅ Dépendances serveur
- ✅ Dépendances client

## 🔧 Configuration

### 1. Configurer l'environnement

Le fichier `server/.env` a été créé avec des valeurs par défaut.

**⚠️ IMPORTANT**: Modifiez ces valeurs selon votre configuration :

```bash
cd server
nano .env  # ou vim .env, ou ouvrez dans votre éditeur
```

Contenu à vérifier/modifier :
```env
# ADAPTEZ CETTE LIGNE selon votre config PostgreSQL
DATABASE_URL="postgresql://USERNAME:PASSWORD@localhost:5432/gestion_facturation"

# Exemples courants :
# DATABASE_URL="postgresql://postgres:postgres@localhost:5432/gestion_facturation"
# DATABASE_URL="postgresql://root:root@localhost:5432/gestion_facturation"
# DATABASE_URL="postgresql://votre_user:votre_password@localhost:5432/gestion_facturation"

JWT_SECRET="dev-secret-key-change-in-production"
PORT=3000
FRONTEND_URL="http://localhost:5173"
ENABLE_CRON=true
```

### 2. Initialiser Prisma

```bash
cd server

# Générer le client Prisma
npx prisma generate

# Créer les tables dans la base de données
npx prisma migrate dev --name init

# (Optionnel) Voir la base de données
npx prisma studio
```

Si `prisma generate` échoue avec une erreur 403, essayez :
```bash
PRISMA_ENGINES_CHECKSUM_IGNORE_MISSING=1 npx prisma generate
```

## 🚀 Lancement de l'Application

### Option 1 : Tout en même temps (Recommandé)

```bash
# Depuis la racine du projet
npm run dev
```

Cela lance automatiquement :
- Backend sur http://localhost:3000
- Frontend sur http://localhost:5173

### Option 2 : Séparément (pour debug)

**Terminal 1 - Backend :**
```bash
cd server
npm run dev
```

**Terminal 2 - Frontend :**
```bash
cd client
npm run dev
```

## 🎉 Accéder à l'Application

Une fois lancée, ouvrez votre navigateur :

👉 **http://localhost:5173**

Vous verrez la page de connexion avec le cerveau 🧠

## 📝 Créer votre Premier Compte

1. Cliquez sur "S'inscrire"
2. Remplissez le formulaire
3. Cliquez sur "Créer mon compte"
4. Vous serez automatiquement connecté et redirigé vers le dashboard !

## 🐛 Dépannage

### Erreur : "Cannot connect to database"

**Problème** : PostgreSQL n'est pas lancé ou les identifiants sont incorrects.

**Solution** :
```bash
# Vérifier que PostgreSQL tourne
# macOS (Homebrew)
brew services list | grep postgres

# Linux
sudo systemctl status postgresql

# Vérifier la connexion
psql -U postgres -d gestion_facturation
```

Si connexion refusée, vérifiez le `DATABASE_URL` dans `.env`

### Erreur : "Port 3000 already in use"

**Solution** :
```bash
# Tuer le processus qui utilise le port
# macOS/Linux
lsof -ti:3000 | xargs kill -9

# Ou changez le port dans server/.env
PORT=3001
```

### Erreur : "Prisma Client not found"

**Solution** :
```bash
cd server
npx prisma generate
```

### Erreur : "ECONNREFUSED" lors de la connexion au backend

**Vérifications** :
1. Le backend tourne-t-il ? Regardez le terminal
2. Le port est-il correct ? (3000 par défaut)
3. Y a-t-il des erreurs dans les logs du backend ?

## 🐳 Alternative : Utiliser Docker (Facile!)

Si vous avez Docker installé, c'est plus simple :

**1. Créer docker-compose.yml à la racine :**

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15
    environment:
      POSTGRES_DB: gestion_facturation
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

**2. Lancer PostgreSQL :**
```bash
docker-compose up -d
```

**3. Le DATABASE_URL sera :**
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/gestion_facturation"
```

**4. Continuer avec l'installation normale**

## 📱 Fonctionnalités Disponibles

Une fois connecté, vous aurez accès à :

- 🧠 **Dashboard** - Vue d'ensemble avec statistiques
- 📄 **Devis** - Gestion complète des devis
- 💰 **Factures** - Suivi des factures et paiements
- ☑️ **To-Do List** - Liste de tâches dynamique
- 📅 **Calendrier** - Vue calendrier des échéances
- 🔔 **Notifications** - Alertes et rappels automatiques
- 📥 **Import Excel** - Import massif de données
- ⚙️ **Paramètres** - Configuration du profil

## 🔥 Fonctionnalités Automatiques

L'application gère automatiquement :

- ✅ **Rappel J+1** : Notification le lendemain de la fin d'une formation pour facturer
- ✅ **Relance J-7** : Email de relance préventive 7 jours avant échéance
- ✅ **Relance J-3** : Alerte 3 jours avant échéance
- ✅ **Relance J** : Notification le jour de l'échéance
- ✅ **Relance J+7** : Alerte retard de paiement
- ✅ **Code couleur** : Vert → Orange → Rouge selon l'urgence
- ✅ **Génération d'emails** : Templates personnalisables

## 🆘 Support

Si vous rencontrez des problèmes :

1. Vérifiez que PostgreSQL tourne
2. Vérifiez le fichier `.env`
3. Regardez les logs du serveur pour les erreurs
4. Essayez de relancer `npx prisma generate` et `npx prisma migrate dev`

## 📚 Documentation Complète

Pour plus de détails, consultez :
- `README.md` - Vue d'ensemble du projet
- `SETUP_GUIDE.md` - Guide d'installation détaillé
- `server/prisma/schema.prisma` - Schéma de la base de données

---

**Bon développement ! 🚀**

Si tout fonctionne, vous devriez voir le magnifique design "2ᵉ CERVEAU" avec les cartes ! 🧠
