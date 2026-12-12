# MON COACH SANTE
**Mon Coach Santé** a évolué !\
Calculez votre IMC, obtenez des conseils, et consultez vos statistiques de santé pour améloirer votre santé !

Créez gratuitement un compte, accédez à tout moment à vos mesures d'IMC, enregistrées dans notre base de données, quelque soit l'appareil utilisé . Tout se passe avec votre compte désormais !\
Notre API sécurisée permet la modification et l'accès à vos données . Vous pouvez supprimer votre compte à tout moment, nous ne conservons pas vos données si vous n'avez pas de compte .

Le projet a été fait avec le framework Express, sous l'environnement Node.js , des queries SQL préparées permettent à l'API (au back-end) de communiquer avec le serveur de base de données .

## Déployer Mon Coach Santé
Prérequis
-
- Le serveur PostgreSQL  installé et actif
- Les fichiers du projet
- Une version récente de Node.js (pour éviter des problèmes de compatibilité avec les dépendances)
- Node Packet Manager (npm)
- Python

Installation pas-à-pas
-
Sur un VPS/serveur :
 1. Installer [PostgreSQL](https://www.postgresql.org/download/)
 2. Cloner les fichiers du projet avec [Git](https://git-scm.com/install/) (à installé si pas fait) le dépôt sur Github, ou télécharger depuis ce dernier directement avec l'interface du site: https://github.com/WolfYD3v/ECF2-Mon_Coach_Sante
La commande de clonage, si usage de Git : `git clone https://github.com/WolfYD3v/ECF2-Mon_Coach_Sante.git`
 4. Installer [Node.js](https://nodejs.org/fr/download) , et npm si pas installé avec Node.js (quand Node est compilé à la source)
 5.  Aller dans le dossier `backend` du projet, et installer les dépendances de l'API
Dans un terminal, ouvert à cet emplacement, taper la commande`npm install bcrypt bcryptjs cors dotenv express jsonwebtoken nodemon pg`, puis lancer la commande
 7. Si pas installé, [Python](https://www.python.org/downloads/) (pour démarrer le serveur web) doit être présent pour lancer le serveur Web en front-end

Configuration des variables d'environnement
-
Dans le dossier `backend`du projet , créer un fichier `.env`.\
Il doit contenir les variables suivantes :

> PG_DATABASE_USER="utilisateur_pour_la_connection_à_la_base_de_données"
> PG_DATABASE_PASSWORD="mot_de_passe_de_l_utilisateur_pour_la_connection_à_la_base_de_données"
> PG_DATABASE_HOST="nom_ou_ip_de_l_hote" (localhost, etc)
> PG_DATABASE_PORT=port_utilisé_par_postgres_lors_de_son_installation
> PG_DATABASE_NAME="nom_défini_pour_la_base_de_donnees_lors_de_sa_création"
> JWT_SECRET_KEY="clé_sécurisée_au_choix_encodée_en_base64"
> JWT_REFRESH_SECRET_KEY="clé_sécurisée_au_choix_encodée_en_base64"
> ALLOWED_ORIGINS="adresse_du_site_web_mon_coach_santé"

Création de la base de données
-

 1. Avec le shell de PostgreSQL , ou avec un logiciel pour gérer les bases de données , créer la base de données avec un nom (à mettre comme valeur de la variable d'environnement `PG_DATABASE_NAME`)
 2. Selon la méthode utilisée pour créer la base de données, exécuter le contenu du fichier `/base_de_donnees/creer_base_de_donnees.sql` pour créer les tables
 3. Selon la méthode utilisée pour créer la base de données, exécuter le contenu du fichier `/base_de_donnees/jeu_dessai_base_de_donnees.sql` pour charger le jeu d'essai, et créer les comptes de test

