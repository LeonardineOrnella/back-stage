-- Table des lives (conférences) liés aux formations
CREATE TABLE IF NOT EXISTS formation.conference_live (
  id_live INT AUTO_INCREMENT PRIMARY KEY,
  titre_live VARCHAR(255) NOT NULL,
  dateheure_live DATETIME NOT NULL,
  duree_live VARCHAR(50),
  lien VARCHAR(500),
  id_form INT NOT NULL,
  CONSTRAINT fk_live_formation FOREIGN KEY (id_form) REFERENCES formation.formations(id_form) ON DELETE CASCADE
);

-- Ensure resultats table has required columns
USE formation;

ALTER TABLE resultats 
  ADD COLUMN IF NOT EXISTS id_user INT NULL,
  ADD COLUMN IF NOT EXISTS id_qcm INT NULL,
  ADD COLUMN IF NOT EXISTS total_questions INT NULL,
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP;

-- Normalize column names if legacy names exist
-- Example changes if your schema differs (uncomment as needed):
-- ALTER TABLE resultats CHANGE COLUMN id_resultat id_result INT;
-- ALTER TABLE resultats CHANGE COLUMN NOTE note FLOAT;

-- Add photo column to utilisateurs if not exists
ALTER TABLE `utilisateurs`
  ADD COLUMN IF NOT EXISTS `photo` varchar(255) NULL AFTER `specialite`;
-- Script de mise à jour de la base de données pour les formations
-- Exécutez ce script dans votre base de données MySQL

USE formation;

-- Créer la table formations si elle n'existe pas
CREATE TABLE IF NOT EXISTS `formations` (
  `id_form` int(11) NOT NULL AUTO_INCREMENT,
  `titre_form` varchar(255) NOT NULL,
  `description` text,
  `statut_form` enum('Active','Inactive','Brouillon') DEFAULT 'Active',
  `duree_form` varchar(20) DEFAULT NULL,
  `frais_form` decimal(10,2) DEFAULT NULL,
  `date_form` date DEFAULT NULL,
  `id_categ` int(11) NOT NULL,
  `image_couverture` varchar(255) DEFAULT NULL,
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_form`),
  KEY `fk_formation_categorie` (`id_categ`),
  CONSTRAINT `fk_formation_categorie` FOREIGN KEY (`id_categ`) REFERENCES `categories` (`id_categ`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Créer la table ressources si elle n'existe pas
CREATE TABLE IF NOT EXISTS `ressources` (
  `id_res` int(11) NOT NULL AUTO_INCREMENT,
  `type` enum('pdf','video') NOT NULL,
  `url` varchar(255) NOT NULL,
  `nom_fichier` varchar(255) DEFAULT NULL,
  `taille_fichier` bigint(20) DEFAULT NULL,
  `id_chap` int(11) NOT NULL,
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_res`),
  KEY `fk_ressource_chapitre` (`id_chap`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Modifier la table chapitres pour pointer vers formations au lieu de categories
-- D'abord, supprimer la contrainte existante si elle existe
ALTER TABLE `chapitres` DROP FOREIGN KEY IF EXISTS `fk_chapitre_categorie`;

-- Modifier la colonne id_categ en id_form
ALTER TABLE `chapitres` CHANGE `id_categ` `id_form` int(11) NOT NULL;

-- Ajouter la nouvelle contrainte
ALTER TABLE `chapitres` 
ADD CONSTRAINT `fk_chapitre_formation` FOREIGN KEY (`id_form`) REFERENCES `formations` (`id_form`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Ajouter la contrainte pour les ressources
ALTER TABLE `ressources` 
ADD CONSTRAINT `fk_ressource_chapitre` FOREIGN KEY (`id_chap`) REFERENCES `chapitres` (`id_chap`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Créer la table transactions pour gérer les paiements d'inscription
-- Étape 1: Créer la table sans les contraintes de clés étrangères
DROP TABLE IF EXISTS `transactions`;

CREATE TABLE `transactions` (
  `id_trans` int(11) NOT NULL AUTO_INCREMENT,
  `reference` varchar(50) NOT NULL,
  `montant` decimal(10,2) NOT NULL,
  `date_trans` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `statut_trans` enum('En_attente','Validee','Echouee','Annulee') DEFAULT 'En_attente',
  `methode_paiement` enum('Carte_bancaire','Virement','Mobile_money') NOT NULL,
  `id` int(11) NOT NULL,
  `id_form` int(11) NOT NULL,
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_trans`),
  UNIQUE KEY `unique_reference` (`reference`),
  KEY `idx_transaction_user` (`id`),
  KEY `idx_transaction_formation` (`id_form`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Étape 2: Ajouter les contraintes de clés étrangères (si les tables existent)
-- Vérifier d'abord si la table utilisateurs existe
SET @sql = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLES 
   WHERE TABLE_SCHEMA = 'formation' 
   AND TABLE_NAME = 'utilisateurs') > 0,
  'ALTER TABLE transactions ADD CONSTRAINT fk_transaction_user FOREIGN KEY (id) REFERENCES utilisateurs(id) ON DELETE CASCADE ON UPDATE CASCADE;',
  'SELECT "Table utilisateurs n\'existe pas - contrainte non ajoutée" as message;'
));

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Vérifier d'abord si la table formations existe
SET @sql = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLES 
   WHERE TABLE_SCHEMA = 'formation' 
   AND TABLE_NAME = 'formations') > 0,
  'ALTER TABLE transactions ADD CONSTRAINT fk_transaction_formation FOREIGN KEY (id_form) REFERENCES formations(id_form) ON DELETE CASCADE ON UPDATE CASCADE;',
  'SELECT "Table formations n\'existe pas - contrainte non ajoutée" as message;'
));

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Créer les dossiers d'upload s'ils n'existent pas
-- Note: Ces commandes doivent être exécutées dans le terminal, pas dans MySQL
-- mkdir -p uploads/couvertures
-- mkdir -p uploads/ressources
 
-- Table des paramètres globaux (clé/valeur)
CREATE TABLE IF NOT EXISTS `parametres` (
  `id_param` int(11) NOT NULL AUTO_INCREMENT,
  `cle` varchar(100) NOT NULL UNIQUE,
  `valeur` text NULL,
  `description` varchar(255) DEFAULT NULL,
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_param`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;