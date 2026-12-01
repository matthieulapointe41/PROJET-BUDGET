# 💰 MATT APP BUGET

Application web **locale** de tableau de bord financier centralisé. Tes données restent **100% sur ton PC**.

## ✨ Fonctionnalités
- 💰 Transactions (entrées / sorties, catégories, dates)
- 💹 Patrimoine net estimé
- 🔔 Abonnements & échéances avec alertes colorées
- 🏠 Dépenses fixes (loyer, Hydro, bouffe...)
- ₿ Portefeuilles crypto en **lecture seule** (BTC via mempool.space, ETH via nœud public) — Ledger Flex
- 🎯 Objectifs d'épargne avec jauges
- 🥧 Camembert par catégorie
- 📈 Évolution mensuelle
- 📥 Import CSV
- 🔍 Recherche + 💾 Export JSON / CSV
- 🌙 Mode sombre / clair

## 🚀 Démarrage
1. Double-cliquer sur `DEMARRER-MATT-APP.bat` (Windows)
2. Ou : `node server.js` puis ouvrir http://localhost:3000

## 🔒 Sécurité
- Aucune dépendance externe, aucune donnée envoyée dans le cloud
- Crypto : lecture d'adresses publiques uniquement (jamais la seed phrase)
- Clés API éventuelles : lecture seule

## 🗂️ Structure
```
server.js          Serveur Node.js (API + fichiers statiques)
data/db.json       Base de données locale
public/            Interface (HTML/CSS/JS) + wallpaper.jpg
DEMARRER-MATT-APP.bat  Lanceur Windows
```

## 📄 Licence
Projet personnel.
