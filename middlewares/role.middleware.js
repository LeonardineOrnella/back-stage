module.exports = function requireRole(allowedRoles = []) {
  return (req, res, next) => {
    try {
      const role = req.user?.role;
      if (!role) return res.status(401).json({ message: 'Non authentifié' });
      if (!allowedRoles.includes(role)) {
        return res.status(403).json({ message: 'Accès refusé' });
      }
      return next();
    } catch (e) {
      return res.status(500).json({ message: 'Erreur de vérification de rôle' });
    }
  };
}


