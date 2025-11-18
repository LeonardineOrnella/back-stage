const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Auth = require('../models/auth.model');
const User = require('../models/user.model');
require('dotenv').config();

// ------------------ INSCRIPTION ------------------
exports.inscription = (req, res) => {
  const { nom, prenom, email, mdp, role } = req.body;

  if (!nom || !prenom || !email || !mdp || !role) {
    return res.status(400).json({ message: "Tous les champs sont requis" });
  }

  // Hash du mot de passe
  const hash = bcrypt.hashSync(mdp, 10);
  const user = { nom, prenom, email, mdp: hash, role };

  // Vérifier si l'email existe déjà
  Auth.getByEmail(email, (erreur, result) => {
    if (erreur) {
      console.error("Erreur SQL:", erreur);
      return res.status(500).json({ message: "Erreur serveur" });
    }

    if (result.length > 0) {
      return res.status(409).json({ message: "Cet email est déjà utilisé, veuillez vous connecter" });
    }

    // Insérer le nouvel utilisateur
    Auth.Inscription(user, (erreur, result) => {
      if (erreur) {
        console.error("Erreur SQL:", erreur);
        return res.status(500).json({ message: "Erreur lors de l'inscription" });
      }
      res.json({ message: "Inscription enregistrée" });
    });
  });
};

// ------------------ CONNEXION ------------------
exports.connexion = (req, res) => {
  let { email, mdp } = req.body;

  // Normaliser l'email (trim et lowercase)
  if (email) {
    email = email.trim().toLowerCase();
  }

  console.log('🔐 Tentative de connexion - Email:', email);
  
  if (!email || !mdp) {
    return res.status(400).json({ message: "Email et mot de passe requis" });
  }

  User.getByEmail(email, async (erreur, result) => {
    if (erreur) {
      console.error("❌ Erreur SQL:", erreur);
      return res.status(500).json({ message: "Erreur serveur" });
    }

    if (result.length === 0) {
      console.log("❌ Email non trouvé:", email);
      return res.status(401).json({ message: "Email ou mot de passe incorrect" });
    }

    const utilisateur = result[0];
    console.log('✅ Utilisateur trouvé - ID:', utilisateur.id, 'Role:', utilisateur.role);
   
    if (!utilisateur.mdp || utilisateur.mdp.trim() === '') {
      console.error("⚠️ PROBLÈME: Aucun mot de passe trouvé pour cet utilisateur - ID:", utilisateur.id, "Email:", utilisateur.email);
      return res.status(500).json({ 
        message: "Mot de passe non défini pour ce compte. Contactez un administrateur.",
        code: "NO_PASSWORD"
      });
    }

    try {
      const motDePasseValide = await bcrypt.compare(mdp, utilisateur.mdp);

      if (!motDePasseValide) {
        console.log("❌ Mot de passe incorrect pour:", email);
        return res.status(401).json({ message: "Email ou mot de passe incorrect" });
      }

      // Création du token JWT
      const token = jwt.sign(
        {
          id: utilisateur.id,
          email: utilisateur.email,
          role: utilisateur.role
        },
        process.env.JWT_SECRET,
        { expiresIn: '2h' }
      );

      console.log("✅ Connexion réussie pour:", email);
      res.json({
        message: "Connexion réussie",
        token,
        user: {
          id: utilisateur.id,
          nom: utilisateur.nom,
          prenom: utilisateur.prenom,
          email: utilisateur.email,
          role: utilisateur.role
        }
      });

    } catch (err) {
      console.error("❌ Erreur bcrypt.compare:", err);
      return res.status(500).json({ message: "Erreur lors de la vérification du mot de passe" });
    }
  });
};
