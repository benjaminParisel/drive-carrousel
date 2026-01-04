# Galerie Google Drive

Application web Next.js pour afficher les images d'un Google Drive public avec navigation par dossiers et mode diaporama.

## Fonctionnalites

- **Navigation par dossiers** : Parcourez les dossiers et sous-dossiers avec fil d'Ariane
- **Grille d'images responsive** : Affichage adaptatif sur mobile, tablette et desktop
- **Lightbox** : Visualisez les images en grand avec navigation clavier
- **Mode Diaporama** :
  - Precharge toutes les images avant de demarrer (avec indicateur de progression)
  - Transitions fluides sans temps de chargement
  - Lecture automatique avec intervalles configurables (3s, 5s, 10s)
  - Controles play/pause, precedent/suivant
  - Barre de progression
  - Mode boucle optionnel
  - Navigation clavier (fleches, espace, echap)
  - Support des images portrait et paysage
- **Auto-reload** : Detection automatique des nouvelles images ajoutees au Drive
- **Lazy loading** : Chargement optimise des images
- **Dark mode** : Interface sombre pour un meilleur confort visuel

## Configuration

### 1. Creer une cle API Google

1. Accedez a la [Google Cloud Console](https://console.cloud.google.com/)
2. Creez un nouveau projet ou selectionnez un projet existant
3. Activez l'API Google Drive :
   - Menu > APIs & Services > Library
   - Recherchez "Google Drive API"
   - Cliquez sur "Enable"
4. Creez une cle API :
   - Menu > APIs & Services > Credentials
   - Cliquez sur "Create Credentials" > "API Key"
   - Copiez la cle generee

### 2. Configurer le dossier Google Drive

1. Ouvrez le dossier que vous souhaitez partager dans Google Drive
2. Cliquez sur "Partager" et selectionnez "Toute personne ayant le lien"
3. Copiez l'ID du dossier depuis l'URL :
   ```
   https://drive.google.com/drive/folders/[FOLDER_ID]
   ```

### 3. Configurer les variables d'environnement

Copiez le fichier `.env.example` vers `.env.local` :

```bash
cp .env.example .env.local
```

Modifiez `.env.local` avec vos valeurs :

```env
# Cle API Google Drive
GOOGLE_API_KEY=votre_cle_api

# ID du dossier racine Google Drive
GOOGLE_DRIVE_FOLDER_ID=id_de_votre_dossier

# Intervalle de rechargement automatique en secondes (0 = desactive)
NEXT_PUBLIC_RELOAD_INTERVAL=10
```

## Installation

```bash
# Installer les dependances
npm install

# Lancer en mode developpement
npm run dev

# Construire pour la production
npm run build

# Lancer en production
npm start
```

## Structure du projet

```
/app
  /page.tsx                      # Page d'accueil
  /folder/[id]/page.tsx          # Page d'un dossier
  /api
    /folders/route.ts            # API liste dossiers racine
    /folders/[id]/route.ts       # API contenu d'un dossier
    /images/[folderId]/route.ts  # API images d'un dossier
    /proxy/[...path]/route.ts    # Proxy pour contourner CORS
/components
  /FolderCard.tsx                # Carte pour un dossier
  /ImageGrid.tsx                 # Grille d'images
  /ImageCard.tsx                 # Carte pour une image
  /Lightbox.tsx                  # Modal image en grand
  /Slideshow.tsx                 # Mode diaporama
  /SlideshowControls.tsx         # Controles du diaporama
  /Breadcrumb.tsx                # Fil d'Ariane
  /Loading.tsx                   # Etats de chargement
  /AutoReload.tsx                # Rechargement automatique
/hooks
  /useImagePreloader.ts          # Hook de prechargement des images
/lib
  /google-drive.ts               # Utilitaires API Google Drive
  /types.ts                      # Types TypeScript
```

## Fonctionnement

### Proxy d'images

Les images Google Drive sont chargees via un proxy API (`/api/proxy/`) pour contourner les restrictions CORS. Le proxy supporte :
- `/api/proxy/image/[fileId]` - Image en taille originale
- `/api/proxy/thumbnail/[fileId]?sz=400` - Miniature
- `/api/proxy/lh3/[path]` - Images lh3.googleusercontent.com

### Prechargement du diaporama

Lorsque vous lancez le diaporama :
1. Un ecran de chargement s'affiche avec une barre de progression circulaire
2. Toutes les images sont prechargees en parallele (par lots de 4)
3. Le diaporama demarre automatiquement une fois toutes les images chargees
4. Option "Demarrer maintenant" pour commencer avant la fin du chargement

### Auto-reload

- L'application verifie periodiquement les nouvelles images (configurable via `NEXT_PUBLIC_RELOAD_INTERVAL`)
- Les nouvelles images ajoutees au Drive apparaissent automatiquement dans la galerie
- Un indicateur vert s'affiche dans le diaporama quand de nouvelles images sont detectees

## Raccourcis clavier

### Lightbox
- `Echap` : Fermer
- `Fleche gauche` : Image precedente
- `Fleche droite` : Image suivante

### Diaporama
- `Echap` : Fermer
- `Espace` : Play/Pause
- `Fleche gauche` : Image precedente
- `Fleche droite` : Image suivante

## Technologies

- [Next.js 15](https://nextjs.org/) - Framework React avec App Router
- [Tailwind CSS](https://tailwindcss.com/) - Styles utilitaires
- [TypeScript](https://www.typescriptlang.org/) - Typage statique
- [Google Drive API v3](https://developers.google.com/drive/api/v3/reference) - API Google

## Licence

MIT
