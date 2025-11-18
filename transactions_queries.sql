-- ===================================
-- REQUÊTES SQL POUR LA TABLE TRANSACTIONS
-- ===================================

USE formation;

-- ===================================
-- 1. CRÉATION DE LA TABLE (version finale)
-- ===================================
CREATE TABLE IF NOT EXISTS `transactions` (
  `id_trans` int(11) NOT NULL AUTO_INCREMENT,
  `reference` varchar(50) UNIQUE NOT NULL,
  `montant` decimal(10,2) NOT NULL,
  `date_trans` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `statut_trans` enum('En_attente','Validee','Echouee','Annulee') DEFAULT 'En_attente',
  `methode_paiement` enum('Carte_bancaire','Virement','Mobile_money') NOT NULL,
  `id` int(11) NOT NULL,
  `id_form` int(11) NOT NULL,
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_trans`),
  KEY `fk_transaction_user` (`id`),
  KEY `fk_transaction_formation` (`id_form`),
  CONSTRAINT `fk_transaction_user` FOREIGN KEY (`id`) REFERENCES `utilisateurs` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_transaction_formation` FOREIGN KEY (`id_form`) REFERENCES `formations` (`id_form`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ===================================
-- 2. INSERTION DE DONNÉES
-- ===================================

-- Insérer une nouvelle transaction
INSERT INTO `transactions` (
    `reference`,
    `montant`, 
    `statut_trans`, 
    `methode_paiement`, 
    `id`, 
    `id_form`
) VALUES (
    'TXN-2024-001',
    150.00, 
    'En_attente', 
    'Carte_bancaire', 
    1, 
    1
);

-- Insérer plusieurs transactions
INSERT INTO `transactions` (`reference`, `montant`, `statut_trans`, `methode_paiement`, `id`, `id_form`) VALUES
('TXN-2024-002', 200.50, 'Validee', 'Virement', 2, 1),
('TXN-2024-003', 75.00, 'En_attente', 'Mobile_money', 3, 2),
('TXN-2024-004', 300.00, 'Validee', 'Carte_bancaire', 4, 3),
('TXN-2024-005', 125.75, 'Echouee', 'Virement', 5, 2);

-- Fonction pour générer une référence unique
-- SELECT CONCAT('TXN-', YEAR(NOW()), '-', LPAD(COALESCE(MAX(SUBSTRING(reference, -3)), 0) + 1, 3, '0')) as nouvelle_reference
-- FROM transactions 
-- WHERE reference LIKE CONCAT('TXN-', YEAR(NOW()), '-%');

-- ===================================
-- 3. CONSULTATION DE DONNÉES
-- ===================================

-- Sélectionner toutes les transactions
SELECT * FROM `transactions` ORDER BY `date_trans` DESC;

-- Sélectionner les transactions avec informations utilisateur et formation
SELECT 
    t.id_trans,
    t.reference,
    t.montant,
    t.date_trans,
    t.statut_trans,
    t.methode_paiement,
    u.nom_user,
    u.prenom_user,
    u.email_user,
    f.titre_form,
    f.frais_form
FROM `transactions` t
INNER JOIN `utilisateurs` u ON t.id = u.id
INNER JOIN `formations` f ON t.id_form = f.id_form
ORDER BY t.date_trans DESC;

-- Sélectionner les transactions d'un utilisateur spécifique
SELECT 
    t.*,
    f.titre_form,
    f.frais_form
FROM `transactions` t
INNER JOIN `formations` f ON t.id_form = f.id_form
WHERE t.id = 1
ORDER BY t.date_trans DESC;

-- Sélectionner les transactions d'une formation spécifique
SELECT 
    t.*,
    u.nom_user,
    u.prenom_user,
    u.email_user
FROM `transactions` t
INNER JOIN `utilisateurs` u ON t.id = u.id
WHERE t.id_form = 1
ORDER BY t.date_trans DESC;

-- Sélectionner les transactions par statut
SELECT * FROM `transactions` 
WHERE `statut_trans` = 'Validee'
ORDER BY `date_trans` DESC;

-- Sélectionner les transactions par méthode de paiement
SELECT * FROM `transactions` 
WHERE `methode_paiement` = 'Carte_bancaire'
ORDER BY `date_trans` DESC;

-- Rechercher une transaction par référence
SELECT 
    t.*,
    u.nom_user,
    u.prenom_user,
    u.email_user,
    f.titre_form
FROM `transactions` t
INNER JOIN `utilisateurs` u ON t.id = u.id
INNER JOIN `formations` f ON t.id_form = f.id_form
WHERE t.reference = 'TXN-2024-001';

-- Sélectionner les transactions par période
SELECT * FROM `transactions` 
WHERE DATE(`date_trans`) BETWEEN '2024-01-01' AND '2024-12-31'
ORDER BY `date_trans` DESC;

-- ===================================
-- 4. MISE À JOUR DE DONNÉES
-- ===================================

-- Mettre à jour le statut d'une transaction
UPDATE `transactions` 
SET `statut_trans` = 'Validee', `updated_at` = CURRENT_TIMESTAMP
WHERE `id_trans` = 1;

-- Mettre à jour le montant d'une transaction
UPDATE `transactions` 
SET `montant` = 175.00, `updated_at` = CURRENT_TIMESTAMP
WHERE `id_trans` = 1;

-- Annuler une transaction
UPDATE `transactions` 
SET `statut_trans` = 'Annulee', `updated_at` = CURRENT_TIMESTAMP
WHERE `id_trans` = 1;

-- ===================================
-- 5. REQUÊTES STATISTIQUES
-- ===================================

-- Total des revenus par formation
SELECT 
    f.titre_form,
    COUNT(t.id_trans) as nombre_transactions,
    SUM(CASE WHEN t.statut_trans = 'Validee' THEN t.montant ELSE 0 END) as revenus_valides,
    SUM(t.montant) as revenus_total
FROM `formations` f
LEFT JOIN `transactions` t ON f.id_form = t.id_form
GROUP BY f.id_form, f.titre_form
ORDER BY revenus_valides DESC;

-- Statistiques par méthode de paiement
SELECT 
    `methode_paiement`,
    COUNT(*) as nombre_transactions,
    SUM(CASE WHEN `statut_trans` = 'Validee' THEN `montant` ELSE 0 END) as montant_valide,
    AVG(CASE WHEN `statut_trans` = 'Validee' THEN `montant` ELSE NULL END) as montant_moyen
FROM `transactions`
GROUP BY `methode_paiement`
ORDER BY nombre_transactions DESC;

-- Statistiques par statut
SELECT 
    `statut_trans`,
    COUNT(*) as nombre_transactions,
    SUM(`montant`) as montant_total,
    AVG(`montant`) as montant_moyen
FROM `transactions`
GROUP BY `statut_trans`
ORDER BY nombre_transactions DESC;

-- Revenus par mois
SELECT 
    YEAR(`date_trans`) as annee,
    MONTH(`date_trans`) as mois,
    COUNT(*) as nombre_transactions,
    SUM(CASE WHEN `statut_trans` = 'Validee' THEN `montant` ELSE 0 END) as revenus_valides
FROM `transactions`
GROUP BY YEAR(`date_trans`), MONTH(`date_trans`)
ORDER BY annee DESC, mois DESC;

-- ===================================
-- 6. REQUÊTES POUR L'ADMINISTRATION
-- ===================================

-- Transactions en attente (à traiter)
SELECT 
    t.id_trans,
    t.reference,
    t.montant,
    t.date_trans,
    t.methode_paiement,
    u.nom_user,
    u.prenom_user,
    u.email_user,
    f.titre_form
FROM `transactions` t
INNER JOIN `utilisateurs` u ON t.id = u.id
INNER JOIN `formations` f ON t.id_form = f.id_form
WHERE t.statut_trans = 'En_attente'
ORDER BY t.date_trans ASC;

-- Transactions échouées (à investiguer)
SELECT 
    t.id_trans,
    t.reference,
    t.montant,
    t.date_trans,
    t.methode_paiement,
    u.nom_user,
    u.prenom_user,
    u.email_user,
    f.titre_form
FROM `transactions` t
INNER JOIN `utilisateurs` u ON t.id = u.id
INNER JOIN `formations` f ON t.id_form = f.id_form
WHERE t.statut_trans = 'Echouee'
ORDER BY t.date_trans DESC;

-- Vérifier si un utilisateur a payé pour une formation
SELECT 
    t.id_trans,
    t.statut_trans,
    t.montant,
    t.date_trans
FROM `transactions` t
WHERE t.id = ? AND t.id_form = ? AND t.statut_trans = 'Validee';

-- ===================================
-- 7. SUPPRESSION DE DONNÉES
-- ===================================

-- Supprimer une transaction spécifique
DELETE FROM `transactions` WHERE `id_trans` = 1;

-- Supprimer les transactions annulées anciennes (plus de 30 jours)
DELETE FROM `transactions` 
WHERE `statut_trans` = 'Annulee' 
AND `date_trans` < DATE_SUB(NOW(), INTERVAL 30 DAY);

-- ===================================
-- 8. GESTION DES RÉFÉRENCES UNIQUES
-- ===================================

-- Générer une nouvelle référence unique pour l'année courante
SELECT CONCAT('TXN-', YEAR(NOW()), '-', LPAD(COALESCE(MAX(CAST(SUBSTRING(reference, -3) AS UNSIGNED)), 0) + 1, 3, '0')) as nouvelle_reference
FROM transactions 
WHERE reference LIKE CONCAT('TXN-', YEAR(NOW()), '-%');

-- Vérifier si une référence existe déjà
SELECT COUNT(*) as existe 
FROM transactions 
WHERE reference = 'TXN-2024-001';

-- Générer une référence basée sur l'ID utilisateur et formation
SELECT CONCAT('TXN-U', ?, '-F', ?, '-', UNIX_TIMESTAMP()) as reference_personnalisee;

-- ===================================
-- 9. REQUÊTES DE VÉRIFICATION
-- ===================================

-- Vérifier l'intégrité des données
SELECT 
    t.id_trans,
    t.id,
    t.id_form,
    CASE WHEN u.id IS NULL THEN 'UTILISATEUR INEXISTANT' ELSE 'OK' END as verif_user,
    CASE WHEN f.id_form IS NULL THEN 'FORMATION INEXISTANTE' ELSE 'OK' END as verif_formation
FROM `transactions` t
LEFT JOIN `utilisateurs` u ON t.id = u.id
LEFT JOIN `formations` f ON t.id_form = f.id_form
WHERE u.id IS NULL OR f.id_form IS NULL;

-- Compter les transactions par table liée
SELECT 
    'Total transactions' as type,
    COUNT(*) as nombre
FROM `transactions`
UNION ALL
SELECT 
    'Transactions avec utilisateur valide' as type,
    COUNT(*)
FROM `transactions` t
INNER JOIN `utilisateurs` u ON t.id = u.id
UNION ALL
SELECT 
    'Transactions avec formation valide' as type,
    COUNT(*)
FROM `transactions` t
INNER JOIN `formations` f ON t.id_form = f.id_form;
