const fs = require('fs');
const path = require('path');
const mysql = require('mysql2');

// Configurez ici si besoin
const SQL_FILE = process.env.SQL_FILE || path.join(__dirname, '..', 'update_database.sql');

const connection = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  multipleStatements: true,
});

function run() {
  const sql = fs.readFileSync(SQL_FILE, 'utf8');
  connection.connect((err) => {
    if (err) {
      console.error('Erreur connexion MySQL:', err.message);
      process.exit(1);
    }
    console.log('Connexion MySQL OK. Exécution du fichier:', SQL_FILE);
    connection.query(sql, (qErr) => {
      if (qErr) {
        console.error('Erreur exécution SQL:', qErr.sqlMessage || qErr.message);
        process.exit(1);
      }
      console.log('SQL exécuté avec succès.');
      connection.end();
    });
  });
}

run();


