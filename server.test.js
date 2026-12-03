const test = require("node:test");
const assert = require("node:assert");
const app = require("./server");

test("ajouter une dépense met à jour le total", async () => {
    const server = app.listen(0);
    const base = `http://localhost:${server.address().port}`;

    const sante = await fetch(`${base}/api/health`);
    assert.strictEqual(sante.status, 200);

    await fetch(`${base}/api/depenses`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ libelle: "Taxi", montant: 1500, categorie: "Transport" }),
    });

    const res = await fetch(`${base}/api/depenses`);
    const data = await res.json();
    assert.strictEqual(data.total, 1500);
    assert.strictEqual(data.parCategorie.Transport, 1500);

    server.close();
});