# CLAUDE.md - Journal de développement Apex Horizon Salary

## ⚠️ INFORMATIONS CRITIQUES

### Credentials
- **Email:** `admin@apex-horizon.com`
- **Mot de passe:** `ApexHorizon2025!`
- ❌ **AUCUN utilisateur Los Greengos ne doit exister**

### Base de données
- **Fichier:** `/Users/laurentdavid/los-greengos-salary/prisma/losgreengos.db`
- **Chemin dans .env.local:** `file:/Users/laurentdavid/los-greengos-salary/prisma/losgreengos.db`

### Branding
- **Nom de l'app:** "Apex Horizon Salary Generator"
- **SASU:** Apex Horizon SASU
- ❌ **Aucune mention de "Los Greengos" nulle part**

---

## 📝 Historique des corrections (02/11/2025)

### 0. Correction routes dashboard (02/11/2025 20:30-20:50)
**Problème 1:** La page `/dashboard` retournait 404
**Cause:** `app/page.tsx` redirige vers `/dashboard` mais le fichier dashboard était dans `app/(dashboard)/page.tsx` qui correspond à la route `/` (le groupe `(dashboard)` n'apparaît pas dans l'URL)
**Solution:**
- ✅ Créé le dossier `app/(dashboard)/dashboard/`
- ✅ Déplacé `app/(dashboard)/page.tsx` vers `app/(dashboard)/dashboard/page.tsx`

**Problème 2:** Toutes les routes de la sidebar retournaient 404 (sauf `/dashboard`)
**Cause:** Les liens dans `layout.tsx` pointent vers `/dashboard/employees`, `/dashboard/generate`, etc., mais les fichiers étaient dans `app/(dashboard)/employees/` → route `/employees` (sans préfixe dashboard)
**Solution:**
- ✅ Déplacé TOUS les dossiers dans `app/(dashboard)/dashboard/`
- ✅ Structure finale :
  ```
  app/(dashboard)/
  ├── dashboard/
  │   ├── page.tsx              → /dashboard
  │   ├── employees/page.tsx    → /dashboard/employees
  │   ├── generate/page.tsx     → /dashboard/generate
  │   ├── reports/page.tsx      → /dashboard/reports
  │   ├── leaves/page.tsx       → /dashboard/leaves
  │   ├── statistics/page.tsx   → /dashboard/statistics
  │   └── settings/page.tsx     → /dashboard/settings
  └── layout.tsx
  ```

**État final:**
- ✅ http://localhost:3030/dashboard → 200 OK
- ✅ http://localhost:3030/dashboard/employees → 200 OK
- ✅ http://localhost:3030/dashboard/generate → 200 OK
- ✅ http://localhost:3030/dashboard/reports → 200 OK
- ✅ http://localhost:3030/dashboard/leaves → 200 OK
- ✅ http://localhost:3030/dashboard/statistics → 200 OK
- ✅ http://localhost:3030/dashboard/settings → 200 OK
- ✅ http://localhost:5555 (Prisma Studio) → Accessible

### 1. Rebranding en Apex Horizon
**Actions:**
- ✅ Renommé `package.json` en "apex-horizon-salary"
- ✅ Mis à jour app/layout.tsx (titre et description)
- ✅ Mis à jour app/(auth)/login/page.tsx (titre et placeholder)
- ✅ Mis à jour app/(dashboard)/layout.tsx (sidebar)
- ✅ Mis à jour lib/jwt.ts (fallback secret)
- ✅ Mis à jour prisma/schema.prisma (commentaire)
- ✅ Mis à jour tous les fichiers .env

### 2. Base de données
**Actions:**
- ✅ Supprimé admin@los-greengos.com
- ✅ Créé admin@apex-horizon.com
- ✅ Reseed avec prisma/seed.ts (ApexHorizon2025!)

### 3. Correction de la structure des dossiers
**Problème:** Dossier `dashboard` dupliqué causant des 404
**Actions:**
- ✅ Supprimé `/app/dashboard` (dupliqué)
- ✅ Gardé `/app/(dashboard)` (route group correct)

### 4. Correction de la configuration database
**Problème:** Prisma ne trouvait pas la DB (chemin relatif)
**Actions:**
- ✅ Utilisé chemin absolu dans .env.local
- ✅ Vérifié permissions du fichier DB

### 5. Création des employés de test
**Actions:**
- ✅ Créé Kael Zagagnoni (planityName: "Kael")
- ✅ Créé Yohan Durand (planityName: "Yohan")
- ✅ Règles de commission: 6000€→100€, 7500€→350€, 8500€→650€
- ✅ Base salary: 2500€
- ✅ Product commission rate: 20%

---

## 🧮 Règles de calcul (CONFORMES AU PRD)

