# 💈 Los Greengos Salary Generator

Générateur automatique de déclarations de salaires pour Los Greengos SASU.

## 🎯 Vue d'ensemble

Application web locale qui automatise la génération des déclarations mensuelles de salaires à partir des exports Excel Planity. Calcule automatiquement les primes CA, primes produits et pourboires selon les règles de commission définies.

## ✨ Fonctionnalités

### ✅ Phase 1 - MVP (Complété)

- **Authentification**
  - Login sécurisé avec JWT
  - Session persistante (30 jours)
  - Protection des routes

- **Gestion des employés**
  - CRUD complet (Créer, Lire, Modifier, Désactiver)
  - Règles de commission personnalisables par employé
  - Matching automatique avec les noms Planity
  - 3 paliers par défaut : 6000€/100€, 7500€/350€, 8500€/650€

- **Upload & Parsing Excel**
  - Drag & drop de fichiers Excel Planity
  - Parsing automatique des feuilles "Stats collaborateurs" et "Montant pourboires"
  - Détection automatique de la période depuis le nom de fichier
  - Validation des données

- **Calculs automatiques**
  - Prime CA : Palier le plus élevé atteint (non cumulatif)
  - Prime Produits : 20% sur CA HT (CA TTC / 1.20 × 0.20)
  - Pourboires : Extraction depuis Excel
  - Congés : Formatage automatique

- **Génération de déclarations**
  - Template personnalisable avec variables
  - Génération individuelle ou groupée
  - Copie en un clic vers le presse-papier
  - Sauvegarde automatique en base de données

- **Historique & Rapports**
  - Liste de tous les rapports générés
  - Consultation des rapports historiques
  - Détails par employé
  - Suppression de rapports

### 🔄 Phase 2 - En cours
- Gestion complète des congés
- Calendrier visuel
- Calcul automatique des jours ouvrés

### 📊 Phase 3 - Planifié
- Statistiques par employé (évolution CA, primes)
- Dashboard global du salon
- Exports Excel/CSV/PDF
- Gestion avancée des templates

## 🚀 Installation

### Prérequis
- Node.js 18+
- npm ou pnpm

### Setup

```bash
# Cloner le repository
git clone https://github.com/mrlaurentdavid-code/los-greengos-salary.git
cd los-greengos-salary

# Installer les dépendances
npm install

# Créer le fichier .env
cp .env.example .env

# Initialiser la base de données
npx prisma db push
npm run db:seed

# Lancer le serveur de développement
npm run dev
```

L'application sera disponible sur **http://localhost:3030**

### Credentials par défaut
- **Email:** `admin@los-greengos.com`
- **Password:** `LosGreengos2025!`

⚠️ **Important:** Changez le mot de passe après la première connexion !

## 📊 Format des exports Planity

L'application attend un fichier Excel avec :

### Nom de fichier
```
export-DD-MM-YYYY-DD-MM-YYYY_xxx.xlsx
Exemple: export-01-10-2025-31-10-2025_abc123.xlsx
```

### Feuilles Excel requises

1. **Stats collaborateurs**
   - Colonnes : Collaborateur, CA prestations, CA produits, CA Total

2. **Montant pourboires par collab**
   - Colonnes : Collaborateur, Pourboire Total

## 💡 Utilisation

### 1. Créer les employés

1. Aller dans **Employés** > **Nouvel employé**
2. Remplir :
   - Prénom, Nom
   - **Nom Planity** : Le nom exact utilisé dans l'export Excel (ex: "Kael")
   - Salaire de base
   - Taux de commission produits (défaut: 0.20 = 20%)
3. Les règles de commission par défaut sont créées automatiquement
4. Modifier les règles si nécessaire dans la page d'édition

### 2. Générer un rapport

1. Aller dans **Générer**
2. Uploader l'export Excel Planity (drag & drop ou sélection)
3. Vérifier les données dans la page de review
4. Copier les déclarations individuellement ou toutes en une fois

### 3. Consulter l'historique

1. Aller dans **Rapports**
2. Voir tous les rapports générés
3. Cliquer sur "Voir" pour consulter un rapport spécifique
4. Supprimer les rapports obsolètes si nécessaire

