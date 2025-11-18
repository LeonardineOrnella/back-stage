const Transaction = require('../models/transaction.model');
const PDFDocument = require('pdfkit');

const transactionController = {
    // Obtenir toutes les transactions
    getAllTransactions: (req, res) => {
        console.log('🔍 Récupération de toutes les transactions...');
        
        Transaction.getAll((error, results) => {
            if (error) {
                console.error('❌ Erreur lors de la récupération des transactions:', error);
                return res.status(500).json({
                    success: false,
                    message: 'Erreur lors de la récupération des transactions',
                    error: error.message
                });
            }

            console.log('✅ Transactions récupérées:', results.length);
            res.status(200).json({
                success: true,
                message: 'Transactions récupérées avec succès',
                data: results,
                count: results.length
            });
        });
    },

    // Obtenir une transaction par ID
    getTransactionById: (req, res) => {
        const { id } = req.params;
        console.log('🔍 Récupération de la transaction ID:', id);
        console.log('👤 Utilisateur connecté:', req.user);

        if (!id) {
            return res.status(400).json({
                success: false,
                message: 'ID de transaction requis'
            });
        }

        Transaction.getById(id, (error, results) => {
            if (error) {
                console.error('❌ Erreur lors de la récupération de la transaction:', error);
                return res.status(500).json({
                    success: false,
                    message: 'Erreur lors de la récupération de la transaction',
                    error: error.message
                });
            }

            if (results.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'Transaction non trouvée'
                });
            }

            // Vérifier que l'apprenant ne peut voir que ses propres transactions
            if (req.user.role === 'apprenant' && results[0].id !== req.user.id) {
                return res.status(403).json({
                    success: false,
                    message: 'Vous ne pouvez voir que vos propres transactions'
                });
            }

            console.log('✅ Transaction trouvée:', results[0].reference);
            res.status(200).json({
                success: true,
                message: 'Transaction récupérée avec succès',
                data: results[0]
            });
        });
    },

    // Obtenir une transaction par référence
    getTransactionByReference: (req, res) => {
        const { reference } = req.params;
        console.log('🔍 Récupération de la transaction référence:', reference);
        console.log('👤 Utilisateur connecté:', req.user);

        if (!reference) {
            return res.status(400).json({
                success: false,
                message: 'Référence de transaction requise'
            });
        }

        Transaction.getByReference(reference, (error, results) => {
            if (error) {
                console.error('❌ Erreur lors de la récupération de la transaction:', error);
                return res.status(500).json({
                    success: false,
                    message: 'Erreur lors de la récupération de la transaction',
                    error: error.message
                });
            }

            if (results.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'Transaction non trouvée'
                });
            }

            // Vérifier que l'apprenant ne peut voir que ses propres transactions
            if (req.user.role === 'apprenant' && results[0].id !== req.user.id) {
                return res.status(403).json({
                    success: false,
                    message: 'Vous ne pouvez voir que vos propres transactions'
                });
            }

            console.log('✅ Transaction trouvée:', results[0].reference);
            res.status(200).json({
                success: true,
                message: 'Transaction récupérée avec succès',
                data: results[0]
            });
        });
    },

    // Obtenir les transactions d'un utilisateur
    getTransactionsByUserId: (req, res) => {
        const { userId } = req.params;
        console.log('🔍 Récupération des transactions de l\'utilisateur:', userId);
        console.log('👤 Utilisateur connecté:', req.user);

        if (!userId) {
            return res.status(400).json({
                success: false,
                message: 'ID utilisateur requis'
            });
        }

        // Vérifier que l'apprenant ne peut voir que ses propres transactions
        if (req.user.role === 'apprenant' && parseInt(userId) !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Vous ne pouvez voir que vos propres transactions'
            });
        }

        Transaction.getByUserId(userId, (error, results) => {
            if (error) {
                console.error('❌ Erreur lors de la récupération des transactions:', error);
                return res.status(500).json({
                    success: false,
                    message: 'Erreur lors de la récupération des transactions',
                    error: error.message
                });
            }

            console.log('✅ Transactions utilisateur récupérées:', results.length);
            res.status(200).json({
                success: true,
                message: 'Transactions utilisateur récupérées avec succès',
                data: results,
                count: results.length
            });
        });
    },

    // Obtenir les transactions d'une formation
    getTransactionsByFormationId: (req, res) => {
        const { formationId } = req.params;
        console.log('🔍 Récupération des transactions de la formation:', formationId);

        if (!formationId) {
            return res.status(400).json({
                success: false,
                message: 'ID formation requis'
            });
        }

        Transaction.getByFormationId(formationId, (error, results) => {
            if (error) {
                console.error('❌ Erreur lors de la récupération des transactions:', error);
                return res.status(500).json({
                    success: false,
                    message: 'Erreur lors de la récupération des transactions',
                    error: error.message
                });
            }

            console.log('✅ Transactions formation récupérées:', results.length);
            res.status(200).json({
                success: true,
                message: 'Transactions formation récupérées avec succès',
                data: results,
                count: results.length
            });
        });
    },

    // Obtenir les transactions par statut
    getTransactionsByStatus: (req, res) => {
        const { status } = req.params;
        console.log('🔍 Récupération des transactions avec statut:', status);

        const validStatuses = ['En_attente', 'Validee', 'Echouee', 'Annulee'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Statut invalide. Statuts valides: ' + validStatuses.join(', ')
            });
        }

        Transaction.getByStatus(status, (error, results) => {
            if (error) {
                console.error('❌ Erreur lors de la récupération des transactions:', error);
                return res.status(500).json({
                    success: false,
                    message: 'Erreur lors de la récupération des transactions',
                    error: error.message
                });
            }

            console.log('✅ Transactions par statut récupérées:', results.length);
            res.status(200).json({
                success: true,
                message: `Transactions avec statut "${status}" récupérées avec succès`,
                data: results,
                count: results.length
            });
        });
    },

    // Créer une nouvelle transaction
    createTransaction: (req, res) => {
        console.log('🆕 Création d\'une nouvelle transaction...');
        console.log('📝 Données reçues:', req.body);
        console.log('👤 Utilisateur connecté:', req.user);

        const { montant, methode_paiement, id, id_form, reference } = req.body;

        // Vérifier que l'apprenant ne peut créer une transaction que pour lui-même
        if (req.user.role === 'apprenant' && parseInt(id) !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Vous ne pouvez créer une transaction que pour vous-même'
            });
        }

        // Validation des champs obligatoires
        if (!montant || !methode_paiement || !id || !id_form) {
            return res.status(400).json({
                success: false,
                message: 'Champs obligatoires manquants: montant, methode_paiement, id (utilisateur), id_form'
            });
        }

        // Validation du montant
        if (isNaN(montant) || parseFloat(montant) <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Le montant doit être un nombre positif'
            });
        }

        // Validation de la méthode de paiement
        const validMethods = ['Carte_bancaire', 'Virement', 'Mobile_money'];
        if (!validMethods.includes(methode_paiement)) {
            return res.status(400).json({
                success: false,
                message: 'Méthode de paiement invalide. Méthodes valides: ' + validMethods.join(', ')
            });
        }

        const transactionData = {
            montant: parseFloat(montant),
            methode_paiement,
            id: parseInt(id),
            id_form: parseInt(id_form),
            statut_trans: 'En_attente' // Statut par défaut
        };

        // Ajouter la référence si fournie
        if (reference) {
            transactionData.reference = reference;
        }

        Transaction.create(transactionData, (error, results) => {
            if (error) {
                console.error('❌ Erreur lors de la création de la transaction:', error);
                
                // Gestion spécifique de l'erreur de référence dupliquée
                if (error.code === 'ER_DUP_ENTRY') {
                    return res.status(400).json({
                        success: false,
                        message: 'Cette référence de transaction existe déjà'
                    });
                }

                return res.status(500).json({
                    success: false,
                    message: 'Erreur lors de la création de la transaction',
                    error: error.message
                });
            }

            console.log('✅ Transaction créée avec succès, ID:', results.insertId);
            
            // Récupérer la transaction créée avec tous les détails
            Transaction.getById(results.insertId, (getError, getResults) => {
                if (getError) {
                    console.error('❌ Erreur lors de la récupération de la transaction créée:', getError);
                    return res.status(201).json({
                        success: true,
                        message: 'Transaction créée avec succès',
                        data: { id_trans: results.insertId, ...transactionData }
                    });
                }

                res.status(201).json({
                    success: true,
                    message: 'Transaction créée avec succès',
                    data: getResults[0]
                });
            });
        });
    },

    // Mettre à jour une transaction
    updateTransaction: (req, res) => {
        const { id } = req.params;
        console.log('🔄 Mise à jour de la transaction ID:', id);
        console.log('📝 Données de mise à jour:', req.body);

        if (!id) {
            return res.status(400).json({
                success: false,
                message: 'ID de transaction requis'
            });
        }

        const allowedFields = ['montant', 'statut_trans', 'methode_paiement'];
        const updateData = {};

        // Filtrer les champs autorisés
        Object.keys(req.body).forEach(key => {
            if (allowedFields.includes(key)) {
                updateData[key] = req.body[key];
            }
        });

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Aucun champ valide à mettre à jour'
            });
        }

        // Validation du statut si fourni
        if (updateData.statut_trans) {
            const validStatuses = ['En_attente', 'Validee', 'Echouee', 'Annulee'];
            if (!validStatuses.includes(updateData.statut_trans)) {
                return res.status(400).json({
                    success: false,
                    message: 'Statut invalide. Statuts valides: ' + validStatuses.join(', ')
                });
            }
        }

        // Validation de la méthode de paiement si fournie
        if (updateData.methode_paiement) {
            const validMethods = ['Carte_bancaire', 'Virement', 'Mobile_money'];
            if (!validMethods.includes(updateData.methode_paiement)) {
                return res.status(400).json({
                    success: false,
                    message: 'Méthode de paiement invalide. Méthodes valides: ' + validMethods.join(', ')
                });
            }
        }

        // Validation du montant si fourni
        if (updateData.montant && (isNaN(updateData.montant) || parseFloat(updateData.montant) <= 0)) {
            return res.status(400).json({
                success: false,
                message: 'Le montant doit être un nombre positif'
            });
        }

        Transaction.update(id, updateData, (error, results) => {
            if (error) {
                console.error('❌ Erreur lors de la mise à jour de la transaction:', error);
                return res.status(500).json({
                    success: false,
                    message: 'Erreur lors de la mise à jour de la transaction',
                    error: error.message
                });
            }

            if (results.affectedRows === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'Transaction non trouvée'
                });
            }

            console.log('✅ Transaction mise à jour avec succès');
            
            // Récupérer la transaction mise à jour
            Transaction.getById(id, (getError, getResults) => {
                if (getError) {
                    return res.status(200).json({
                        success: true,
                        message: 'Transaction mise à jour avec succès'
                    });
                }

                res.status(200).json({
                    success: true,
                    message: 'Transaction mise à jour avec succès',
                    data: getResults[0]
                });
            });
        });
    },

    // Supprimer une transaction
    deleteTransaction: (req, res) => {
        const { id } = req.params;
        console.log('🗑️ Suppression de la transaction ID:', id);

        if (!id) {
            return res.status(400).json({
                success: false,
                message: 'ID de transaction requis'
            });
        }

        Transaction.delete(id, (error, results) => {
            if (error) {
                console.error('❌ Erreur lors de la suppression de la transaction:', error);
                return res.status(500).json({
                    success: false,
                    message: 'Erreur lors de la suppression de la transaction',
                    error: error.message
                });
            }

            if (results.affectedRows === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'Transaction non trouvée'
                });
            }

            console.log('✅ Transaction supprimée avec succès');
            res.status(200).json({
                success: true,
                message: 'Transaction supprimée avec succès'
            });
        });
    },

    // Vérifier le paiement d'un utilisateur pour une formation
    checkUserPayment: (req, res) => {
        const { userId, formationId } = req.params;
        console.log('🔍 Vérification du paiement utilisateur:', userId, 'formation:', formationId);

        if (!userId || !formationId) {
            return res.status(400).json({
                success: false,
                message: 'ID utilisateur et ID formation requis'
            });
        }

        Transaction.checkUserPayment(userId, formationId, (error, results) => {
            if (error) {
                console.error('❌ Erreur lors de la vérification du paiement:', error);
                return res.status(500).json({
                    success: false,
                    message: 'Erreur lors de la vérification du paiement',
                    error: error.message
                });
            }

            const hasPaid = results.length > 0;
            console.log('✅ Résultat vérification paiement:', hasPaid);

            res.status(200).json({
                success: true,
                message: hasPaid ? 'Paiement trouvé' : 'Aucun paiement trouvé',
                hasPaid,
                data: hasPaid ? results[0] : null
            });
        });
    },

    // Obtenir les statistiques des transactions
    getTransactionStats: (req, res) => {
        console.log('📊 Récupération des statistiques des transactions...');

        Transaction.getStats((error, results) => {
            if (error) {
                console.error('❌ Erreur lors de la récupération des statistiques:', error);
                return res.status(500).json({
                    success: false,
                    message: 'Erreur lors de la récupération des statistiques',
                    error: error.message
                });
            }

            console.log('✅ Statistiques récupérées');
            res.status(200).json({
                success: true,
                message: 'Statistiques récupérées avec succès',
                data: results[0]
            });
        });
    },

    // Obtenir les revenus par formation
    getRevenueByFormation: (req, res) => {
        console.log('📊 Récupération des revenus par formation...');

        Transaction.getRevenueByFormation((error, results) => {
            if (error) {
                console.error('❌ Erreur lors de la récupération des revenus:', error);
                return res.status(500).json({
                    success: false,
                    message: 'Erreur lors de la récupération des revenus',
                    error: error.message
                });
            }

            console.log('✅ Revenus par formation récupérés:', results.length);
            res.status(200).json({
                success: true,
                message: 'Revenus par formation récupérés avec succès',
                data: results
            });
        });
    },

    // Obtenir les revenus mensuels
    getMonthlyRevenue: (req, res) => {
        const { year } = req.query;
        console.log('📊 Récupération des revenus mensuels pour l\'année:', year || 'courante');

        Transaction.getMonthlyRevenue(year, (error, results) => {
            if (error) {
                console.error('❌ Erreur lors de la récupération des revenus mensuels:', error);
                return res.status(500).json({
                    success: false,
                    message: 'Erreur lors de la récupération des revenus mensuels',
                    error: error.message
                });
            }

            console.log('✅ Revenus mensuels récupérés:', results.length);
            res.status(200).json({
                success: true,
                message: 'Revenus mensuels récupérés avec succès',
                data: results,
                year: year || new Date().getFullYear()
            });
        });
    },

    // Obtenir les transactions récentes
    getRecentTransactions: (req, res) => {
        const { limit } = req.query;
        const limitNumber = parseInt(limit) || 10;
        console.log('🔍 Récupération des transactions récentes, limite:', limitNumber);

        Transaction.getRecent(limitNumber, (error, results) => {
            if (error) {
                console.error('❌ Erreur lors de la récupération des transactions récentes:', error);
                return res.status(500).json({
                    success: false,
                    message: 'Erreur lors de la récupération des transactions récentes',
                    error: error.message
                });
            }

            console.log('✅ Transactions récentes récupérées:', results.length);
            res.status(200).json({
                success: true,
                message: 'Transactions récentes récupérées avec succès',
                data: results,
                count: results.length
            });
        });
    },

    // Générer une nouvelle référence unique
    downloadInvoice: (req, res) => {
        const { id } = req.params;

        if (!id) {
            return res.status(400).json({ success: false, message: 'ID transaction requis' });
        }

        Transaction.getById(id, (error, results) => {
            if (error) {
                console.error('❌ Erreur lors de la génération de la facture:', error);
                return res.status(500).json({ success: false, message: 'Erreur lors de la récupération de la transaction' });
            }

            if (!results || results.length === 0) {
                return res.status(404).json({ success: false, message: 'Transaction introuvable' });
            }

            const transaction = results[0];

            if (req.user.role === 'apprenant' && transaction.id !== req.user.id) {
                return res.status(403).json({ success: false, message: 'Accès refusé' });
            }

            const reference = transaction.reference || `TX-${transaction.id_trans}`;

            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', `attachment; filename="facture-${reference}.pdf"`);

            const doc = new PDFDocument({ margin: 50 });
            doc.pipe(res);

            doc.fillColor('#0F766E').fontSize(22).text('UN-IT Academy', { align: 'right' });
            doc.fillColor('#444').fontSize(10).text('http://localhost:3000', { align: 'right' });
            doc.moveDown();

            doc.fillColor('#000').fontSize(18).text('Facture', { align: 'left' });
            doc.moveDown();

            doc.fontSize(12);
            doc.text(`Numéro de facture : ${reference}`);
            doc.text(`Date : ${new Date(transaction.date_trans || new Date()).toLocaleDateString('fr-FR')}`);
            doc.moveDown();

            doc.text('Client :');
            doc.text(`${transaction.prenom_user || ''} ${transaction.nom_user || ''}`.trim());
            if (transaction.email_user) doc.text(transaction.email_user);
            doc.moveDown();

            doc.text('Formation :');
            doc.text(transaction.titre_form || 'Formation');
            doc.text(`Montant : ${Number(transaction.montant || 0).toFixed(2)} €`);
            doc.text(`Méthode de paiement : ${transaction.methode_paiement || 'Carte_bancaire'}`);
            doc.text(`Statut : ${transaction.statut_trans || 'Validee'}`);
            doc.moveDown(2);

            doc.fontSize(10).fillColor('#666').text('Merci pour votre confiance.', { align: 'center' });
            doc.end();
        });
    },

    generateReference: (req, res) => {
        console.log('🔢 Génération d\'une nouvelle référence...');

        Transaction.generateUniqueReference((error, results) => {
            if (error) {
                console.error('❌ Erreur lors de la génération de la référence:', error);
                return res.status(500).json({
                    success: false,
                    message: 'Erreur lors de la génération de la référence',
                    error: error.message
                });
            }

            const reference = results[0].nouvelle_reference;
            console.log('✅ Nouvelle référence générée:', reference);
            
            res.status(200).json({
                success: true,
                message: 'Référence générée avec succès',
                data: { reference }
            });
        });
    }
};

module.exports = transactionController;
