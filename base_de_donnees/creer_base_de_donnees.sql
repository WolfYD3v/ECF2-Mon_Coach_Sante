-- --------------------------------------------------------
-- DATABASE CREATION/RESET
-- --------------------------------------------------------

-- Deletion of pre-existing tables
DROP TABLE IF EXISTS public.users CASCADE;
DROP TABLE IF EXISTS public.records CASCADE;
DROP TABLE IF EXISTS public.refresh_tokens CASCADE;

-- (Re)Creation of the tables
CREATE TABLE public.users(
	id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
	email VARCHAR(100) NOT NULL UNIQUE,
	pseudonyme VARCHAR(100) NOT NULL UNIQUE,
	password VARCHAR(100) NOT NULL,
	birth_date TIMESTAMP,
	reference_size FLOAT(2)
);

CREATE TABLE public.records(
	id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
	user_id INT NOT NULL,
	recording_date TIMESTAMP NOT NULL,
	weight FLOAT(2) NOT NULL,
	height FLOAT(2),
	imc FLOAT(2) NOT NULL,
	comment VARCHAR(250),
	CONSTRAINT fk_records_users
        FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE
);

CREATE TABLE public.refresh_tokens (
	jti UUID PRIMARY KEY,
    user_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NOT NULL,
    CONSTRAINT fk_refresh_tokens_users
        FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE
);
