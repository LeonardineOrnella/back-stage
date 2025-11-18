const Reponse =  require ('../models/reponse.model');

exports.getAllReponse = (req, res) => {
  // Support optional filter by question: /reponses?id_quest=123
  const { id_quest } = req.query;
  const getter = id_quest ? Reponse.getByQuestionId : Reponse.getAll;
  const args = id_quest ? [id_quest] : [];
  getter(...args, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
      });
 
};

exports.getByIdReponse = (req, res) => {
    const id_rep = req.params.id;
    Reponse.getById(id_rep, (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(result[0]);
    });
  };

exports.createReponse = (req, res) => {
    const data = req.body;
    Reponse.create(data, (err, result) =>{
        if(err) return res.status(500).json({ error: err.message });
        res.json({message:'ajoute avec succé'});
    });
};

exports.updateReponse = (req, res) => {
    const id_rep = req.params.id;
    const data = req.body;
    Reponse.update(id_rep, data, (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: 'Reponse modifié' });
    });
  };
  
  exports.deleteReponse = (req, res) => {
    const id_rep = req.params.id;
    Reponse.delete(id_rep, (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: 'Reponse supprimé' });
    });
  };
  