# Configuration du système de gestion des congés

Ce guide vous aidera à configurer le système de gestion des congés avec Google Forms/Sheets et Resend.

---

## 📝 1. Créer le Google Form

### Étape 1 : Créer le formulaire

1. Allez sur https://forms.google.com
2. Cliquez sur "+" pour créer un nouveau formulaire
3. Nommez-le "Demandes de congés - Apex Horizon"

### Étape 2 : Ajouter les champs

Ajoutez les questions suivantes dans l'ordre :

1. **Prénom**
   - Type : Réponse courte
   - Obligatoire : Oui

2. **Nom**
   - Type : Réponse courte
   - Obligatoire : Oui

3. **Email**
   - Type : Réponse courte
   - Validation : Adresse email
   - Obligatoire : Oui

4. **Date de début**
   - Type : Date
   - Obligatoire : Oui

5. **Date de fin**
   - Type : Date
   - Obligatoire : Oui

6. **Type de congé**
   - Type : Choix multiples
   - Options : CP, RTT, Maladie, Congé sans solde, Autre
   - Obligatoire : Oui

7. **Motif** (optionnel)
   - Type : Paragraphe
   - Obligatoire : Non

### Étape 3 : Lier à Google Sheets

1. Dans le formulaire, cliquez sur l'onglet "Réponses"
2. Cliquez sur l'icône Google Sheets (vert)
3. Créez une nouvelle feuille de calcul nommée "Congés Apex Horizon"
4. **Notez l'ID de la feuille** (dans l'URL : `https://docs.google.com/spreadsheets/d/[VOTRE_ID]/edit`)

1jWqbiCTj0aPdw_bnSj3fljoUFOXfPf4kc_vARR8vVog

---

## 🔐 2. Créer un Service Account Google

### Étape 1 : Accéder à Google Cloud Console

1. Allez sur https://console.cloud.google.com
2. Créez un nouveau projet ou sélectionnez-en un existant
3. Nommez-le "Apex Horizon Congés"

### Étape 2 : Activer l'API Google Sheets

1. Dans le menu, allez dans "APIs & Services" > "Library"
2. Recherchez "Google Sheets API"
3. Cliquez sur "Enable"

### Étape 3 : Créer le Service Account

