# Âncoras do Só na Sorte

Todo dia, este repositório guarda uma "impressão digital" do registro de sorteios do [Só na Sorte](https://sonasorte.com.br). Se alguém mudar um sorteio antigo, até mesmo nós, ela deixa de bater.

Em `ancoras/`, cada dia tem dois arquivos:

- `AAAA-MM-DD.json`: a data (UTC), o número da última entrada do registro e o hash dela. Não tem nomes nem listas.
- `AAAA-MM-DD.json.ots`: o carimbo de data do [OpenTimestamps](https://opentimestamps.org), preso ao Bitcoin. A confirmação costuma levar algumas horas; o carimbo completo entra aqui na execução seguinte.

**Para conferir a data:** baixe os dois arquivos do dia e abra-os em [opentimestamps.org](https://opentimestamps.org).

Antes de guardar cada âncora, `ancorar.mjs` confere o registro inteiro, da primeira entrada à última, e todas as âncoras anteriores. Se algo não bater, a tarefa para com erro.

**O que a âncora não prova:** nada sobre a data das entradas antes do primeiro carimbo, nem que um sorteio foi bem organizado. Ela prova que o registro já era aquele na data do carimbo.
