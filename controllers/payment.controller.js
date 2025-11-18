require('dotenv').config();

const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
const stripeWebhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
const stripeCurrency = process.env.STRIPE_CURRENCY || 'eur';

if (!stripeSecretKey) {
  console.warn('⚠️ STRIPE_SECRET_KEY manquant. Les paiements ne fonctionneront pas.');
}

const stripe = stripeSecretKey ? require('stripe')(stripeSecretKey) : null;

const Formation = require('../models/formation.model');
const Transaction = require('../models/transaction.model');

const getFormationById = (id) => new Promise((resolve, reject) => {
  Formation.getById(id, (err, formation) => {
    if (err) return reject(err);
    resolve(formation || null);
  });
});

const hasUserPaid = (userId, formationId) => new Promise((resolve, reject) => {
  Transaction.checkUserPayment(userId, formationId, (err, rows) => {
    if (err) return reject(err);
    resolve(Array.isArray(rows) && rows.length > 0);
  });
});

const createTransactionRecord = (data) => new Promise((resolve, reject) => {
  Transaction.create(data, (err, result) => {
    if (err) return reject(err);
    resolve(result);
  });
});

exports.getStripeConfig = (req, res) => {
  res.json({
    publishableKey: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || null,
    currency: stripeCurrency
  });
};

exports.createPaymentIntent = async (req, res) => {
  if (!stripe) {
    return res.status(500).json({ success: false, message: 'Stripe n\'est pas configuré.' });
  }

  try {
    const userId = req.user?.id;
    const { formationId } = req.body || {};

    if (!formationId || !userId) {
      return res.status(400).json({ success: false, message: 'Paramètres invalides.' });
    }

    const formation = await getFormationById(Number(formationId));
    if (!formation) {
      return res.status(404).json({ success: false, message: 'Formation introuvable.' });
    }

    const alreadyPaid = await hasUserPaid(userId, Number(formationId));
    if (alreadyPaid) {
      return res.status(409).json({ success: false, message: 'Cette formation est déjà débloquée.' });
    }

    const price = Number(formation.frais_form || 0);
    if (!price || Number.isNaN(price) || price <= 0) {
      return res.status(400).json({ success: false, message: 'Le prix de la formation est invalide.' });
    }

    const amount = Math.round(price * 100); // Stripe attend des cents

    const paymentIntent = await stripe.paymentIntents.create({
      amount,
      currency: stripeCurrency,
      metadata: {
        userId: String(userId),
        formationId: String(formationId)
      },
      automatic_payment_methods: { enabled: true }
    });

    res.json({ success: true, clientSecret: paymentIntent.client_secret });
  } catch (error) {
    console.error('Erreur création PaymentIntent:', error);
    res.status(500).json({ success: false, message: 'Impossible de créer le paiement.' });
  }
};

exports.handleStripeWebhook = async (req, res) => {
  if (!stripe) {
    return res.status(500).send('Stripe non configuré');
  }

  let event = req.body;

  if (stripeWebhookSecret) {
    const signature = req.headers['stripe-signature'];
    try {
      event = stripe.webhooks.constructEvent(req.body, signature, stripeWebhookSecret);
    } catch (err) {
      console.error('Erreur webhook Stripe signature:', err.message);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }
  }

  try {
    if (event.type === 'payment_intent.succeeded') {
      const paymentIntent = event.data.object;
      const userId = Number(paymentIntent.metadata?.userId);
      const formationId = Number(paymentIntent.metadata?.formationId);

      if (userId && formationId) {
        const alreadyPaid = await hasUserPaid(userId, formationId).catch(() => false);
        if (!alreadyPaid) {
          const amount = paymentIntent.amount_received / 100;
          await createTransactionRecord({
            reference: paymentIntent.id,
            montant: amount,
            methode_paiement: 'Carte_bancaire',
            id: userId,
            id_form: formationId,
            statut_trans: 'Validee'
          });
          console.log(`✅ Formation ${formationId} débloquée pour utilisateur ${userId}`);
        }
      }
    }

    res.status(200).json({ received: true });
  } catch (error) {
    console.error('Erreur traitement webhook:', error);
    res.status(500).send('Erreur serveur webhook');
  }
};