1. Allez dans "APIs & Services" > "Credentials"
2. Cliquez sur "Create Credentials" > "Service Account"
3. Nom : "apex-horizon-sheets-reader"
4. Rôle : Aucun (nous donnerons l'accès au niveau du fichier)
5. Cliquez sur "Done"

### Étape 4 : Télécharger les credentials

1. Dans la liste des Service Accounts, cliquez sur celui que vous venez de créer
2. Allez dans l'onglet "Keys"
3. Cliquez sur "Add Key" > "Create new key"
4. Format : JSON
5. Téléchargez le fichier (vous l'utiliserez plus tard)

### Étape 5 : Partager le Google Sheet

1. Ouvrez votre Google Sheet "Congés Apex Horizon"
2. Cliquez sur "Partager" en haut à droite
3. Copiez l'email du service account (format : `xxx@xxx.iam.gserviceaccount.com`)
https://docs.google.com/spreadsheets/d/1jWqbiCTj0aPdw_bnSj3fljoUFOXfPf4kc_vARR8vVog/edit?usp=sharing
4. Collez-le dans le partage avec accès "Lecteur"
5. Décochez "Notifier les utilisateurs"
6. Cliquez sur "Partager"

---

## 📧 3. Configurer Resend pour l'envoi d'emails

### Étape 1 : Créer un compte Resend

1. Allez sur https://resend.com
2. Inscrivez-vous (gratuit jusqu'à 3000 emails/mois)
3. Vérifiez votre email

### Étape 2 : Créer une API Key

1. Allez dans "API Keys" dans le dashboard
2. Cliquez sur "Create API Key"
3. Nom : "Apex Horizon Production"
4. Permission : "Full Access"
5. **Copiez la clé immédiatement** (vous ne pourrez plus la voir)
re_TQ6nog4b_4nsz5GqB7u8MrF1rnU865CB8

### Étape 3 : Configuration du domaine (Optionnel mais recommandé)

Pour l'instant, Resend utilise un domaine partagé. Pour utiliser votre propre domaine :

1. Allez dans "Domains"
2. Ajoutez votre domaine (ex: apexhorizon.com)
3. Ajoutez les enregistrements DNS fournis
4. Attendez la vérification

Si vous n'avez pas de domaine, vous pouvez utiliser le domaine partagé de Resend en mode test.

---

## ⚙️ 4. Configuration de l'application

### Étape 1 : Ajouter les variables d'environnement

Ouvrez le fichier `.env.local` et ajoutez :

```bash
# Google Sheets Configuration
GOOGLE_SHEET_ID="[VOTRE_ID_GOOGLE_SHEET]"
GOOGLE_SERVICE_ACCOUNT_JSON='[CONTENU_DU_FICHIER_JSON_TÉLÉCHARGÉ]'

# Resend Configuration
RESEND_API_KEY="re_xxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
```

**Important pour GOOGLE_SERVICE_ACCOUNT_JSON :**
- Ouvrez le fichier JSON téléchargé avec un éditeur de texte
- Copiez TOUT le contenu (y compris les accolades)
- Collez-le entre guillemets simples dans .env.local
- Le JSON doit être sur UNE SEULE LIGNE ou échappé correctement

Exemple :
```bash
GOOGLE_SERVICE_ACCOUNT_JSON='{"type":"service_account","project_id":"apex-horizon-123456","private_key_id":"abc123","private_key":"-----BEGIN PRIVATE KEY-----\nXXXX\n-----END PRIVATE KEY-----\n","client_email":"apex-horizon@apex-horizon-123456.iam.gserviceaccount.com","client_id":"123456789","auth_uri":"https://accounts.google.com/o/oauth2/auth","token_uri":"https://oauth2.googleapis.com/token","auth_provider_x509_cert_url":"https://www.googleapis.com/oauth2/v1/certs","client_x509_cert_url":"https://www.googleapis.com/robot/v1/metadata/x509/apex-horizon%40apex-horizon-123456.iam.gserviceaccount.com"}'
```

### Étape 2 : Redémarrer le serveur

```bash
# Arrêter tous les serveurs
pkill -9 node

# Redémarrer
npm run dev
```

---

## ✅ 5. Tester le système

### Test 1 : Soumettre une demande

1. Ouvrez le lien public de votre Google Form
2. Remplissez une demande de test avec :
   - Prénom : Test
   - Nom : Employé
   - Email : votre-email@exemple.com
   - Date début : aujourd'hui
   - Date fin : demain
   - Type : CP
   - Motif : Test du système

### Test 2 : Synchroniser

1. Allez sur http://localhost:3030/dashboard/leaves
2. Cliquez sur "Synchroniser Google Sheets"
3. Vous devriez voir un message "1 nouvelle(s) demande(s) importée(s)"
4. La demande doit apparaître dans la liste

### Test 3 : Approuver

1. Cliquez sur "Approuver" sur la demande de test
2. Vérifiez que vous recevez un email à l'adresse que vous avez indiquée

### Test 4 : Rejeter (optionnel)

1. Créez une autre demande via le formulaire
2. Synchronisez à nouveau
3. Cliquez sur "Rejeter"
4. Ajoutez une raison : "Test de rejet"
5. Vérifiez la réception de l'email de rejet

---

## 🔧 Dépannage

### Erreur : "GOOGLE_SHEET_ID non configuré"

- Vérifiez que `.env.local` contient bien `GOOGLE_SHEET_ID`
- Vérifiez que le serveur a été redémarré après l'ajout

### Erreur : "Permission denied"

- Vérifiez que le Google Sheet est bien partagé avec l'email du service account
- Vérifiez que l'email est correct dans le partage

### Erreur d'envoi d'email

- Vérifiez que `RESEND_API_KEY` est correcte
- Vérifiez que vous n'avez pas dépassé la limite gratuite (3000 emails/mois)
- En mode test, Resend peut bloquer certains domaines email

### Les dates ne sont pas parsées correctement

- Vérifiez que le Google Form est configuré en français
- Les dates doivent être au format DD/MM/YYYY dans le Google Sheet

---

## 📚 Ressources

- Google Cloud Console : https://console.cloud.google.com
- Resend Dashboard : https://resend.com/dashboard
- Documentation Resend : https://resend.com/docs
- Google Sheets API : https://developers.google.com/sheets/api

---

## 🎯 Prochaines étapes

Une fois le système testé et fonctionnel :

1. **Partagez le lien du formulaire** avec vos employés
2. **Synchronisez régulièrement** (manuellement ou programmez une tâche cron)
3. **Traitez les demandes** depuis `/dashboard/leaves`
4. **Les congés approuvés** seront automatiquement pris en compte dans les rapports de salaire

---

**Dernière mise à jour :** 02/11/2025
