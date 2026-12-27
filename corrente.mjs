// Confere a corrente de hashes do Só na Sorte. Sem dependências.
import { createHash } from "node:crypto";

export const INICIO = "0".repeat(64);

export function hashDaEntrada(e) {
  const momento = new Date(e.momento).toISOString();
  const texto = `sonasorte/registro/v1\nseq:${e.seq}\nanterior:${e.anterior}\nmomento:${momento}\ntipo:${e.tipo}\nsorteio:${e.sorteio_id}\n${e.conteudo}`;
  return createHash("sha256").update(texto, "utf8").digest("hex");
}

// Confere todas as entradas, da primeira à última, e devolve o hash de cada número.
export function conferirCorrente(entradas) {
  const hashes = new Map();
  let anterior = INICIO;
  let seq = 1;
  for (const e of entradas) {
    if (Number(e.seq) !== seq) throw new Error(`Falta a entrada ${seq} do registro.`);
    if (e.anterior !== anterior) throw new Error(`A entrada ${seq} não continua a anterior.`);
    if (hashDaEntrada(e) !== e.hash) throw new Error(`O hash da entrada ${seq} não confere.`);
    hashes.set(seq, e.hash);
    anterior = e.hash;
    seq++;
  }
  return hashes;
}

// Cada âncora já publicada precisa continuar batendo com o registro de hoje.
export function conferirAncoras(ancoras, hashes) {
  for (const a of ancoras) {
    if (!Number.isSafeInteger(a.entrada) || !/^[0-9a-f]{64}$/.test(a.hash)) throw new Error(`Âncora de ${a.data} mal formada.`);
    if (hashes.get(a.entrada) !== a.hash) throw new Error(`O REGISTRO MUDOU: a entrada ${a.entrada} não bate com a âncora de ${a.data}.`);
  }
}