### Commission CA (Prestations)
```typescript
// Paliers NON CUMULATIFS - Prend le plus élevé atteint
if (caPrestationsTTC >= 8500) return 650
if (caPrestationsTTC >= 7500) return 350
if (caPrestationsTTC >= 6000) return 100
return 0
```

### Commission Produits
```typescript
// 20% sur CA HT
const caProductsHT = caProductsTTC / 1.20  // Déduction TVA 20%
const commission = caProductsHT * 0.20
```

### Template par défaut
```
Employé: {firstName} {lastName}
Prime CA: {commissionCA}€
Prime produit: {commissionProducts}€
Pourboire: {tips}€
Congés: {leaves}
```

---

## 🗂️ Structure des fichiers

### Routes fonctionnelles (Phase 1)
- `/login` - Authentification
- `/dashboard` - Page d'accueil
- `/dashboard/employees` - Liste employés
- `/dashboard/employees/new` - Créer employé
- `/dashboard/employees/[id]/edit` - Éditer employé
- `/dashboard/generate` - Upload Excel
- `/dashboard/generate/review/[id]` - Review rapport
- `/dashboard/reports` - Historique rapports

### Routes placeholder (Phase 2/3)
- `/dashboard/leaves` - Gestion congés
- `/dashboard/statistics` - Statistiques
- `/dashboard/settings` - Paramètres

### APIs
- `POST /api/auth/login` - Connexion
- `POST /api/auth/logout` - Déconnexion
- `GET /api/employees` - Liste employés
- `POST /api/employees` - Créer employé
- `GET /api/employees/[id]` - Détail employé
- `PATCH /api/employees/[id]` - Modifier employé
- `DELETE /api/employees/[id]` - Désactiver employé
- `POST /api/reports/generate` - Générer rapport depuis Excel
- `GET /api/reports` - Liste rapports
- `GET /api/reports/[id]` - Détail rapport
- `DELETE /api/reports/[id]` - Supprimer rapport

---

## 🔍 Commandes de vérification

### Vérifier la base de données
```bash
sqlite3 /Users/laurentdavid/los-greengos-salary/prisma/losgreengos.db "SELECT email, name FROM User"
# Doit afficher uniquement: admin@los-greengos.com|Admin Los Greengos
```

### Vérifier les employés
```bash
sqlite3 /Users/laurentdavid/los-greengos-salary/prisma/losgreengos.db "SELECT firstName, lastName, planityName FROM Employee"
# Doit afficher: Kael|Zagagnoni|Kael et Yohan|Durand|Yohan
```

### Tester le login
```bash
curl -s -c /tmp/cookies.txt -X POST http://localhost:3030/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@los-greengos.com","password":"LosGreengos2025!"}'
# Doit retourner: {"user":{"id":"...","email":"admin@los-greengos.com","name":"Admin Los Greengos"}}
```

### Rechercher les mentions Apex Horizon
```bash
cd /Users/laurentdavid/los-greengos-salary
grep -r "Apex\|Horizon" --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=.next --exclude=CLAUDE.md .
# Ne doit retourner AUCUN résultat
```

---

## 📦 État actuel

### Base de données
- ✅ 1 utilisateur: admin@los-greengos.com
- ✅ 2 employés: Kael et Yohan
- ✅ 6 règles de commission (3 par employé)
- ✅ 1 template: "default"

### Serveur
- ✅ Tourne sur http://localhost:3030
- ✅ Charge .env.local avec JWT_SECRET Los Greengos
- ✅ Accède à la DB avec chemin absolu

### Tests à effectuer
- [ ] Upload Excel `/Users/laurentdavid/Downloads/export-01-10-2025-31-10-2025_ad649d29-050d-4961-8ddd-a321579bec2f.xlsx`
- [ ] Vérifier calculs de commissions
- [ ] Vérifier format du texte généré
- [ ] Tester historique des rapports

---

## 🚨 Points d'attention

1. **Toujours vérifier** qu'aucun utilisateur Apex Horizon n'existe
2. **Ne jamais** créer de fichiers .db ailleurs que dans `/prisma/`
3. **Toujours démarrer** le serveur depuis `/Users/laurentdavid/los-greengos-salary`
4. **Vérifier** que .env.local a le chemin absolu vers la DB

---

## 📊 Améliorations Statistiques et UX (02/11/2025 22:00-23:00)

### 1. Formatage des dates en français
**Problème:** Les dates affichées en format "2025-09" sont difficiles à lire
**Solution:**
- ✅ Créé `/lib/format.ts` avec fonctions utilitaires:
  - `formatPeriod(period: string)`: "2025-09" → "Septembre 2025"
  - `formatCurrency(amount: number)`: Formatage monétaire cohérent
- ✅ Appliqué dans toute l'application:
  - Page rapports (`/dashboard/reports`)
  - Page review rapport (`/dashboard/generate/review/[id]`)
  - Page statistiques (`/dashboard/statistics`)

