const Categorie =  require ('../models/categ.model');

exports.getAllCategorie = (req, res) => {
    Categorie.getAll((err, results) => {
        if (err) {
          console.error('Erreur lors de la récupération des catégories:', err);
          return res.status(500).json({ error: err.message || 'Erreur serveur' });
        }
        res.json(results);
      });
 
};

exports.getByIdCategorie = (req, res) => {
    const id_categ = req.params.id;
    Categorie.getById(id_categ, (err, result) => {
      if (err) {
        console.error('Erreur lors de la récupération de la catégorie:', err);
        return res.status(500).json({ error: err.message || 'Erreur serveur' });
      }
      if (!result || result.length === 0) {
        return res.status(404).json({ error: 'Catégorie introuvable' });
      }
      res.json(result[0]);
    });
  };

exports.createCategorie = (req, res) => {
    const data = req.body;
    console.log(data);
    
    Categorie.create(data, (err, result) =>{
        if(err) {
          console.error('Erreur lors de la création de la catégorie:', err);
          return res.status(500).json({ error: err.message || 'Erreur serveur' });
        }
        res.json({message:'ajoute avec succé'});
    });
};

exports.updateCategorie = (req, res) => {
    const id_categ = req.params.id;
    const data = req.body;
    Categorie.update(id_categ, data, (err) => {
      if (err) {
        console.error('Erreur lors de la mise à jour de la catégorie:', err);
        return res.status(500).json({ error: err.message || 'Erreur serveur' });
      }
      res.json({ message: 'Categorie modifié' });
    });
  };
  
  exports.deleteCategorie = (req, res) => {
    const id_categ = req.params.id;
    console.log(id_categ);
    
    Categorie.delete(id_categ, (err) => {
      if (err) {
        console.error('Erreur lors de la suppression de la catégorie:', err);
        return res.status(500).json({ error: err.message || 'Erreur serveur' });
      }
      res.json({ message: 'Categorie supprimé' });
    });
  };
  