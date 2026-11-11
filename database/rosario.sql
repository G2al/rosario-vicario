-- Sito Rosario Vicario: struttura del database + tutti i contenuti attuali.
-- Importare da phpMyAdmin DENTRO il database già creato (locale: "rosario"; Plesk: quello creato dal pannello).
-- Il codice di accesso al pannello /admin NON è qui: al primo accesso vale ADMIN_CODE del file .env,
-- poi viene salvato cifrato nella tabella settings e si cambia da Impostazioni.

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS result_views;
DROP TABLE IF EXISTS results;
DROP TABLE IF EXISTS reviews;
DROP TABLE IF EXISTS plans;
DROP TABLE IF EXISTS certifications;
DROP TABLE IF EXISTS settings;

SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE settings (
  name VARCHAR(64) NOT NULL PRIMARY KEY,
  value TEXT NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Un "risultato" è un cliente; ogni cliente ha una o più viste (fronte/schiena/profilo) con foto prima e dopo.
CREATE TABLE results (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  label VARCHAR(120) NOT NULL,
  active TINYINT(1) NOT NULL DEFAULT 1,
  sort INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE result_views (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  result_id INT UNSIGNED NOT NULL,
  view ENUM('fronte','schiena','profilo') NOT NULL,
  pre_image VARCHAR(255) NOT NULL,
  post_image VARCHAR(255) NOT NULL,
  sort INT NOT NULL DEFAULT 0,
  CONSTRAINT fk_result_views_result FOREIGN KEY (result_id) REFERENCES results(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE reviews (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  text TEXT NOT NULL,
  stars TINYINT UNSIGNED NOT NULL DEFAULT 5,
  review_date DATE NULL,
  photo VARCHAR(255) NULL,
  active TINYINT(1) NOT NULL DEFAULT 1,
  sort INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- category: singolo | coppia | coaching. frequency: 3 o 2 allenamenti/settimana (NULL per il coaching).
-- features: una voce per riga.
CREATE TABLE plans (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  category ENUM('singolo','coppia','coaching') NOT NULL,
  frequency TINYINT UNSIGNED NULL,
  name VARCHAR(80) NOT NULL,
  price INT UNSIGNED NOT NULL,
  unit VARCHAR(80) NOT NULL,
  note VARCHAR(255) NULL,
  savings INT UNSIGNED NULL,
  featured TINYINT(1) NOT NULL DEFAULT 0,
  features TEXT NOT NULL,
  message TEXT NOT NULL,
  active TINYINT(1) NOT NULL DEFAULT 1,
  sort INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE certifications (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(160) NOT NULL,
  issuer VARCHAR(160) NOT NULL,
  year VARCHAR(20) NOT NULL,
  image VARCHAR(255) NULL,
  active TINYINT(1) NOT NULL DEFAULT 1,
  sort INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------- dati

INSERT INTO results (id, label, active, sort) VALUES
(1, 'Cliente A', 1, 1),
(2, 'Cliente E', 1, 2),
(3, 'Cliente C', 1, 3),
(4, 'Cliente B', 1, 4),
(5, 'Cliente D', 1, 5),
(6, 'Cliente F', 1, 6);

INSERT INTO result_views (result_id, view, pre_image, post_image, sort) VALUES
(1, 'schiena', '/images/risultati/a-schiena-pre.jpg', '/images/risultati/a-schiena-post.jpg', 1),
(1, 'fronte',  '/images/risultati/a-fronte-pre.jpg',  '/images/risultati/a-fronte-post.jpg',  2),
(1, 'profilo', '/images/risultati/a-profilo-pre.jpg', '/images/risultati/a-profilo-post.jpg', 3),
(2, 'fronte',  '/images/risultati/e-fronte-pre.jpg',  '/images/risultati/e-fronte-post.jpg',  1),
(2, 'schiena', '/images/risultati/e-schiena-pre.jpg', '/images/risultati/e-schiena-post.jpg', 2),
(2, 'profilo', '/images/risultati/e-profilo-pre.jpg', '/images/risultati/e-profilo-post.jpg', 3),
(3, 'fronte',  '/images/risultati/c-fronte-pre.jpg',  '/images/risultati/c-fronte-post.jpg',  1),
(4, 'fronte',  '/images/risultati/b-fronte-pre.jpg',  '/images/risultati/b-fronte-post.jpg',  1),
(4, 'schiena', '/images/risultati/b-schiena-pre.jpg', '/images/risultati/b-schiena-post.jpg', 2),
(5, 'fronte',  '/images/risultati/d-fronte-pre.jpg',  '/images/risultati/d-fronte-post.jpg',  1),
(5, 'schiena', '/images/risultati/d-schiena-pre.jpg', '/images/risultati/d-schiena-post.jpg', 2),
(6, 'fronte',  '/images/risultati/f-fronte-pre.jpg',  '/images/risultati/f-fronte-post.jpg',  1);

INSERT INTO plans (category, frequency, name, price, unit, note, savings, featured, features, message, sort) VALUES
('singolo', 3, 'Mensile', 240, '/mese', NULL, NULL, 0,
 'Anamnesi e misurazioni antropometriche\nProgramma di allenamento personalizzato\n3 sessioni one-to-one a settimana (60–75 min)\nPossibilità di un allenamento in più a settimana',
 'Ciao Rosario! Sono interessato al Percorso 1-to-1, 3 allenamenti a settimana, formula mensile (240€).', 1),
('singolo', 3, '3 mesi', 600, 'totale', '200€ al mese · pagabile in 2 rate', 120, 1,
 'Anamnesi e misurazioni antropometriche\nProgramma di allenamento personalizzato\n3 sessioni one-to-one a settimana (60–75 min)\nPossibilità di un allenamento in più a settimana',
 'Ciao Rosario! Sono interessato al Percorso 1-to-1, 3 allenamenti a settimana, pacchetto 3 mesi (600€).', 2),
('singolo', 2, 'Mensile', 160, '/mese', NULL, NULL, 0,
 'Anamnesi e misurazioni antropometriche\nProgramma di allenamento personalizzato\n2 sessioni one-to-one a settimana (60–75 min)\nPossibilità di un allenamento in più a settimana',
 'Ciao Rosario! Sono interessato al Percorso 1-to-1, 2 allenamenti a settimana, formula mensile (160€).', 3),
('singolo', 2, '3 mesi', 390, 'totale', '130€ al mese · pagabile in 2 rate', 90, 1,
 'Anamnesi e misurazioni antropometriche\nProgramma di allenamento personalizzato\n2 sessioni one-to-one a settimana (60–75 min)\nPossibilità di un allenamento in più a settimana',
 'Ciao Rosario! Sono interessato al Percorso 1-to-1, 2 allenamenti a settimana, pacchetto 3 mesi (390€).', 4),
('coppia', 3, 'Mensile', 300, '/mese in due', '150€ a persona', NULL, 0,
 'Anamnesi e misurazioni per entrambi\nProgramma personalizzato per ciascuno\n3 sessioni insieme a settimana (60–75 min)\nVi allenate insieme e vi motivate a vicenda',
 'Ciao Rosario! Siamo interessati al Percorso di Coppia, 3 allenamenti a settimana, formula mensile (300€).', 5),
('coppia', 3, '3 mesi', 750, 'totale in due', '125€ al mese a persona · pagabile in 2 rate', 150, 1,
 'Anamnesi e misurazioni per entrambi\nProgramma personalizzato per ciascuno\n3 sessioni insieme a settimana (60–75 min)\nVi allenate insieme e vi motivate a vicenda',
 'Ciao Rosario! Siamo interessati al Percorso di Coppia, 3 allenamenti a settimana, pacchetto 3 mesi (750€).', 6),
('coppia', 2, 'Mensile', 200, '/mese in due', '100€ a persona', NULL, 0,
 'Anamnesi e misurazioni per entrambi\nProgramma personalizzato per ciascuno\n2 sessioni insieme a settimana (60–75 min)\nVi allenate insieme e vi motivate a vicenda',
 'Ciao Rosario! Siamo interessati al Percorso di Coppia, 2 allenamenti a settimana, formula mensile (200€).', 7),
('coppia', 2, '3 mesi', 500, 'totale in due', '83€ al mese a persona · pagabile in 2 rate', 100, 1,
 'Anamnesi e misurazioni per entrambi\nProgramma personalizzato per ciascuno\n2 sessioni insieme a settimana (60–75 min)\nVi allenate insieme e vi motivate a vicenda',
 'Ciao Rosario! Siamo interessati al Percorso di Coppia, 2 allenamenti a settimana, pacchetto 3 mesi (500€).', 8),
('coaching', NULL, 'Basic', 35, '6–8 settimane', NULL, NULL, 0,
 'Scheda personalizzata su obiettivi, livello e disponibilità\nSpiegazione dettagliata di ogni esercizio\nCheck periodici, online o dal vivo\nRinnovabile a fine ciclo',
 'Ciao Rosario! Sono interessato al Coaching Basic (35€).', 9),
('coaching', NULL, 'Completo', 50, '6–8 settimane', 'Include 1 allenamento one-to-one con me', NULL, 1,
 'Tutto quello che c''è nel Basic\n1 allenamento one-to-one, da concordare insieme\nCheck periodici, online o dal vivo\nRinnovabile a fine ciclo',
 'Ciao Rosario! Sono interessato al Coaching Completo con allenamento one-to-one (50€).', 10);

INSERT INTO certifications (title, issuer, year, image, sort) VALUES
('Laurea in Scienze Motorie', 'Università Pegaso · L-22', '2026', NULL, 1),
('Personal Trainer 3° livello', 'ASI · riconosciuto CONI', '2025', '/images/attestati/asi-personal-trainer-3-livello-2025-03.jpg', 2),
('Personal Trainer 2° livello', 'ASI · riconosciuto CONI', '2025', '/images/attestati/asi-personal-trainer-2-livello-2025-02.jpg', 3),
('Personal Trainer 1° livello', 'ASI · riconosciuto CONI', '2024', '/images/attestati/asi-personal-trainer-1-livello-2024-12.jpg', 4),
('Personal Trainer EQF 4', 'EREPS · Registro europeo', 'Europa', '/images/attestati/ereps-personal-trainer-eqf4.jpg', 5),
('Ipertrofia e programmazione', 'Fitnessway', '2024', '/images/attestati/fitnessway-ipertrofia-programmazione-2024-12.jpg', 6),
('Alimentazione per lo sportivo', 'ASI · riconosciuto CONI', '2024', '/images/attestati/asi-operatore-alimentazione-sportivo-2024-12.jpg', 7),
('Istruttore di Ginnastica Posturale', 'ATS', '2025', '/images/attestati/ats-istruttore-ginnastica-posturale-2025-07.jpg', 8),
('Istruttore di Ginnastica Posturale', 'ACSI · riconosciuto CONI', '2025', '/images/attestati/acsi-istruttore-ginnastica-posturale-2025-07.jpg', 9);

-- Recensioni: tabella pronta, si riempie dal pannello.
