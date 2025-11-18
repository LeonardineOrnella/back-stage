-- Script pour modifier la table messages pour supporter les notifications système
-- Exécuter ce script dans votre base de données MySQL

USE formation;

-- Modifier la colonne sender_id pour permettre NULL (notifications système)
ALTER TABLE messages 
MODIFY COLUMN sender_id INT NULL;

-- Supprimer la contrainte de clé étrangère existante
ALTER TABLE messages 
DROP FOREIGN KEY messages_ibfk_1;

-- Recréer la contrainte de clé étrangère avec ON DELETE SET NULL pour permettre les notifications système
ALTER TABLE messages 
ADD CONSTRAINT messages_ibfk_1 
FOREIGN KEY (sender_id) REFERENCES utilisateurs(id) ON DELETE SET NULL;

-- Vérifier la structure de la table
DESCRIBE messages;

