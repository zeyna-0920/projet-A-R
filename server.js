const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();
app.use(express.json()); // Middleware pour parser le JSON

// --- CONNEXION MONGODB ---
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("Connecté à MongoDB Atlas"))
    .catch(err => console.error("Erreur de connexion :", err));

// --- MODÈLE (Schema) ---
const ProductSchema = new mongoose.Schema({
    name: { type: String, required: true },
    price: { type: Number, required: true },
    description: String
});
const Product = mongoose.model('Product', ProductSchema);

// --- ROUTES API ---

// 1. POST : Créer un produit
app.post('/api/products', async (req, res) => {
    try {
        const product = new Product(req.body);
        await product.save();
        res.status(201).json(product);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// 2. GET : Récupérer tous les produits
app.get('/api/products', async (req, res) => {
    const products = await Product.find();
    res.json(products);
});

// 3. GET : Récupérer un produit par ID
app.get('/api/products/:id', async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) return res.status(404).json({ message: "Produit non trouvé" });
        res.json(product);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 4. PUT (Update) : Modifier un produit
app.put('/api/products/:id', async (req, res) => {
    try {
        const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(product);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// 5. DELETE : Supprimer un produit
app.delete('/api/products/:id', async (req, res) => {
    try {
        await Product.findByIdAndDelete(req.params.id);
        res.json({ message: "Produit supprimé avec succès" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// --- DÉMARRAGE ---
const PORT = 3000;
app.listen(PORT, () => console.log(`Serveur lancé sur http://localhost:${PORT}`));