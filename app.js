const express = require('express')
const cors = require('cors'); // ✅ importer cors
const path = require('path');
const fs = require('fs');
const app = express();
const userRoutes = require('./routes/user.routes');
const AuthRoutes = require('./routes/auth.routes');
const CategRoutes = require('./routes/categorie.routes');
const ChapRoutes = require ('./routes/chap.routes');
const ResultRoutes = require ('./routes/reponse.routes');
const QuestionRoutes = require ('./routes/question.routes');
const ResultatRoutes = require ('./routes/resultats.routes');
const FormationRoutes = require('./routes/formation.routes');
const TransactionRoutes = require('./routes/transaction.routes');
const paymentRoutes = require('./routes/payment.routes');

// ✅ autoriser les requêtes du frontend (ex: http://localhost:3000)
app.use(cors({
  origin: 'http://localhost:3000', // Remplace par l’URL de ton frontend en production
  credentials: true
}));

app.post('/api/payments/webhook', express.raw({ type: 'application/json' }), paymentRoutes.stripeWebhookHandler);

app.use(express.json());
// ✅ S'assurer que le dossier d'upload existe
const uploadsDir = path.join(__dirname, 'uploads');
const ressourcesDir = path.join(uploadsDir, 'ressources');
const profilsDir = path.join(uploadsDir, 'profils');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}
if (!fs.existsSync(ressourcesDir)) {
  fs.mkdirSync(ressourcesDir);
}
if (!fs.existsSync(profilsDir)) {
  fs.mkdirSync(profilsDir);
}

// Rendre le dossier uploads accessible publiquement (forcer l'affichage inline des PDFs/Images/Vidéos)
app.use('/uploads', express.static(path.join(__dirname, 'uploads'), {
  setHeaders: (res, filePath) => {
    const ext = path.extname(filePath).toLowerCase();
    // Types pris en charge pour l'affichage inline
    const inlineTypes = new Set(['.pdf', '.png', '.jpg', '.jpeg', '.webp', '.gif', '.mp4', '.webm']);
    if (inlineTypes.has(ext)) {
      // Définir un content-type basique si non détecté par express.static
      if (ext === '.pdf') res.setHeader('Content-Type', 'application/pdf');
      if (ext === '.png') res.setHeader('Content-Type', 'image/png');
      if (ext === '.jpg' || ext === '.jpeg') res.setHeader('Content-Type', 'image/jpeg');
      if (ext === '.webp') res.setHeader('Content-Type', 'image/webp');
      if (ext === '.gif') res.setHeader('Content-Type', 'image/gif');
      if (ext === '.mp4') res.setHeader('Content-Type', 'video/mp4');
      if (ext === '.webm') res.setHeader('Content-Type', 'video/webm');
      // Forcer l'affichage inline pour éviter le téléchargement automatique
      res.setHeader('Content-Disposition', 'inline');
      // Autoriser l'aperçu dans les iframes
      res.setHeader('X-Content-Type-Options', 'nosniff');
    }
  }
}));

app.use('/api/users', userRoutes);
app.use('/api' , AuthRoutes);
app.use('/api/categories', CategRoutes);
app.use('/api/chapitres', ChapRoutes);
app.use('/api/reponse', ResultRoutes);
app.use('/api/question', QuestionRoutes);
app.use('/api/resultat', ResultatRoutes);
app.use('/api/formations', FormationRoutes);
app.use('/api/transactions', TransactionRoutes);
app.use('/api/payments', paymentRoutes.paymentRouter);
app.use('/api/utilisateurs', require('./routes/user.routes'));

const QcmRoutes = require('./routes/qcm.routes');
app.use('/api/qcm', QcmRoutes);

// ✅ routes ressources (upload fichiers)
const RessourceRoutes = require('./routes/ressource.routes');
app.use('/api/ressources', RessourceRoutes);

// Lives (conférences)
const LiveRoutes = require('./routes/live.routes');
app.use('/api/lives', LiveRoutes);

// Parametres (configuration globale)
const ParametreRoutes = require('./routes/parametre.routes');
app.use('/api/parametres', ParametreRoutes);
app.use('/api/settings', ParametreRoutes);

// Messages (système de messagerie)
const MessageRoutes = require('./routes/message.routes');
app.use('/api/messages', MessageRoutes);

// Progression (apprenant)
const ProgressionRoutes = require('./routes/progression.routes');
app.use('/api/progressions', ProgressionRoutes);


// Service de notifications pour vérifier les lives
const notificationService = require('./services/notification.service');

// Job périodique pour vérifier les lives qui arrivent (toutes les 5 minutes)
setInterval(() => {
  // Vérifier les lives qui commencent maintenant
  notificationService.checkStartingLives((err, result) => {
    if (err) {
      console.error('Erreur lors de la vérification des lives qui commencent:', err);
    } else if (result && result.checked > 0) {
      console.log(`📢 ${result.notified} apprenant(s) notifié(s) de ${result.checked} live(s) qui commencent`);
    }
  });

  // Vérifier les lives qui arrivent bientôt (rappel 15-30 min avant)
  notificationService.checkUpcomingLives((err, result) => {
    if (err) {
      console.error('Erreur lors de la vérification des lives à venir:', err);
    } else if (result && result.checked > 0) {
      console.log(`⏰ ${result.notified} apprenant(s) notifié(s) de ${result.checked} live(s) à venir`);
    }
  });
}, 5 * 60 * 1000); // Toutes les 5 minutes

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);
  console.log('📢 Service de notifications automatiques activé');
  // Initialiser la table des paramètres et valeurs par défaut
  try {
    const Parametre = require('./models/parametre.model');
    Parametre.ensureTableExists((err) => {
      if (err) return console.error('Init parametres (ensure) erreur:', err.message);
      Parametre.seedDefaults((sErr) => {
        if (sErr) console.error('Init parametres (seed) erreur:', sErr.message);
      });
    });
  } catch (e) {
    console.error('Init parametres non exécuté:', e?.message);
  }
});
