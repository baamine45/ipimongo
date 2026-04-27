// ============================================================
// Chargement des variables d'environnement depuis config/.env
// ============================================================
require("dotenv").config({ path: "./config/.env" });

// Importation des modules principaux
const express = require("express");
const mongoose = require("mongoose");

// Importation du modèle User
const User = require("./models/User");

// Création de l'application Express
const app = express();

// Middleware : parse le corps des requêtes en JSON
app.use(express.json());

// ============================================================
// CONNEXION À MONGODB
// ============================================================
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅  Connecté à MongoDB avec succès"))
  .catch((err) => {
    console.error("❌  Erreur de connexion MongoDB :", err.message);
    process.exit(1); // Arrêt du serveur si la DB est inaccessible
  });

// ============================================================
// ROUTE 1 — GET /users
// Retourner tous les utilisateurs de la base de données
// ============================================================
app.get("/users", async (req, res) => {
  try {
    // Récupération de tous les documents de la collection users
    const users = await User.find();
    res.status(200).json(users);
  } catch (err) {
    // Erreur serveur (ex : problème de connexion DB)
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
});

// ============================================================
// ROUTE 2 — POST /users
// Ajouter un nouvel utilisateur à la base de données
// Corps attendu : { "name": "...", "email": "...", "age": ... }
// ============================================================
app.post("/users", async (req, res) => {
  try {
    // Création d'une instance User avec les données du corps de la requête
    const newUser = new User({
      name: req.body.name,
      email: req.body.email,
      age: req.body.age,
    });

    // Sauvegarde du nouvel utilisateur dans MongoDB
    const savedUser = await newUser.save();

    // 201 Created : ressource créée avec succès
    res.status(201).json(savedUser);
  } catch (err) {
    // 400 Bad Request : données invalides (champ manquant, email dupliqué…)
    res.status(400).json({ message: "Données invalides", error: err.message });
  }
});

// ============================================================
// ROUTE 3 — PUT /users/:id
// Éditer un utilisateur existant par son ID MongoDB
// Corps attendu : les champs à mettre à jour
// ============================================================
app.put("/users/:id", async (req, res) => {
  try {
    // findByIdAndUpdate :
    //   - 1er arg : l'ID issu de l'URL (req.params.id)
    //   - 2e arg  : les nouvelles valeurs
    //   - { new: true }        → retourne le document après mise à jour
    //   - { runValidators: true } → applique les validations du schéma
    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    // Si aucun utilisateur n'a été trouvé avec cet ID
    if (!updatedUser) {
      return res.status(404).json({ message: "Utilisateur introuvable" });
    }

    res.status(200).json(updatedUser);
  } catch (err) {
    res.status(400).json({ message: "Mise à jour impossible", error: err.message });
  }
});

// ============================================================
// ROUTE 4 — DELETE /users/:id
// Supprimer un utilisateur par son ID MongoDB
// ============================================================
app.delete("/users/:id", async (req, res) => {
  try {
    // Recherche et suppression de l'utilisateur par son ID
    const deletedUser = await User.findByIdAndDelete(req.params.id);

    // Si aucun document ne correspond à l'ID fourni
    if (!deletedUser) {
      return res.status(404).json({ message: "Utilisateur introuvable" });
    }

    res.status(200).json({ message: "Utilisateur supprimé avec succès", user: deletedUser });
  } catch (err) {
    res.status(500).json({ message: "Erreur lors de la suppression", error: err.message });
  }
});

// ============================================================
// DÉMARRAGE DU SERVEUR
// ============================================================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀  Serveur démarré sur http://localhost:${PORT}`);
});
