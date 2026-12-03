const express = require("express");
const path = require("path");

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const CATEGORIES = ["Transport", "Nourriture", "Études", "Autre"];
let depenses = [];
let nextId = 1;

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

app.get("/api/depenses", (req, res) => {
    const total = depenses.reduce((somme, d) => somme + d.montant, 0);
    const parCategorie = {};
    for (const d of depenses) {
        parCategorie[d.categorie] = (parCategorie[d.categorie] || 0) + d.montant;
    }
    res.json({ depenses: [...depenses].reverse(), total, parCategorie });
});

app.post("/api/depenses", (req, res) => {
    const { libelle, montant, categorie } = req.body;
    const m = Number(montant);
    if (!libelle || !(m > 0) || !CATEGORIES.includes(categorie)) {
        return res.status(400).json({ erreur: "données invalides" });
    }
    const depense = { id: nextId++, libelle, montant: m, categorie };
    depenses.push(depense);
    res.status(201).json(depense);
});

app.delete("/api/depenses/:id", (req, res) => {
    const id = Number(req.params.id);
    const avant = depenses.length;
    depenses = depenses.filter((d) => d.id !== id);
    if (depenses.length === avant) {
        return res.status(404).json({ erreur: "introuvable" });
    }
    res.status(204).end();
});

module.exports = app;

if (require.main === module) {
    const port = process.env.PORT || 3001;
    app.listen(port, () => console.log(`Serveur sur le port ${port}`));
}