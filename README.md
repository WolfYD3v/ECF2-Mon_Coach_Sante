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
| ACTION | ROUTING         | DESCRIPTION                                   |
|--------|-----------------|-----------------------------------------------|
| POST   | /users | Créer un nouvel utilisateur dans la base de données |
| DELETE | /users    | Supprime un utilisateur existant de la base de données, et toutes ses données qui lui sont associé    |
| GET | /user | Récupère toutes les informations d'un utilisateur |
| GET | /user/login | La route qui va être utilisée par le site pour obtenir un token JWT pour pouvoir intéragir avec la base de données . C'est la seule à ne pas être protégée par un middleware |
| GET | /user/records | Récupère tous les enregistrements d'IMC mis en ligne d'un utilisateur |
| GET | /user/objectives | Récupère tous les objectifs créé par un utilisateur |
| GET | /record | Récupère les informations d'un enregistrement |
| POST | /record | Enregistre un nouvel enregistrement dans la base de données, et met à jour les informations d'un enregistrement existant (le paramètre de query 'update_flag' active ou non la mise à jour) |
| DELETE | /record | Supprime de la base de données un enregistrement d'IMC |
| GET | /objective |  Récupère les informations d'un objectif |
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
