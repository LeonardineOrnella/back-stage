const db = require('../config/db');

const Transaction = {
    // Obtenir toutes les transactions avec détails utilisateur et formation
    getAll: (callback) => {
        const query = `
            SELECT 
                t.id_trans,
                t.reference,
                t.montant,
                t.date_trans,
                t.statut_trans,
                t.methode_paiement,
                t.id,
                t.id_form,
                t.created_at,
                t.updated_at,
                u.nom as nom_user,
                u.prenom as prenom_user,
                u.email as email_user,
                f.titre_form,
                f.frais_form
            FROM formation.transactions t
            INNER JOIN formation.utilisateurs u ON t.id = u.id
            INNER JOIN formation.formations f ON t.id_form = f.id_form
            ORDER BY t.date_trans DESC
        `;
        db.query(query, callback);
    },

    // Obtenir une transaction par ID
    getById: (id_trans, callback) => {
        const query = `
            SELECT 
                t.*,
                u.nom as nom_user,
                u.prenom as prenom_user,
                u.email as email_user,
                f.titre_form,
                f.frais_form,
                f.description as description_form
            FROM formation.transactions t
            INNER JOIN formation.utilisateurs u ON t.id = u.id
            INNER JOIN formation.formations f ON t.id_form = f.id_form
            WHERE t.id_trans = ?
        `;
        db.query(query, [id_trans], callback);
    },

    // Obtenir une transaction par référence
    getByReference: (reference, callback) => {
        const query = `
            SELECT 
                t.*,
                u.nom as nom_user,
                u.prenom as prenom_user,
                u.email as email_user,
                f.titre_form,
                f.frais_form
            FROM formation.transactions t
            INNER JOIN formation.utilisateurs u ON t.id = u.id
            INNER JOIN formation.formations f ON t.id_form = f.id_form
            WHERE t.reference = ?
        `;
        db.query(query, [reference], callback);
    },

    // Obtenir les transactions d'un utilisateur
    getByUserId: (userId, callback) => {
        const query = `
            SELECT 
                t.*,
                f.titre_form,
                f.frais_form,
                f.image_couverture
            FROM formation.transactions t
            INNER JOIN formation.formations f ON t.id_form = f.id_form
            WHERE t.id = ?
            ORDER BY t.date_trans DESC
        `;
        db.query(query, [userId], callback);
    },

    // Obtenir les transactions d'une formation
    getByFormationId: (formationId, callback) => {
        const query = `
            SELECT 
                t.*,
                u.nom as nom_user,
                u.prenom as prenom_user,
                u.email as email_user
            FROM formation.transactions t
            INNER JOIN formation.utilisateurs u ON t.id = u.id
            WHERE t.id_form = ?
            ORDER BY t.date_trans DESC
        `;
        db.query(query, [formationId], callback);
    },

    // Obtenir les transactions par statut
    getByStatus: (status, callback) => {
        const query = `
            SELECT 
                t.*,
                u.nom as nom_user,
                u.prenom as prenom_user,
                u.email as email_user,
                f.titre_form
            FROM formation.transactions t
            INNER JOIN formation.utilisateurs u ON t.id = u.id
            INNER JOIN formation.formations f ON t.id_form = f.id_form
            WHERE t.statut_trans = ?
            ORDER BY t.date_trans DESC
        `;
        db.query(query, [status], callback);
    },

    // Obtenir les transactions par méthode de paiement
    getByPaymentMethod: (method, callback) => {
        const query = `
            SELECT 
                t.*,
                u.nom as nom_user,
                u.prenom as prenom_user,
                u.email as email_user,
                f.titre_form
            FROM formation.transactions t
            INNER JOIN formation.utilisateurs u ON t.id = u.id
            INNER JOIN formation.formations f ON t.id_form = f.id_form
            WHERE t.methode_paiement = ?
            ORDER BY t.date_trans DESC
        `;
        db.query(query, [method], callback);
    },

    // Créer une nouvelle transaction
    create: (transactionData, callback) => {
        // Générer une référence unique si elle n'est pas fournie
        if (!transactionData.reference) {
            const generateReference = () => {
                const year = new Date().getFullYear();
                const timestamp = Date.now().toString().slice(-6);
                return `TXN-${year}-${timestamp}`;
            };
            transactionData.reference = generateReference();
        }

        db.query('INSERT INTO formation.transactions SET ?', transactionData, callback);
    },

    // Mettre à jour une transaction
    update: (id_trans, transactionData, callback) => {
        transactionData.updated_at = new Date();
        db.query('UPDATE formation.transactions SET ? WHERE id_trans = ?', [transactionData, id_trans], callback);
    },

    // Supprimer une transaction
    delete: (id_trans, callback) => {
        db.query('DELETE FROM formation.transactions WHERE id_trans = ?', [id_trans], callback);
    },

    // Vérifier si un utilisateur a payé pour une formation
    checkUserPayment: (userId, formationId, callback) => {
        const query = `
            SELECT 
                t.id_trans,
                t.reference,
                t.statut_trans,
                t.montant,
                t.date_trans
            FROM formation.transactions t
            WHERE t.id = ? AND t.id_form = ? AND t.statut_trans = 'Validee'
            ORDER BY t.date_trans DESC
            LIMIT 1
        `;
        db.query(query, [userId, formationId], callback);
    },

    // Obtenir les statistiques des transactions
    getStats: (callback) => {
        const query = `
            SELECT 
                COUNT(*) as total_transactions,
                COUNT(CASE WHEN statut_trans = 'Validee' THEN 1 END) as transactions_validees,
                COUNT(CASE WHEN statut_trans = 'En_attente' THEN 1 END) as transactions_en_attente,
                COUNT(CASE WHEN statut_trans = 'Echouee' THEN 1 END) as transactions_echouees,
                COUNT(CASE WHEN statut_trans = 'Annulee' THEN 1 END) as transactions_annulees,
                SUM(CASE WHEN statut_trans = 'Validee' THEN montant ELSE 0 END) as revenus_valides,
                SUM(montant) as revenus_total,
                AVG(CASE WHEN statut_trans = 'Validee' THEN montant END) as montant_moyen,
                COUNT(CASE WHEN methode_paiement = 'Carte_bancaire' THEN 1 END) as paiements_carte,
                COUNT(CASE WHEN methode_paiement = 'Virement' THEN 1 END) as paiements_virement,
                COUNT(CASE WHEN methode_paiement = 'Mobile_money' THEN 1 END) as paiements_mobile
            FROM formation.transactions
        `;
        db.query(query, callback);
    },

    // Obtenir les revenus par formation
    getRevenueByFormation: (callback) => {
        const query = `
            SELECT 
                f.titre_form,
                f.id_form,
                COUNT(t.id_trans) as nombre_transactions,
                SUM(CASE WHEN t.statut_trans = 'Validee' THEN t.montant ELSE 0 END) as revenus_valides,
                SUM(t.montant) as revenus_total,
                AVG(CASE WHEN t.statut_trans = 'Validee' THEN t.montant END) as montant_moyen
            FROM formation.formations f
            LEFT JOIN formation.transactions t ON f.id_form = t.id_form
            GROUP BY f.id_form, f.titre_form
            ORDER BY revenus_valides DESC
        `;
        db.query(query, callback);
    },

    // Obtenir les revenus par période (mensuel)
    getMonthlyRevenue: (year, callback) => {
        const query = `
            SELECT 
                MONTH(date_trans) as mois,
                MONTHNAME(date_trans) as nom_mois,
                COUNT(*) as nombre_transactions,
                SUM(CASE WHEN statut_trans = 'Validee' THEN montant ELSE 0 END) as revenus_valides,
                SUM(montant) as revenus_total
            FROM formation.transactions
            WHERE YEAR(date_trans) = ?
            GROUP BY MONTH(date_trans), MONTHNAME(date_trans)
            ORDER BY MONTH(date_trans)
        `;
        db.query(query, [year || new Date().getFullYear()], callback);
    },

    // Obtenir les transactions récentes
    getRecent: (limit = 10, callback) => {
        const query = `
            SELECT 
                t.id_trans,
                t.reference,
                t.montant,
                t.date_trans,
                t.statut_trans,
                t.methode_paiement,
                u.nom as nom_user,
                u.prenom as prenom_user,
                f.titre_form
            FROM formation.transactions t
            INNER JOIN formation.utilisateurs u ON t.id = u.id
            INNER JOIN formation.formations f ON t.id_form = f.id_form
            ORDER BY t.date_trans DESC
            LIMIT ?
        `;
        db.query(query, [limit], callback);
    },

    // Générer une nouvelle référence unique
    generateUniqueReference: (callback) => {
        const query = `
            SELECT CONCAT('TXN-', YEAR(NOW()), '-', LPAD(COALESCE(MAX(CAST(SUBSTRING(reference, -3) AS UNSIGNED)), 0) + 1, 3, '0')) as nouvelle_reference
            FROM formation.transactions 
            WHERE reference LIKE CONCAT('TXN-', YEAR(NOW()), '-%')
        `;
        db.query(query, callback);
    },

    // Vérifier si une référence existe
    checkReferenceExists: (reference, callback) => {
        const query = 'SELECT COUNT(*) as count FROM formation.transactions WHERE reference = ?';
        db.query(query, [reference], callback);
    }
};

module.exports = Transaction;
