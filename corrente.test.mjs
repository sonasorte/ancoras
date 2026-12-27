import test from "node:test";
import assert from "node:assert/strict";
import { INICIO, conferirAncoras, conferirCorrente, hashDaEntrada } from "./corrente.mjs";

function corrente(n, conteudo = (i) => `teste ${i}`) {
  const lista = [];
  for (let seq = 1; seq <= n; seq++) {
    const e = { seq, anterior: lista.at(-1)?.hash ?? INICIO, momento: "2026-12-27T03:00:00.120+00:00", tipo: "compromisso", sorteio_id: "abc", conteudo: conteudo(seq) };
    lista.push({ ...e, hash: hashDaEntrada(e) });
  }
  return lista;
}

test("corrente certa passa", () => assert.equal(conferirCorrente(corrente(5)).size, 5));
test("mudar uma entrada antiga aparece", () => {
  const c = corrente(5); c[1].conteudo = "outro";
  assert.throws(() => conferirCorrente(c), /entrada 2/);
});
test("tirar uma entrada aparece", () => {
  const c = corrente(5); c.splice(2, 1);
  assert.throws(() => conferirCorrente(c), /Falta a entrada 3/);
});
test("refazer a corrente inteira só a âncora pega", () => {
  const velha = corrente(5), nova = corrente(5, (i) => (i === 2 ? "trocado" : `teste ${i}`));
  const ancora = { data: "2026-12-27", entrada: 4, hash: velha[3].hash };
  conferirAncoras([ancora], conferirCorrente(velha));
  assert.throws(() => conferirAncoras([ancora], conferirCorrente(nova)), /REGISTRO MUDOU/);
});
test("apagar o fim do registro aparece", () => {
  const c = corrente(5);
  assert.throws(() => conferirAncoras([{ data: "2026-12-27", entrada: 5, hash: c[4].hash }], conferirCorrente(c.slice(0, 4))), /REGISTRO MUDOU/);
});
