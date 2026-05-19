
# gestion-rendez-vous
Gestions des rendez-vous pour un cliniques 

# Gestion de rendez-vous

Application de gestion de rendez-vous médicaux avec une API Django REST, une interface web React/Vite et une application mobile Expo.

## Sommaire

- [Fonctionnalités](#fonctionnalites)
- [Architecture](#architecture)
- [Technologies](#technologies)
- [Prérequis](#prerequis)
- [Installation](#installation)
- [Lancement du projet](#lancement-du-projet)
- [API principale](#api-principale)
- [Rôles utilisateurs](#roles-utilisateurs)
- [Structure du projet](#structure-du-projet)
- [Notes de développement](#notes-de-developpement)

## Fonctionnalités

- Inscription et connexion des utilisateurs avec authentification JWT.
- Gestion des rôles : administrateur, patient et prestataire.
- Gestion des profils utilisateurs.
- Gestion des patients et des prestataires.
- Gestion des disponibilités des prestataires.
- Création, consultation, modification et annulation des rendez-vous.
- Changement de statut des rendez-vous : en attente, confirmé ou annulé.
- Notifications liées aux confirmations et annulations.
- Interface web avec tableaux de bord selon le rôle.
- Application mobile Expo avec écrans d'accueil, connexion, inscription, profil et tableaux de bord.

## Architecture

Le projet est divisé en trois parties :

```text
gestion_rendez-vous/
├── backend/    # API Django REST
├── frontend/   # Application web React + Vite
└── mobile1/    # Application mobile Expo + React Native
```

## Technologies

### Backend

- Python
- Django
- Django REST Framework
- Simple JWT
- django-filter
- django-cors-headers
- SQLite

### Frontend web

- React
- TypeScript
- Vite
- React Router
- Axios
- Tailwind CSS
- Radix UI / composants UI
- Material UI

### Mobile

- Expo
- React Native
- TypeScript

## Prérequis

- Python 3.12 ou version compatible avec Django 6
- Node.js et npm
- Expo CLI ou la commande `npx expo`
- Git

## Installation

### 1. Cloner le projet

```bash
git clone <url-du-repository>
cd gestion_rendez-vous
```

### 2. Installer le backend

```bash
cd backend
python -m venv venv
```

Activer l'environnement virtuel :

```bash
# Windows
venv\Scripts\activate

# Linux / macOS
source venv/bin/activate
```

Installer les dépendances backend :

```bash
pip install django djangorestframework djangorestframework-simplejwt django-filter django-cors-headers
```

> Remarque : le projet ne contient pas encore de fichier `requirements.txt`. Vous pouvez en générer un après installation avec `pip freeze > requirements.txt`.

Appliquer les migrations :

```bash
python manage.py migrate
```

Créer un super utilisateur :

```bash
python manage.py createsuperuser
```

### 3. Installer le frontend web

```bash
cd ../frontend
npm install
```

### 4. Installer l'application mobile

```bash
cd ../mobile1
npm install
```

## Lancement du projet

### Backend

Depuis le dossier `backend` :

```bash
python manage.py runserver
```

L'API sera disponible sur :

```text
http://localhost:8000/api
```

L'administration Django sera disponible sur :

```text
http://localhost:8000/admin/
```

### Frontend web

Depuis le dossier `frontend` :

```bash
npm run dev
```

L'application web sera disponible sur :

```text
http://localhost:5173
```

Le frontend utilise l'URL API suivante :

```text
http://localhost:8000/api
```

### Application mobile

Depuis le dossier `mobile1` :

```bash
npm start
```

Commandes disponibles :

```bash
npm run android
npm run ios
npm run web
```

L'application mobile utilise :

- `10.0.2.2:8000` sur Android.
- `127.0.0.1:8000` sur les autres plateformes.

## API principale

Toutes les routes API sont préfixées par :

```text
/api/
```

### Authentification

| Méthode | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/auth/register/` | Créer un compte |
| POST | `/api/auth/login/` | Se connecter et récupérer les tokens JWT |
| POST | `/api/auth/refresh/` | Rafraîchir le token d'accès |
| POST | `/api/auth/logout/` | Se déconnecter |
| GET/PATCH | `/api/mon-profil/` | Consulter ou modifier son profil |
| PUT/PATCH | `/api/mon-profil/password/` | Modifier son mot de passe |

### Administration

| Méthode | Endpoint | Description |
| --- | --- | --- |
| GET/POST | `/api/admin/utilisateurs/` | Lister ou créer des utilisateurs |
| GET/PUT/PATCH/DELETE | `/api/admin/utilisateurs/{id}/` | Gérer un utilisateur |
| PATCH | `/api/admin/utilisateurs/{id}/toggle-actif/` | Activer ou désactiver un utilisateur |
| PATCH | `/api/admin/utilisateurs/{id}/changer-role/` | Changer le rôle d'un utilisateur |
| GET | `/api/admin/utilisateurs/par-role/{role}/` | Filtrer les utilisateurs par rôle |

### Patients

| Méthode | Endpoint | Description |
| --- | --- | --- |
| GET/POST | `/api/patients/` | Lister ou créer des patients |
| GET/PUT/PATCH/DELETE | `/api/patients/{id}/` | Gérer un patient |

### Prestataires

| Méthode | Endpoint | Description |
| --- | --- | --- |
| GET/POST | `/api/prestataires/` | Lister ou créer des prestataires |
| GET/PUT/PATCH/DELETE | `/api/prestataires/{id}/` | Gérer un prestataire |
| GET | `/api/prestataires/mon-profil/` | Profil du prestataire connecté |
| PUT/PATCH | `/api/prestataires/mon-profil/modifier/` | Modifier le profil prestataire |
| GET/POST | `/api/prestataires/mes-disponibilites/` | Lister ou ajouter ses disponibilités |
| DELETE | `/api/prestataires/mes-disponibilites/{dispo_id}/` | Supprimer une disponibilité |
| GET | `/api/prestataires/mes-rendez-vous/` | Lister ses rendez-vous |

### Rendez-vous

| Méthode | Endpoint | Description |
| --- | --- | --- |
| GET/POST | `/api/rendez-vous/` | Lister ou créer des rendez-vous |
| GET/PUT/PATCH/DELETE | `/api/rendez-vous/{id}/` | Gérer un rendez-vous |
| PATCH | `/api/rendez-vous/{id}/changer-statut/` | Confirmer ou annuler un rendez-vous |
| GET | `/api/rendez-vous/mes-patients/` | Patients associés au prestataire connecté |

### Notifications

| Méthode | Endpoint | Description |
| --- | --- | --- |
| GET/POST | `/api/notifications/` | Lister ou créer des notifications |
| GET/PUT/PATCH/DELETE | `/api/notifications/{id}/` | Gérer une notification |

## Rôles utilisateurs

### Admin

- Gère les utilisateurs.
- Gère les patients et les prestataires.
- Consulte et administre les rendez-vous.
- Accède au tableau de bord administrateur.

### Patient

- Crée et consulte ses rendez-vous.
- Accède à son tableau de bord patient.
- Consulte les prestataires et les disponibilités.
- Consulte ses notifications.

### Prestataire

- Gère ses disponibilités.
- Consulte ses rendez-vous.
- Confirme ou annule ses rendez-vous.
- Consulte les patients liés à ses rendez-vous.

## Structure du projet

```text
backend/
├── accounts/        # Utilisateurs, rôles, auth, profil
├── patients/        # Gestion des patients
├── prestataires/    # Gestion des prestataires et disponibilités
├── rendez_vous/     # Gestion des rendez-vous
├── notifications/   # Notifications de confirmation et annulation
├── backend/         # Configuration Django
└── manage.py

frontend/
├── src/
│   ├── api/         # Services API Axios
│   ├── app/         # Routes, layout et pages
│   ├── styles/      # Styles globaux
│   └── types/       # Types TypeScript
├── package.json
└── vite.config.ts

mobile1/
├── src/
│   ├── components/  # Composants réutilisables
│   ├── screens/     # Écrans mobiles
│   ├── services/    # Services API et auth
│   ├── theme/       # Thème visuel
│   └── types/       # Types TypeScript
├── App.tsx
├── app.json
└── package.json
```

## Notes de développement

- Le backend utilise SQLite via `backend/db.sqlite3`.
- L'authentification repose sur JWT avec un access token valable 2 heures et un refresh token valable 7 jours.
- Les appels API du frontend ajoutent automatiquement le token `access_token` depuis le `localStorage`.
- Les routes protégées du frontend redirigent les utilisateurs selon leur rôle.
- Les origines CORS autorisées sont `http://localhost:5173` et `http://127.0.0.1:5173`.
- Le mode `DEBUG` est activé dans la configuration Django actuelle. Il doit être désactivé en production.
- La clé secrète Django est présente dans le code source actuel. En production, elle doit être déplacée dans une variable d'environnement.

## Scripts utiles

### Backend

```bash
python manage.py makemigrations
python manage.py migrate
python manage.py runserver
python manage.py createsuperuser
```

### Frontend

```bash
npm run dev
npm run build
```

### Mobile

```bash
npm start
npm run android
npm run ios
npm run web
```

## Auteur
```bash
Nabil Ben HARIBOU
Dieynaba Allassane SOW
```

