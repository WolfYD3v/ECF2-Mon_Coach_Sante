## ROUTES

| METHODE | ROUTE | PARAMETRE(S) | REPONSE(S) | CODE D'ERREUR |
|---------|-------|--------------|------------|---------------|
| GET | /user/login | pseudonyme: String , password: String | Object | 401 |
| GET | /user/refresh_login | | Object | 401 |
| POST | /users | email: String , pseudonyme: String , password: String , birth_date: Timestamp (optionnel) , reference_size : Number (optionnel) | Object | 400 , 401 , 403 |
| DELETE | /users | | Object | 400 , 401 , 403 |
| GET | /user | | Object | 400 , 401 , 403 |
| GET | /user/records | | Object |  400 , 401 , 403 |
| GET | /record | record_id: int | Object |
| POST | /record | update_flag: int (0-1) , weight: Number , height: Number , imc: Number , comment: String (optionnel) | Object |  400 , 401 , 403 |
| DELETE | /record | record_id: int | Object |  400 , 401 , 403 |
