-- ===================================
-- DIAGNOSTIC POUR LA TABLE TRANSACTIONS
-- ===================================

USE formation;

-- 1. Vérifier l'existence des tables référencées
SELECT 'Vérification des tables existantes' as diagnostic;

SELECT TABLE_NAME, ENGINE, TABLE_COLLATION 
FROM information_schema.TABLES 
WHERE TABLE_SCHEMA = 'formation' 
AND TABLE_NAME IN ('utilisateurs', 'formations', 'transactions');

-- 2. Vérifier la structure de la table utilisateurs
SELECT 'Structure de la table utilisateurs' as diagnostic;
DESCRIBE utilisateurs;

-- 3. Vérifier la structure de la table formations  
SELECT 'Structure de la table formations' as diagnostic;
DESCRIBE formations;

-- 4. Vérifier les contraintes existantes
SELECT 'Contraintes existantes' as diagnostic;
SELECT 
    TABLE_NAME,
    COLUMN_NAME,
    CONSTRAINT_NAME,
    REFERENCED_TABLE_NAME,
    REFERENCED_COLUMN_NAME
FROM information_schema.KEY_COLUMN_USAGE 
WHERE TABLE_SCHEMA = 'formation' 
AND REFERENCED_TABLE_NAME IS NOT NULL;

-- ===================================
-- SOLUTION 1: CRÉATION ÉTAPE PAR ÉTAPE
-- ===================================

-- Supprimer la table transactions si elle existe (pour recommencer proprement)
DROP TABLE IF EXISTS `transactions`;

-- Créer d'abord la table sans les contraintes de clés étrangères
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

-- Ajouter les contraintes de clés étrangères après création
-- (Ceci permettra de voir exactement où est le problème)

-- Contrainte pour id
ALTER TABLE `transactions` 
ADD CONSTRAINT `fk_transaction_user` 
FOREIGN KEY (`id`) REFERENCES `utilisateurs` (`id`) 
ON DELETE CASCADE ON UPDATE CASCADE;

-- Contrainte pour id_form
ALTER TABLE `transactions` 
ADD CONSTRAINT `fk_transaction_formation` 
FOREIGN KEY (`id_form`) REFERENCES `formations` (`id_form`) 
ON DELETE CASCADE ON UPDATE CASCADE;

-- ===================================
-- SOLUTION 2: CRÉATION ALTERNATIVE SI LES TABLES N'EXISTENT PAS
-- ===================================

-- Si les tables n'existent pas, créer d'abord les tables de base

-- Table utilisateurs (structure minimale)
CREATE TABLE IF NOT EXISTS `utilisateurs` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nom_user` varchar(50) NOT NULL,
  `prenom_user` varchar(50) NOT NULL,
  `email_user` varchar(100) UNIQUE NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('admin','formateur','apprenant') DEFAULT 'apprenant',
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Table formations (structure minimale)
CREATE TABLE IF NOT EXISTS `formations` (
  `id_form` int(11) NOT NULL AUTO_INCREMENT,
  `titre_form` varchar(255) NOT NULL,
  `description` text,
  `statut_form` enum('Active','Inactive','Brouillon') DEFAULT 'Active',
  `duree_form` varchar(20) DEFAULT NULL,
  `frais_form` decimal(10,2) DEFAULT NULL,
  `date_form` date DEFAULT NULL,
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_form`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ===================================
-- SOLUTION 3: CRÉATION SANS CONTRAINTES (temporaire)
-- ===================================

-- Si vous voulez créer la table rapidement sans contraintes pour tester
DROP TABLE IF EXISTS `transactions_temp`;

CREATE TABLE `transactions_temp` (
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
  UNIQUE KEY `unique_reference` (`reference`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Message final
SELECT 'Diagnostic terminé. Exécutez les requêtes ci-dessus pour identifier le problème.' as message;
