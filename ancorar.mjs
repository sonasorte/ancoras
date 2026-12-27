// Lê o registro público, confere tudo e guarda a âncora do dia (data em UTC).
// `node ancorar.mjs --so-conferir` confere sem gravar.
import { readdir, readFile, writeFile } from "node:fs/promises";
import { conferirAncoras, conferirCorrente } from "./corrente.mjs";

const { REGISTRO_URL, REGISTRO_CHAVE } = process.env;
if (!REGISTRO_URL || !REGISTRO_CHAVE) throw new Error("Faltam REGISTRO_URL e REGISTRO_CHAVE.");
const pasta = new URL("./ancoras/", import.meta.url);

async function pagina(desde) {
  const r = await fetch(`${REGISTRO_URL.replace(/\/$/, "")}/rest/v1/rpc/registro_publico`, {
    method: "POST",
    headers: { apikey: REGISTRO_CHAVE, "content-type": "application/json" },
    body: JSON.stringify({ p_desde: desde, p_limite: 1000 }),
    signal: AbortSignal.timeout(30_000),
  });
  if (!r.ok) throw new Error(`O registro respondeu ${r.status}.`);
  return r.json();
}

const entradas = [];
for (;;) {
  const mais = await pagina(entradas.length + 1);
  if (!mais.length) break;
  entradas.push(...mais);
}
if (!entradas.length) throw new Error("O registro veio vazio.");

const hashes = conferirCorrente(entradas);
const nomes = (await readdir(pasta)).filter((n) => n.endsWith(".json")).sort();
const ancoras = await Promise.all(nomes.map(async (n) => JSON.parse(await readFile(new URL(n, pasta), "utf8"))));
conferirAncoras(ancoras, hashes);
console.log(`Corrente certa: ${entradas.length} entradas, ${ancoras.length} âncoras conferidas.`);

if (!process.argv.includes("--so-conferir")) {
  const data = new Date().toISOString().slice(0, 10);
  if (nomes.includes(`${data}.json`)) console.log(`A âncora de ${data} já existe.`);
  else {
    const ancora = { data, entrada: entradas.length, hash: hashes.get(entradas.length) };
    await writeFile(new URL(`${data}.json`, pasta), JSON.stringify(ancora, null, 2) + "\n", { flag: "wx" });
    console.log(`Âncora de ${data} guardada.`);
  }
}
