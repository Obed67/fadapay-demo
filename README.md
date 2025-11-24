# 🚀 FedaPay Demo - Application Next.js

Application de démonstration pour l'intégration de paiements **FedaPay** avec **Next.js 16**.

[![Next.js](https://img.shields.io/badge/Next.js-16.0-black)](https://nextjs.org/)
[![FedaPay](https://img.shields.io/badge/FedaPay-API-blue)](https://fedapay.com/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

## ✨ Fonctionnalités

- ✅ Intégration complète de l'API FedaPay
- ✅ Interface utilisateur moderne avec Tailwind CSS
- ✅ Gestion des callbacks de paiement
- ✅ Pages de succès et d'échec
- ✅ Support du mode sandbox et production
- ✅ Validation des formulaires et gestion d'erreurs
- ✅ Mode sombre intégré
- ✅ Logs détaillés pour le debugging

## 🎯 Démarrage rapide

### Prérequis

- Node.js 18+ installé
- Compte FedaPay (gratuit)
- Clé API FedaPay

### 1️⃣ Installation

```bash
# Cloner le projet
git clone <votre-repo>
cd fadapay-demo

# Installer les dépendances
npm install
```

### 2️⃣ Configuration de la clé API

**⚠️ ÉTAPE CRUCIALE - Sans clé API valide, rien ne fonctionnera !**

#### Option A : Vous n'avez pas encore de clé API

📖 **Lisez le guide complet :** `OBTENIR_CLE_API.md`

Résumé rapide:

1. Allez sur https://dashboard.fedapay.com/signup
2. Créez votre compte (gratuit)
3. Menu "Développeurs" > "Clés API"
4. Copiez votre clé Sandbox (commence par `pk_sandbox_...`)

#### Option B : Vous avez déjà votre clé API

```bash
# Copiez le fichier d'exemple
cp .env.example .env.local

# Éditez .env.local et remplacez la clé
# Remplacez: FEDAPAY_API_KEY=pk_sandbox_VOTRE_VRAIE_CLE_ICI
# Par votre vraie clé: FEDAPAY_API_KEY=pk_sandbox_abc123xyz...
```

**Contenu de `.env.local` :**

```env
FEDAPAY_API_KEY=pk_sandbox_VOTRE_VRAIE_CLE_ICI
FEDAPAY_MODE=sandbox
NEXT_PUBLIC_APP_URL=http://localhost:3001
```

### 3️⃣ Lancer l'application

```bash
npm run dev
```

L'application sera disponible sur [http://localhost:3000](http://localhost:3000) (ou 3001 si le port 3000 est occupé)

### 4️⃣ Tester l'intégration

**Test rapide de la connexion FedaPay :**

```bash
node test-fedapay.js
```

Si vous voyez "✅ Transaction créée avec succès!", tout fonctionne !

## 🔧 Structure du projet

```
fadapay-demo/
├── app/
│   ├── api/
│   │   └── payment/
│   │       ├── route.js          # Création de transaction
│   │       └── callback/
│   │           └── route.js      # Gestion des callbacks
│   ├── checkout/
│   │   └── page.tsx              # Page de paiement
│   ├── payment/
│   │   ├── success/
│   │   │   └── page.tsx          # Page de succès
│   │   └── failed/
│   │       └── page.tsx          # Page d'échec
│   ├── layout.tsx
│   ├── page.tsx                  # Page d'accueil
│   └── globals.css
├── .env.local                    # 🔐 Variables d'environnement
├── .env.example                  # Exemple de configuration
├── OBTENIR_CLE_API.md           # 📖 Guide pour obtenir la clé API
├── FEDAPAY_INTEGRATION.md        # Documentation technique
├── test-fedapay.js              # Script de test
└── README.md
```

## 🐛 Résolution des problèmes

### ❌ Erreur 401 - Unauthorized

```
Error: Request failed with status code 401
Message: Erreur d'authentification
```

**Cause :** Votre clé API est invalide ou incorrecte.

**Solution :**

1. Vérifiez que vous avez bien copié votre clé depuis le dashboard FedaPay
2. Vérifiez que la clé commence par `pk_sandbox_` ou `pk_live_`
3. Assurez-vous que le fichier `.env.local` existe à la racine
4. Redémarrez le serveur après modification du `.env.local`

### ❌ Erreur: VOTRE_CLE_API_ICI

**Cause :** Vous n'avez pas remplacé le placeholder par votre vraie clé.

**Solution :** Voir `OBTENIR_CLE_API.md` pour obtenir votre clé API.

### ❌ Erreur: FEDAPAY_API_KEY n'est pas configurée

**Cause :** Le fichier `.env.local` n'existe pas ou n'est pas chargé.

**Solution :**

```bash
# Créez le fichier .env.local à la racine
cp .env.example .env.local
# Éditez-le avec votre clé API
```

## 📚 Documentation

- 📖 [Guide d'obtention de la clé API](OBTENIR_CLE_API.md)
- 📖 [Documentation technique de l'intégration](FEDAPAY_INTEGRATION.md)
- 🌐 [Documentation officielle FedaPay](https://docs.fedapay.com/)
- 🌐 [Documentation Next.js](https://nextjs.org/docs)

## 🎨 Interface utilisateur

L'application utilise **Tailwind CSS** pour un design moderne :

- Design responsive (mobile & desktop)
- Support du mode sombre
- Animations et transitions fluides
- Composants réutilisables

## 🔄 Flux de paiement

1. **Page d'accueil** → Présentation
2. **Page checkout** → Formulaire de paiement
3. **API `/api/payment`** → Création de la transaction FedaPay
4. **Redirection** → Page de paiement FedaPay
5. **Callback** → Retour après paiement
6. **Page succès/échec** → Confirmation finale

## 🚀 Déploiement

### Vercel (Recommandé)

1. Connectez votre repo GitHub à Vercel
2. Ajoutez les variables d'environnement :
   - `FEDAPAY_API_KEY` (utilisez `pk_live_...` en production)
   - `FEDAPAY_MODE=live`
   - `NEXT_PUBLIC_APP_URL=https://votre-domaine.com`
3. Déployez !

### Variables d'environnement en production

```env
FEDAPAY_API_KEY=pk_live_votre_clé_de_production
FEDAPAY_MODE=live
NEXT_PUBLIC_APP_URL=https://votre-domaine.com
```

## 🤝 Support

- 📧 Email FedaPay : support@fedapay.com
- 🌐 Dashboard : https://dashboard.fedapay.com
- 📖 Documentation : https://docs.fedapay.com

## 📄 Licence

MIT

---

Développé avec ❤️ en utilisant FedaPay et Next.js
