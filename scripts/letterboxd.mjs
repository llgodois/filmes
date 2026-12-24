// Busca as notas de vários sites (via MDBList) e grava em filmes.json.
// Campos gravados em cada filme: s (notas por site: [valor, nota 0–100]), lb (Letterboxd 0–5) e lbd (data da busca).
import fs from "node:fs";

const KEY = process.env.MDBLIST_KEY;
if (!KEY) { console.error("Falta o segredo MDBLIST_KEY."); process.exit(1); }
const LIMIT = +(process.env.LB_LIMIT || 900);   // abaixo das 1.000 chamadas/dia do plano grátis
const MAX_AGE = 7;
const DEADLINE = Date.now() + 15 * 60e3;          // para e salva depois de 15 minutos                              // dias: o MDBList permite guardar por até 7

const FILE = "filmes.json";
const films = JSON.parse(fs.readFileSync(FILE, "utf8"));
const today = new Date().toISOString().slice(0, 10);
const age = d => d ? (Date.parse(today) - Date.parse(d)) / 864e5 : Infinity;
const tid = f => f.tmdb || (f.x && f.x.id) || null;

// um pedido por filme do TMDB, mesmo que você tenha visto várias vezes
const byId = new Map();
for (const f of films) { const id = tid(f); if (id) (byId.get(id) || byId.set(id, []).get(id)).push(f); }
const todo = [...byId.entries()]
  .filter(([, fs]) => age(fs[0].lbd) >= MAX_AGE)
  .sort((a, b) => age(b[1][0].lbd) - age(a[1][0].lbd))
  .slice(0, LIMIT);

async function get(id) {
  const urls = [
    `https://api.mdblist.com/tmdb/movie/${id}?apikey=${KEY}`,
    `https://mdblist.com/api/?apikey=${KEY}&tm=${id}&m=movie`,
  ];
  for (const u of urls) {
    let r;
    try { r = await fetch(u, { signal: AbortSignal.timeout(15000) }); }
    catch (e) { console.log(`Sem resposta para ${id}, pulando.`); continue; }
    if (r.status === 429) throw new Error("limite");
    if (r.status === 401 || r.status === 403) throw new Error("chave");
    if (!r.ok) continue;
    const j = await r.json();
    if (j.error || j.response === false) continue;
    const out = {};
    for (const x of j.ratings || []) {
      const k = String(x.source || "").toLowerCase().replace(/[^a-z]/g, "");
      const v = x.value != null && !isNaN(x.value) ? +x.value : null;
      const sc = x.score != null && !isNaN(x.score) ? Math.round(+x.score) : null;
      if (v != null || sc != null) out[k] = [v, sc];
    }
    return out;
  }
  return {};
}

let n = 0, hit = 0;
console.log(`Filmes para consultar hoje: ${todo.length}`);
for (const [id, group] of todo) {
  if (Date.now() > DEADLINE) { console.log("Tempo esgotado, salvando o que já foi buscado."); break; }
  try {
    const sObj = await get(id);
    const l = sObj && sObj.letterboxd;
    const v = l ? (l[0] ?? (l[1] != null ? l[1] / 20 : null)) : null;
    for (const f of group) {
      if (sObj && Object.keys(sObj).length) f.s = sObj; else delete f.s;
      f.lb = v != null ? Math.round(v * 100) / 100 : null; f.lbd = today;
    }
    n++; if (v != null) hit++;
    if (n % 50 === 0) console.log(`${n} de ${todo.length}…`);
  } catch (e) {
    console.log(e.message === "chave" ? "O MDBList recusou a chave." : "Limite do dia atingido.");
    break;
  }
  await new Promise(s => setTimeout(s, 150));
}

const semId = films.filter(f => !tid(f)).length;
fs.writeFileSync(FILE, "[\n" + films.map(e => JSON.stringify(e)).join(",\n") + "\n]\n");
console.log(`Consultados: ${n} · com nota do Letterboxd: ${hit} · filmes sem ID do TMDB (pulados): ${semId}`);
