-- --------------------------------------------------------
-- DATA REQUESTING
-- --------------------------------------------------------

-- Request to return all users informations
-- (for admin use)
SELECT *
FROM public.users u;
-- Request to return all users logins
-- (for admin use)
SELECT u.pseudonyme, u."password"
FROM public.users u;

-- Request to return a user ID from the database if the credentials given (pseudonyme and password) are valid (if the database, and linked to the same user)
-- (for application use and admin use)
SELECT u.id
FROM public.users u
WHERE u.pseudonyme = 'test_user1'
AND u.password = 'test_user1\'s encrypted password';

-- Request to get all records stored of all the users, with their users pseudnyme
-- (for admins)
SELECT r.id, u.pseudonyme AS "user", r.recording_date, r.weight, r.height, r.imc, r.comment
FROM public.records r
JOIN public.users u ON u.id = r.user_id;

-- Request to get all records stored for one user, with their users pseudnyme
-- (for application use and admin use)
SELECT r.id, u.pseudonyme AS "user", r.recording_date, r.weight, r.height, r.imc, r.comment
FROM public.records r
JOIN public.users u ON u.id = r.user_id
WHERE u.id = 1;
