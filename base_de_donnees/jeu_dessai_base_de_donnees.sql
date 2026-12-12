-- --------------------------------------------------------
-- TEST DATA INSERSION
-- --------------------------------------------------------
INSERT INTO public.users(email, pseudonyme, password, birth_date, reference_size)
VALUES
	('test_user1@email.com', 'test_user1', 'test_user1_password', CURRENT_TIMESTAMP, 1.78),
	('test_user2@email.com', 'test_user2', 'test_user2_password', CURRENT_TIMESTAMP, NULL),
	('test_user3@email.com', 'test_user3', 'test_user3_password', NULL, 1.91);

INSERT INTO public.records(user_id, recording_date, weight, height, imc, comment)
VALUES
	(1, CURRENT_TIMESTAMP, 75.8, NULL, 34.9, NULL),
	(2, CURRENT_TIMESTAMP, 78.8, 1.99, 88.0, 'record comment for test_user2'),
	(2, CURRENT_TIMESTAMP, 81.8, 1.99, 68.0, 'record comment for test_user2'),
	(3, CURRENT_TIMESTAMP, 65.8, 1.56, 64.9, 'record comment for test_user3'),
	(1, CURRENT_TIMESTAMP, 45.8, 1.76, 61.9, 'record comment for test_user1'),
	(3, CURRENT_TIMESTAMP, 11.8, NULL, 38.0, 'record comment for test_user3'),
	(2, CURRENT_TIMESTAMP, 35.8, 1.26, 14.9, NULL);
