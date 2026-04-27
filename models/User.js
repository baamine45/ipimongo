// Importation de mongoose pour définir le schéma et le modèle
const mongoose = require("mongoose");

/**
 * Schéma utilisateur :
 * - name    : prénom + nom, obligatoire
 * - email   : adresse email unique et obligatoire
 * - age     : nombre entier optionnel
 * - createdAt : date de création, générée automatiquement
 */
const userSchema = new mongoose.Schema(
  {
    // Nom complet de l'utilisateur
    name: {
      type: String,
      required: [true, "Le nom est obligatoire"],
      trim: true,
    },

    // Adresse email unique
    email: {
      type: String,
      required: [true, "L'email est obligatoire"],
      unique: true,
      lowercase: true,
      trim: true,
    },

    // Âge optionnel (nombre positif)
    age: {
      type: Number,
      min: [0, "L'âge ne peut pas être négatif"],
    },
  },
  {
    // Ajoute automatiquement les champs createdAt et updatedAt
    timestamps: true,
  }
);

// Export du modèle "User" basé sur userSchema
module.exports = mongoose.model("User", userSchema);
