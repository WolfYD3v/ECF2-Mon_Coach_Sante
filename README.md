# MON COACH SANTE
**Mon Coach Santé** est un site qui propose de calculer votre IMC, et obtenir des conseils pour améloirer votre santé .

Créer gratuitement un compte, calculer son IMC, et définir des objectifs motivateurs qui guident naturellement vers l'améloiration de la ligne et de la santé des utilisateurs .

Le site hébergé sur Github Pages: https://wolfyd3v.github.io/ECF2-Mon_Coach_Sante/index.html



## Le backend
Une API sécurisée a été créée pour permettre la communication entre le site, et la base de données .

### Technologies utilisées :
- Node.js + Express
- SQL Brut (produit par un QueryBuilder fait maison)

### Les routes :
La plus part des routes de l'API sont protégées par le fait qu'elle envoient des requêtes au serveur de base de donnéees, où l'identifiant de l'utilisateur dans cette même base de données doit apparaître .\
Comme il se trouve dans un token JWT, les routes vont vérifier si ce token est présent dans les headers de la requête, et si il est toujours valide grâce à un middleware .\
Pour récupérer après coup l'identifiant de l'utilisateur injecté tout seul dans les headers (si la vérification du token a bien marché) .

Seulement deux routes ne sont protégées par ce système:
- /user/login : Si l'utilisateur n'est pas connecté, il doit pouvoir recevoir son token quand son pseudonyme et mot de passe sont envoyés à cette route (sans être bloqué par une vérification qui ne marchera pas dans tous les cas)
- /users : Quand l'utilisateur créer un compte, il n'est pas encore connecté . Donc il n'a pas encore reçu son token

| ACTION | ROUTE | DESCRIPTION |
|--------|-------|-------------|
| GET | /user/login | La route qui va être utilisée par le site lors de la connexion à un compte, pour obtenir un token JWT . L'utilisateur connecté à le droit d'intéragir avec l'API pour accéder à ses données |
| POST | /users | Créer un nouvel utilisateur dans la base de données |
| DELETE | /users | Supprime le compte de l'utilisateur de la base de données, et toutes ses données qui lui sont associé |
| GET | /user | Récupère toutes les informations d'un utilisateur |
| GET | /user/records | Récupère tous les enregistrements d'IMC mis en ligne par l'utilisateur |
| GET | /user/objectives | Récupère tous les objectifs créé par un utilisateur |
| GET | /record | Récupère les informations d'un enregistrement en utilisant l'identifiant de l'enregistrement |
| POST | /record | Enregistre un nouvel enregistrement dans la base de données, ou met à jour les informations d'un enregistrement existant selon la valeur du paramètre de query 'update_flag' (activant ou pas la mise à jour : 0 -> pas activée \| 1 -> activée) |
| DELETE | /record | Supprime de la base de données un enregistrement d'IMC |
| GET | /objective | Récupère les informations d'un objectif |
| POST | /objective | Enregistre un nouvel objectif dans la base de données |
| DELETE | /objective | Supprime de la base de données un objectif |
| POST | /objective/giveup | Met à jour un objectif pour changer son statut à 'abandonné' |



## CREDITS:
### Fonts: From Google Fonts
- Jost: [ https://fonts.google.com/specimen/Jost?query=Jost ]
- Jura: [ https://fonts.google.com/specimen/Jura?query=Jura ]
- Font Converter: transfonter [ https://transfonter.org/ ]

### Colors:
- RGBA Color Picker: [ https://rgbacolorpicker.com/hex-to-rgba ]
- Contrast Checker: [ https://webaim.org/resources/contrastchecker/ ]

### PWA And Icons:
- PWA Manifest Generator + Icons Assets Creation: [ https://progressier.com/pwa-manifest-generator ]
- PNG to ICO Convertor: [ https://www.freeconvert.com/fr/png-to-ico ]
- Base Icon: Gemini [ https://share.gemini.google/MnM717SJrIpu ], modified with Krita [ https://krita.org/fr/ ] (size, content, and colors changed)



(with the small help of the Brave AI, and Gemini for the base_icon)
