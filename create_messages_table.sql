-- Script pour créer la table des messages
-- Exécuter ce script dans votre base de données MySQL

USE formation;

-- Créer la table des messages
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
    
    -- Clés étrangères
    FOREIGN KEY (sender_id) REFERENCES utilisateurs(id) ON DELETE CASCADE,
    FOREIGN KEY (receiver_id) REFERENCES utilisateurs(id) ON DELETE CASCADE,
    
    -- Index pour améliorer les performances
    INDEX idx_sender_receiver (sender_id, receiver_id),
    INDEX idx_receiver_read (receiver_id, is_read),
    INDEX idx_created_at (created_at)
);

-- Insérer quelques messages de test
INSERT INTO messages (sender_id, receiver_id, content, message_type, is_read) VALUES
(1, 2, 'Bonjour ! Bienvenue dans la formation React. Avez-vous des questions ?', 'text', FALSE),
(2, 1, 'Merci ! J\'aimerais comprendre les bases de React.', 'text', TRUE),
(1, 2, 'Parfait ! Commençons par les composants. Un composant React est comme une fonction JavaScript qui retourne du JSX.', 'text', FALSE),
(2, 1, 'D\'accord, et comment gérer l\'état dans un composant ?', 'text', FALSE),
(1, 3, 'Salut ! Comment se passe ton apprentissage ?', 'text', FALSE),
(3, 1, 'Très bien merci ! J\'ai une question sur les hooks.', 'text', TRUE),
(1, 3, 'Excellente question ! Les hooks permettent d\'utiliser l\'état et d\'autres fonctionnalités React dans les composants fonctionnels.', 'text', FALSE);

-- Afficher la structure de la table
DESCRIBE messages;

-- Afficher les messages de test
SELECT 
    m.id,
    m.content,
    m.message_type,
    m.is_read,
    m.created_at,
    CONCAT(s.prenom, ' ', s.nom) as sender_name,
    CONCAT(r.prenom, ' ', r.nom) as receiver_name
FROM messages m
LEFT JOIN utilisateurs s ON m.sender_id = s.id
LEFT JOIN utilisateurs r ON m.receiver_id = r.id
ORDER BY m.created_at DESC;
