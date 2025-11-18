/**
 * Script de diagnostic et réparation des utilisateurs sans mot de passe
 * Usage: node scripts/fix_users_password.js [--fix] [--password="motdepasse"]
 */

const db = require('../config/db');
const bcrypt = require('bcrypt');

const args = process.argv.slice(2);
const shouldFix = args.includes('--fix');
const passwordArg = args.find(arg => arg.startsWith('--password='));
const defaultPassword = passwordArg ? passwordArg.split('=')[1] : 'Password123!';

console.log('🔍 Diagnostic des utilisateurs...\n');

// Trouver tous les utilisateurs
db.query('SELECT id, nom, prenom, email, role, LENGTH(mdp) as mdp_length FROM formation.utilisateurs', (err, users) => {
  if (err) {
    console.error('❌ Erreur:', err);
    process.exit(1);
  }

  console.log(`📊 Total d'utilisateurs: ${users.length}\n`);

  // Identifier les utilisateurs sans mot de passe
  const usersWithoutPassword = [];
  const usersWithPassword = [];

  users.forEach(user => {
    if (!user.mdp_length || user.mdp_length === 0 || user.mdp === null) {
      usersWithoutPassword.push(user);
    } else {
      usersWithPassword.push(user);
    }
  });

  console.log(`✅ Utilisateurs avec mot de passe: ${usersWithPassword.length}`);
  console.log(`❌ Utilisateurs SANS mot de passe: ${usersWithoutPassword.length}\n`);

  if (usersWithoutPassword.length === 0) {
    console.log('✨ Tous les utilisateurs ont un mot de passe défini!');
    process.exit(0);
  }

  // Afficher les utilisateurs sans mot de passe
  console.log('📋 Utilisateurs sans mot de passe:');
  console.log('─'.repeat(80));
  usersWithoutPassword.forEach((user, index) => {
    console.log(`${index + 1}. ID: ${user.id} | ${user.nom} ${user.prenom} | ${user.email} | Role: ${user.role}`);
  });
  console.log('─'.repeat(80));

  if (!shouldFix) {
    console.log('\n💡 Pour réparer ces utilisateurs, exécutez:');
    console.log('   node scripts/fix_users_password.js --fix');
    console.log(`\n💡 Ou avec un mot de passe personnalisé:`);
    console.log(`   node scripts/fix_users_password.js --fix --password="VotreMotDePasse"`);
    process.exit(0);
  }

  // Réparation
  console.log('\n🔧 Réparation en cours...\n');
  const hash = bcrypt.hashSync(defaultPassword, 10);
  let fixedCount = 0;
  let errorCount = 0;

  usersWithoutPassword.forEach((user, index) => {
    db.query(
      'UPDATE formation.utilisateurs SET mdp = ? WHERE id = ?',
      [hash, user.id],
      (updateErr) => {
        if (updateErr) {
          console.error(`❌ Erreur pour ${user.email}:`, updateErr.message);
          errorCount++;
        } else {
          console.log(`✅ Réparé: ${user.email} (ID: ${user.id}) - Mot de passe: "${defaultPassword}"`);
          fixedCount++;
        }

        // Une fois toutes les mises à jour terminées
        if (fixedCount + errorCount === usersWithoutPassword.length) {
          console.log('\n' + '─'.repeat(80));
          console.log(`✨ Réparation terminée:`);
          console.log(`   ✅ Réparés: ${fixedCount}`);
          console.log(`   ❌ Erreurs: ${errorCount}`);
          console.log(`\n📝 Les utilisateurs réparés peuvent maintenant se connecter avec:`);
          console.log(`   Email: leur email`);
          console.log(`   Mot de passe: "${defaultPassword}"`);
          console.log(`\n⚠️  IMPORTANT: Demandez-leur de changer leur mot de passe après la première connexion!`);
          process.exit(0);
        }
      }
    );
  });
});