## 🧮 Règles de calcul

### Prime CA (Prestations)
```
Si CA Prestations ≥ 8500€ → Prime = 650€
Si CA Prestations ≥ 7500€ → Prime = 350€
Si CA Prestations ≥ 6000€ → Prime = 100€
Sinon → Prime = 0€
```
⚠️ **Non cumulatif** : Seul le palier le plus élevé atteint est appliqué.

### Prime Produits
```
CA Produits HT = CA Produits TTC / 1.20
Prime Produits = CA Produits HT × 0.20 (20%)
```

### Exemple de calcul complet

**Kael - Octobre 2025**
- CA Prestations TTC: 8665.00€
- CA Produits TTC: 561.80€
- Pourboires: 35€

**Calculs:**
```
Prime CA:
  8665€ ≥ 8500€ → 650€

Prime Produits:
  CA HT = 561.80 / 1.20 = 468.17€
  Prime = 468.17 × 0.20 = 93.63€

Total primes: 650 + 93.63 + 35 = 778.63€
```

## 🗂️ Structure du projet

```
los-greengos-salary/
├── app/
│   ├── (auth)/              # Authentification
│   ├── (dashboard)/         # Pages protégées
│   │   ├── employees/       # CRUD employés
│   │   ├── generate/        # Génération de rapports
│   │   ├── reports/         # Historique
│   │   ├── leaves/          # Congés (Phase 2)
│   │   ├── statistics/      # Stats (Phase 3)
│   │   └── settings/        # Paramètres (Phase 3)
│   └── api/                 # API Routes
├── components/
│   ├── ui/                  # Composants Shadcn/ui
│   └── ...                  # Composants métier
├── lib/
│   ├── auth.ts             # Authentification JWT
│   ├── prisma.ts           # Client Prisma
│   ├── excel.ts            # Parsing Excel
│   ├── calculations.ts     # Calculs des primes
│   ├── template.ts         # Système de templates
│   └── utils.ts            # Utilitaires
├── prisma/
│   ├── schema.prisma       # Schéma de base de données
│   └── seed.ts             # Données initiales
└── types/                  # Types TypeScript
```

## 🛠️ Stack technique

- **Framework:** Next.js 15 (App Router)
- **Langage:** TypeScript
- **Base de données:** SQLite (locale)
- **ORM:** Prisma
- **UI:** Shadcn/ui + Tailwind CSS
- **Authentification:** JWT (jsonwebtoken)
- **Parsing Excel:** xlsx
- **Validation:** Zod

## 📝 Scripts disponibles

```bash
# Développement
npm run dev              # Serveur dev sur :3030

# Production
npm run build            # Build de production
npm start                # Serveur production

# Base de données
npm run db:push          # Sync Prisma schema avec DB
npm run db:studio        # Interface Prisma Studio
npm run db:seed          # Seed données initiales

# Qualité
npm run lint             # Linter ESLint
```

## 🔒 Sécurité

- Mots de passe hashés avec bcrypt (10 rounds)
- JWT avec secret sécurisé
- Protection CSRF
- Cookies httpOnly
- Validation des inputs avec Zod
- Soft delete pour les employés

## 🐛 Troubleshooting

### Le serveur ne démarre pas
```bash
# Vérifier le port 3030
lsof -i :3030
# Si occupé, tuer le processus
kill -9 <PID>
```

### Erreur de base de données
```bash
# Recréer la DB
rm prisma/losgreengos.db
npx prisma db push
npm run db:seed
```

### Erreur de parsing Excel
- Vérifier que le fichier a les bonnes feuilles :
  - "Stats collaborateurs"
  - "Montant pourboires par collab"
- Vérifier les en-têtes de colonnes
- Vérifier le format du nom de fichier

## 📞 Support

Pour toute question ou bug :
- GitHub Issues : [los-greengos-salary/issues](https://github.com/mrlaurentdavid-code/los-greengos-salary/issues)

## 📜 Licence

Propriétaire - Los Greengos SASU

---

**Version:** 1.0.0-MVP
**Date:** Novembre 2025
**Auteur:** ODL VALLEY

🤖 Généré avec [Claude Code](https://claude.com/claude-code)