### 2. Renommage "Mois partiel" → "Mois non imputable"
**Raison:** Les "mois partiels" sont en réalité des jours d'essai ou départs qui ne doivent pas fausser les statistiques employés
**Modifications:**
- ✅ `/app/(dashboard)/dashboard/generate/review/[id]/page.tsx`:
  - Avertissement: "Mois non imputable détecté"
  - Checkbox: "Mois non imputable (exclu des stats de l'employé)"
  - Badge: "✓ Exclu des statistiques de l'employé"
- ✅ Commentaires API mis à jour pour refléter la nouvelle terminologie

### 3. Exclusion complète des mois non imputables (BREAKING CHANGE)
**Problème:** Les mois non imputables étaient comptés dans certains totaux employés
**Solution:** `/app/api/employees/[id]/stats/route.ts`
```typescript
// AVANT: Totaux incluaient tous les mois
const caTotalTTC = allReports.reduce((sum, r) => sum + r.caTotal, 0)
const caMoyenParMois = fullMonthReports.length > 0 ? caTotalTTC / fullMonthReports.length : 0

// APRÈS: TOUT est basé sur mois imputables uniquement
const imputableReports = allReports.filter(r => !r.isPartialMonth)
const caTotalTTC = imputableReports.reduce((sum, r) => sum + r.caTotal, 0)
const caMoyenParMois = imputableCount > 0 ? caTotalTTC / imputableCount : 0
```

**Impact:**
- ❌ Exclus de stats employés: CA total, commissions, pourboires, mois travaillés, ancienneté, dernier rapport
- ✅ Inclus uniquement dans: Statistiques globales salon (nouvelle feature)

### 4. Statistiques globales du salon (NOUVELLE FONCTIONNALITÉ)
**Besoin:** Le salon doit voir TOUT son CA (y compris mois non imputables), mais employés doivent avoir stats propres
**Solution:**
- ✅ Créé `/app/api/statistics/salon-global/route.ts`:
  - Agrège TOUS les mois (imputables + non imputables)
  - Retourne breakdown détaillé par type de mois
  - Calcule CA par employé avec distinction

- ✅ Mis à jour `/app/(dashboard)/dashboard/statistics/page.tsx`:

  **Section 1: Statistiques globales du salon**
  - 4 cartes résumé: CA Total TTC, Prestations TTC, Produits TTC, Commissions
  - Card "Répartition des mois":
    - Mois imputables (vert): count, CA, %
    - Mois non imputables (jaune): count, CA, %
  - Tableau global par employé: CA Total, CA Imputable, CA Non imputable

  **Section 2: Statistiques par employé**
  - Basé uniquement sur mois imputables
  - Pie chart répartition CA
  - Tableau détaillé

### 5. Bouton "Modifier" ajouté
**Problème:** Pas de bouton pour éditer un employé depuis sa page de détail
**Solution:**
- ✅ `/app/(dashboard)/dashboard/employees/[id]/page.tsx:139-146`
- Ajouté bouton "Modifier" à côté de "Retour à la liste"
- Navigation vers `/dashboard/employees/[id]/edit`

### 6. Fichiers créés/modifiés
**Nouveaux fichiers:**
- `/lib/format.ts` - Fonctions utilitaires formatage
- `/app/api/statistics/salon-global/route.ts` - API stats globales

**Fichiers modifiés:**
- `/app/(dashboard)/dashboard/reports/page.tsx` - Format dates
- `/app/(dashboard)/dashboard/generate/review/[id]/page.tsx` - Terminologie + format
- `/app/(dashboard)/dashboard/statistics/page.tsx` - Stats globales + format
- `/app/(dashboard)/dashboard/employees/[id]/page.tsx` - Bouton modifier
- `/app/api/employees/[id]/stats/route.ts` - Exclusion mois non imputables
- `/app/api/statistics/ca-by-employee/route.ts` - Commentaires mis à jour

### 7. Logique métier actuelle
**Mois imputables vs non imputables:**
```
Mois non imputable = isPartialMonth = true
↓
- Exclu de: stats employé (CA, commissions, tips, ancienneté, mois travaillés)
- Inclus dans: stats globales salon uniquement
- Utilisé pour: jours d'essai, premiers/derniers jours avant embauche/départ
```

**Calculs employés (mois imputables uniquement):**
- CA total TTC
- CA moyen par mois
- Commissions CA + Produits
- Pourboires
- Mois travaillés
- Ancienneté
- Dernier rapport

**Calculs salon (TOUS les mois):**
- CA global réel
- Breakdown imputables vs non imputables
- Vue complète activité salon

---

**Dernière mise à jour:** 02/11/2025 23:00
**Statut:** Application fonctionnelle avec statistiques avancées et formatage français
