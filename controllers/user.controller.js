const User = require('../models/user.model');
const bcrypt = require('bcrypt');

// Liste tous les utilisateurs
exports.getAllUsers = (req, res) => {
  User.getAll((err, results) => {
    if (err) return res.status(500).send(err);
    res.json(results);
  });
};

// Récupérer un utilisateur par ID
exports.getUserById = (req, res) => {
  const id = req.params.id;
  User.getById(id, (err, result) => {
    if (err) return res.status(500).send(err);
    if (!result[0]) return res.status(404).json({ message: "Utilisateur non trouvé" });
    res.json(result[0]);
  });
};

// Créer un utilisateur
exports.createUser = (req, res) => {
  const data = req.body;
  
  // Normaliser l'email (trim et lowercase)
  if (data && data.email) {
    data.email = data.email.trim().toLowerCase();
  }
  
  // Vérifier que le mot de passe est fourni pour un nouveau utilisateur
  if (!data.mdp || String(data.mdp).trim() === '') {
    return res.status(400).json({ message: 'Le mot de passe est requis pour créer un utilisateur' });
  }
  
  // Hash password if provided
  if (data && data.mdp) {
    try {
      const saltRounds = 10;
      data.mdp = bcrypt.hashSync(String(data.mdp), saltRounds);
    } catch (e) {
      return res.status(500).send({ message: 'Erreur lors du hachage du mot de passe' });
    }
  }
  
  User.create(data, (err, result) => {
    if (err) {
      console.error('❌ Erreur création utilisateur:', err);
      return res.status(500).json({ message: err.message || 'Erreur lors de la création de l\'utilisateur' });
    }
    
    // Ne pas renvoyer le mot de passe hashé
    const { mdp, ...userData } = data;
    res.status(201).json({ 
      id: result.insertId, 
      ...userData,
      message: 'Utilisateur créé avec succès'
    });
  });
};

// Mettre à jour un utilisateur par ID
exports.updateUser = (req, res) => {
  const id = req.params.id;
  const data = req.body;
  // If password is being updated, hash it
  if (data && data.mdp) {
    try {
      const saltRounds = 10;
      data.mdp = bcrypt.hashSync(String(data.mdp), saltRounds);
    } catch (e) {
      return res.status(500).send({ message: 'Erreur lors du hachage du mot de passe' });
    }
  }
  User.update(id, data, (err) => {
    if (err) return res.status(500).send(err);
    res.json({ message: 'Utilisateur modifié' });
  });
};

// Supprimer un utilisateur
exports.deleteUser = (req, res) => {
  const id = req.params.id;
  User.delete(id, (err) => {
    if (err) return res.status(500).send(err);
    res.json({ message: 'Utilisateur supprimé' });
  });
};

exports.getMyProfile = (req, res) => {
  const userId = req.user.id;
  User.getById(userId, (err, result) => {
    if (err) return res.status(500).send(err);
    if (!result[0]) return res.status(404).json({ message: "Utilisateur non trouvé" });
    res.json(result[0]);
  });
}

// Récupérer tous les formateurs (accessible aux apprenants)
exports.getFormateurs = (req, res) => {
  User.getFormateurs((err, results) => {
    if (err) return res.status(500).send(err);
    res.json(results);
  });
};

exports.updateMyProfile = (req, res) => {
  const userId = req.user.id;
  const data = req.body;

  // if a photo was uploaded by multer
  if (req.file && req.file.path) {
    // Store public URL path prefixed with /uploads
    const normalized = '/' + req.file.path.replace(/\\/g, '/');
    data.photo = normalized.startsWith('/uploads') ? normalized : `/uploads/${req.file.filename ? `profils/${req.file.filename}` : req.file.path}`;
  }

  // Do not allow updating password here
  delete data.mdp;

  User.update(userId, data, (err) => {
    if (err) return res.status(500).send(err);
    res.json({ message: "Profil mis à jour avec succès" });
  });
};

exports.changeMyPassword = async (req, res) => {
  const userId = req.user.id;
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ message: 'Champs requis' });
  }

  User.getById(userId, async (err, result) => {
    if (err) return res.status(500).send(err);
    if (!result[0]) return res.status(404).json({ message: "Utilisateur non trouvé" });

    const user = result[0];
    if (!user.mdp) return res.status(500).json({ message: 'Mot de passe non défini' });

    const ok = await bcrypt.compare(currentPassword, user.mdp);
    if (!ok) return res.status(401).json({ message: 'Mot de passe actuel incorrect' });

    const hash = bcrypt.hashSync(newPassword, 10);
    User.update(userId, { mdp: hash }, (uErr) => {
      if (uErr) return res.status(500).send(uErr);
      res.json({ message: 'Mot de passe mis à jour' });
    });
  });
};
