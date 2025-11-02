# CLAUDE.md - Journal de développement Los Greengos Salary

## ⚠️ INFORMATIONS CRITIQUES

### Credentials
- **Email:** `admin@los-greengos.com`
- **Mot de passe:** `LosGreengos2025!`
- ❌ **AUCUN utilisateur Apex Horizon ne doit exister**

### Base de données
- **Fichier:** `/Users/laurentdavid/los-greengos-salary/prisma/losgreengos.db`
- **Chemin dans .env.local:** `file:/Users/laurentdavid/los-greengos-salary/prisma/losgreengos.db`

### Branding
- **Nom de l'app:** "Los Greengos Salary Generator"
- **SASU:** Los Greengos SASU
- ❌ **Aucune mention de "Apex Horizon" nulle part**

---

## 📝 Historique des corrections (02/11/2025)

### 1. Correction du rebranding non autorisé
**Problème:** L'app avait été incorrectement renommée "Apex Horizon"
**Actions:**
- ✅ Renommé `package.json` en "los-greengos-salary"
- ✅ Corrigé README.md (tous les liens et mentions)
- ✅ Corrigé app/layout.tsx (titre et description)
- ✅ Corrigé app/(auth)/login/page.tsx (titre et placeholder)
- ✅ Corrigé app/(dashboard)/layout.tsx (sidebar)
- ✅ Corrigé lib/jwt.ts (fallback secret)
- ✅ Corrigé prisma/schema.prisma (commentaire)
- ✅ Corrigé tous les fichiers .env

### 2. Nettoyage de la base de données
**Problème:** Utilisateurs Apex Horizon dans la DB
**Actions:**
- ✅ Supprimé admin@apex-horizon.com
- ✅ Gardé uniquement admin@los-greengos.com
- ✅ Reseed avec prisma/seed.ts (bon mot de passe)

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

**Dernière mise à jour:** 02/11/2025 14:15
**Statut:** Application fonctionnelle, prête pour tests Excel
