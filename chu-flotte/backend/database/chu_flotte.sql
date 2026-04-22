-- ============================================================
-- CHU Mohammed VI – Base de données Gestion Flotte Téléphonique
-- Fichier : chu_flotte.sql
-- Utilisation : mysql -u root -p chu_flotte < chu_flotte.sql
-- ============================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- Structure des tables
CREATE TABLE IF NOT EXISTS `administrateurs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `nom` varchar(255) NOT NULL,
  `prenom` varchar(255) NOT NULL,
  `identifiant` varchar(255) NOT NULL UNIQUE,
  `mot_de_passe` varchar(255) NOT NULL,
  `actif` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `structures` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `nom` varchar(200) NOT NULL,
  `type` enum('Hopital','Centre','Direction Generale') NOT NULL,
  `abreviation` varchar(20) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `divisions` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `nom` varchar(200) NOT NULL,
  `structure_id` bigint unsigned NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  FOREIGN KEY (`structure_id`) REFERENCES `structures`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `services` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `nom` varchar(200) NOT NULL,
  `division_id` bigint unsigned NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  FOREIGN KEY (`division_id`) REFERENCES `divisions`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `marches` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `numero` varchar(50) NOT NULL,
  `annee` int NOT NULL,
  `description` text,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `bons_commande` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `numero` varchar(50) NOT NULL,
  `annee` int NOT NULL,
  `numero_prestation` varchar(100) DEFAULT NULL,
  `marche_id` bigint unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  FOREIGN KEY (`marche_id`) REFERENCES `marches`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `telephones` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `numero` varchar(30) NOT NULL UNIQUE,
  `imei` varchar(20) DEFAULT NULL UNIQUE,
  `numero_serie` varchar(50) DEFAULT NULL,
  `marque` varchar(100) NOT NULL,
  `modele` varchar(100) NOT NULL,
  `type` enum('Smart','Simple','Basique') NOT NULL,
  `statut` enum('Disponible','Affecte','Stock','Reforme') NOT NULL DEFAULT 'Disponible',
  `numero_prestation` varchar(100) DEFAULT NULL,
  `marche_id` bigint unsigned DEFAULT NULL,
  `bon_commande_id` bigint unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  FOREIGN KEY (`marche_id`) REFERENCES `marches`(`id`) ON DELETE SET NULL,
  FOREIGN KEY (`bon_commande_id`) REFERENCES `bons_commande`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `lignes_telephone` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `numero` varchar(30) NOT NULL UNIQUE,
  `forfait` varchar(50) NOT NULL,
  `type_tel` enum('Smart','Simple') NOT NULL,
  `nature_forfait` varchar(100) NOT NULL,
  `statut` enum('Disponible','Affectee') NOT NULL DEFAULT 'Disponible',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `affectations` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `ligne_telephone_id` bigint unsigned NOT NULL,
  `telephone_id` bigint unsigned DEFAULT NULL,
  `service_id` bigint unsigned NOT NULL,
  `nom_beneficiaire` varchar(200) NOT NULL,
  `fonction` varchar(200) DEFAULT NULL,
  `date_debut` date NOT NULL,
  `date_fin` date DEFAULT NULL,
  `statut` enum('Active','Cloturee') NOT NULL DEFAULT 'Active',
  `auteur_modif` varchar(200) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  FOREIGN KEY (`ligne_telephone_id`) REFERENCES `lignes_telephone`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`telephone_id`) REFERENCES `telephones`(`id`) ON DELETE SET NULL,
  FOREIGN KEY (`service_id`) REFERENCES `services`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `stock` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `telephone_id` bigint unsigned NOT NULL,
  `quantite` int NOT NULL DEFAULT 1,
  `type` enum('Entree','Sortie') NOT NULL,
  `motif` varchar(300) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  FOREIGN KEY (`telephone_id`) REFERENCES `telephones`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `alertes` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `type` varchar(100) NOT NULL,
  `message` text NOT NULL,
  `niveau` enum('Info','Warning','Danger') NOT NULL DEFAULT 'Info',
  `est_lue` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `pieces_jointes` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `telephone_id` bigint unsigned NOT NULL,
  `nom_fichier` varchar(255) NOT NULL,
  `chemin` varchar(500) NOT NULL,
  `type_fichier` varchar(100) DEFAULT NULL,
  `description` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  FOREIGN KEY (`telephone_id`) REFERENCES `telephones`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `migrations` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `migration` varchar(255) NOT NULL,
  `batch` int NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- Données initiales
-- ============================================================

-- Admin (mot de passe: admin123, hashé avec bcrypt)
INSERT INTO `administrateurs` (`nom`,`prenom`,`identifiant`,`mot_de_passe`,`actif`,`created_at`,`updated_at`)
VALUES ('Admin','CHU','admin','$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',1,NOW(),NOW());

-- Structures CHU Mohammed VI
INSERT INTO `structures` (`nom`,`type`,`abreviation`,`created_at`,`updated_at`) VALUES
('Direction Générale','Direction Generale','DG',NOW(),NOW()),
('Hôpital Ar-Razi','Hopital','HAR',NOW(),NOW()),
('Hôpital d''Oncologie et Hématologie','Hopital','HOH',NOW(),NOW()),
('Hôpital Ibn Nafis','Hopital','HIN',NOW(),NOW()),
('Hôpital Ibn Tofail','Hopital','HIT',NOW(),NOW()),
('Hôpital Mère et Enfant','Hopital','HME',NOW(),NOW()),
('Centre de Médecine Régénérative','Centre','CMR',NOW(),NOW()),
('Centre de Recherche Clinique','Centre','CRC',NOW(),NOW());

-- Divisions (DG = id 1)
INSERT INTO `divisions` (`nom`,`structure_id`,`created_at`,`updated_at`) VALUES
('DSI',1,NOW(),NOW()),
('DAF',1,NOW(),NOW()),
('DRH',1,NOW(),NOW());

-- Services
INSERT INTO `services` (`nom`,`division_id`,`created_at`,`updated_at`) VALUES
('SMPSI',1,NOW(),NOW()),
('SEASI',1,NOW(),NOW()),
('SC',2,NOW(),NOW()),
('SB',2,NOW(),NOW()),
('SRH',3,NOW(),NOW());

-- Marchés
INSERT INTO `marches` (`numero`,`annee`,`description`,`created_at`,`updated_at`) VALUES
('117',2024,'Marché téléphones intelligents 2024',NOW(),NOW()),
('45',2025,'Marché téléphones 2025',NOW(),NOW());

-- Bons de commande
INSERT INTO `bons_commande` (`numero`,`annee`,`marche_id`,`numero_prestation`,`created_at`,`updated_at`) VALUES
('17',2026,1,'PREST-001',NOW(),NOW()),
('22',2026,2,'PREST-002',NOW(),NOW());

-- Téléphones
INSERT INTO `telephones` (`numero`,`imei`,`marque`,`modele`,`type`,`statut`,`marche_id`,`bon_commande_id`,`numero_prestation`,`created_at`,`updated_at`) VALUES
('0612132001','352099001','Samsung','Galaxy A14','Smart','Affecte',1,1,'PREST-001',NOW(),NOW()),
('0612132002','352099002','Nokia','105','Simple','Affecte',1,1,'PREST-001',NOW(),NOW()),
('0612132003','352099003','Samsung','Galaxy A25','Smart','Disponible',1,1,'PREST-001',NOW(),NOW()),
('0612132004','352099004','Huawei','Nova 11','Smart','Affecte',2,2,'PREST-002',NOW(),NOW()),
('0612132005','352099005','Nokia','3310','Simple','Disponible',2,2,'PREST-002',NOW(),NOW());

-- Lignes téléphoniques
INSERT INTO `lignes_telephone` (`numero`,`forfait`,`type_tel`,`nature_forfait`,`statut`,`created_at`,`updated_at`) VALUES
('0612132001','F1','Smart','30h+30Go','Affectee',NOW(),NOW()),
('0661450002','F2','Simple','15h','Affectee',NOW(),NOW()),
('0661460003','F1','Smart','30h+30Go','Disponible',NOW(),NOW()),
('0661470004','F3','Smart','20h+20Go','Affectee',NOW(),NOW()),
('0661480005','F2','Simple','15h','Disponible',NOW(),NOW());

-- Affectations
INSERT INTO `affectations` (`ligne_telephone_id`,`telephone_id`,`service_id`,`nom_beneficiaire`,`fonction`,`date_debut`,`statut`,`auteur_modif`,`created_at`,`updated_at`) VALUES
(1,1,1,'Mohammed Alami','Chef de service','2024-03-01','Active','Admin CHU',NOW(),NOW()),
(2,2,1,'Équipe Informatique','Flotte service','2024-03-01','Active','Admin CHU',NOW(),NOW()),
(4,4,2,'Fatima Zahra Benali','Membre','2024-06-15','Active','Admin CHU',NOW(),NOW()),
(1,1,3,'Hamza Rachidi','Technicien','2023-01-10','Cloturee','Admin CHU',NOW(),NOW());

UPDATE `affectations` SET `date_fin`='2024-02-28' WHERE `statut`='Cloturee';

-- Stock (mouvements)
INSERT INTO `stock` (`telephone_id`,`quantite`,`type`,`motif`,`created_at`,`updated_at`) VALUES
(1,1,'Entree','Réception marché 117/2024',NOW(),NOW()),
(1,1,'Sortie','Affectation Mohammed Alami',NOW(),NOW()),
(3,1,'Entree','Réception marché 117/2024',NOW(),NOW()),
(5,1,'Entree','Réception marché 45/2025',NOW(),NOW());

-- Alertes
INSERT INTO `alertes` (`type`,`message`,`niveau`,`est_lue`,`created_at`,`updated_at`) VALUES
('Ligne non affectée','La ligne 0661460003 est disponible depuis plus de 30 jours.','Warning',0,NOW(),NOW()),
('Stock faible','Stock de téléphones disponibles inférieur à 5 unités.','Danger',0,NOW(),NOW()),
('Info système','Base de données initialisée avec les données du CHU Mohammed VI.','Info',0,NOW(),NOW());

SET FOREIGN_KEY_CHECKS = 1;
