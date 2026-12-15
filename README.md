# Creative Hub · Africa Life Word Mission

Plateforme ultra simple de demandes créatives (flyers, affiches, vidéos) pour les églises d'Afrique et de la Diaspora.

- **Faire une demande** sans compte, en 3 étapes, suivi par WhatsApp ou par email.
- **Retrouver sa demande avec son nom** (majuscules, accents et ordre des mots indifférents, pays facultatif).
- **Trouver une mission** : les créatifs prennent une demande et déposent leur travail.
- **Coordination** : tableau par étapes (à vérifier, sans créatif, en cours, à valider, livrées), validation ou demande de correction.
- **Ouverture animée en 3D** (`/bienvenue`, montrée une fois à la première visite) : une Bible se dessine, ses calques se superposent, elle prend du volume puis s'ouvre.

## Technique

Next.js 15 (App Router, Server Actions), TypeScript, Three.js, Postgres (Neon), Vercel Blob, Resend, WhatsApp Cloud API.
Sans base de données, l'application tourne en **mode démo** (données en mémoire, temporaires).

## Mise en production sur Vercel

1. Importer ce dépôt dans Vercel.
2. Dans **Storage**, ajouter une base **Neon (Postgres)** et un **Blob** : `DATABASE_URL` et `BLOB_READ_WRITE_TOKEN` se remplissent seuls. Les tables se créent automatiquement.
3. Ajouter les variables de `.env.example` : `AUTH_SECRET` (obligatoire), `COORDINATOR_EMAILS`, `APP_URL`, `RESEND_API_KEY` et `EMAIL_FROM` pour les emails, `WHATSAPP_TOKEN` et `WHATSAPP_PHONE_ID` pour WhatsApp, `SUPPORT_WHATSAPP` pour la page d'aide.
4. Redéployer.

## Développement

```bash
npm install
npm run dev
```

## Mouvement

Identité de mouvement inspirée du skill LottieFiles *motion-design* : courbe signature `cubic-bezier(.2,0,0,1)`, durées 200 / 300 / 450 ms, entrées en glissé de 12 px et fondu échelonnées de 50 ms, pression des boutons à 0,97, succès en pastille et coche tracée, erreur en secousse. Les animations respectent le réglage « réduire les animations ».
