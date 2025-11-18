const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

// Configuration de la base de données
const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'formation',
  multipleStatements: true
};

async function createMessagesTable() {
  let connection;
  
  try {
    console.log('🔌 Connexion à la base de données...');
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Connexion établie');

    // Créer la table des messages directement
    console.log('📄 Création de la table des messages...');
    
    const createTableSQL = `
      CREATE TABLE IF NOT EXISTS messages (
        id INT AUTO_INCREMENT PRIMARY KEY,
        sender_id INT NOT NULL,
        receiver_id INT NOT NULL,
        content TEXT NOT NULL,
        message_type ENUM('text', 'image', 'file') DEFAULT 'text',
        is_read BOOLEAN DEFAULT FALSE,
        read_at TIMESTAMP NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        
        FOREIGN KEY (sender_id) REFERENCES utilisateurs(id) ON DELETE CASCADE,
        FOREIGN KEY (receiver_id) REFERENCES utilisateurs(id) ON DELETE CASCADE,
        
        INDEX idx_sender_receiver (sender_id, receiver_id),
        INDEX idx_receiver_read (receiver_id, is_read),
        INDEX idx_created_at (created_at)
      )
    `;
    
    await connection.execute(createTableSQL);
    console.log('✅ Table des messages créée avec succès');
    
    // Vérifier que la table existe
    const [tables] = await connection.execute('SHOW TABLES LIKE "messages"');
    if (tables.length > 0) {
      console.log('✅ Table "messages" confirmée dans la base de données');
      
      // Insérer quelques messages de test
      console.log('📝 Insertion des messages de test...');
      const insertMessagesSQL = `
        INSERT IGNORE INTO messages (sender_id, receiver_id, content, message_type, is_read) VALUES
        (1, 2, 'Bonjour ! Bienvenue dans la formation React. Avez-vous des questions ?', 'text', FALSE),
        (2, 1, 'Merci ! J\\'aimerais comprendre les bases de React.', 'text', TRUE),
        (1, 2, 'Parfait ! Commençons par les composants. Un composant React est comme une fonction JavaScript qui retourne du JSX.', 'text', FALSE),
        (2, 1, 'D\\'accord, et comment gérer l\\'état dans un composant ?', 'text', FALSE),
        (1, 3, 'Salut ! Comment se passe ton apprentissage ?', 'text', FALSE),
        (3, 1, 'Très bien merci ! J\\'ai une question sur les hooks.', 'text', TRUE),
        (1, 3, 'Excellente question ! Les hooks permettent d\\'utiliser l\\'état et d\\'autres fonctionnalités React dans les composants fonctionnels.', 'text', FALSE)
      `;
      
      await connection.execute(insertMessagesSQL);
      console.log('✅ Messages de test insérés');
    } else {
      console.log('❌ Table "messages" non trouvée');
    }

  } catch (error) {
    console.error('❌ Erreur lors de la création de la table des messages:', error);
    throw error;
  } finally {
    if (connection) {
      await connection.end();
      console.log('🔌 Connexion fermée');
    }
  }
}

// Exécuter le script
if (require.main === module) {
  createMessagesTable()
    .then(() => {
      console.log('🎉 Script terminé avec succès');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Erreur fatale:', error);
      process.exit(1);
    });
}

module.exports = createMessagesTable;
