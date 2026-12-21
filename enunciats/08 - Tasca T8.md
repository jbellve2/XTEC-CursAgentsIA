# T8 · Projecte «Lliuraments»

> Enunciat de la tasca de la sessió 08. La teoria és a [08 - Servidors d'inferència](../teoria/08%20-%20Servidors%20d%27infer%C3%A8ncia.md): els enllaços «veure …» d'aquest enunciat porten a l'apartat corresponent d'aquests apunts.

**Objectiu:** mesurar amb la mateixa prova els models que tens a l'abast, i decidir amb dades quin convé per a cada feina.

**Temps:** 30 min a classe. El pas 4, amb el model local, és opcional: uns 10 min més.

**La feina.** L'agent escriu un banc de proves petit: un programa que fa les mateixes peticions a cada model i n'apunta dues coses.

| Mesura | Què vol dir |
|---|---|
| **Tokens per segon** | La velocitat: quants tokens escriu el model cada segon, comptant l'espera abans de començar (veure [Prefill i decode](../teoria/08%20-%20Servidors%20d'infer%C3%A8ncia.md#5-prefill-i-decode-llegir-i-escriure)) |
| **Encerts** | Tres preguntes amb una sola resposta bona: un càlcul, un problema i una data |

Els models són els dos del servidor del curs, `active-model` i `deepseek-flash`. Qui tingui en marxa el model local de l'activitat guiada, l'hi afegeix com a tercer.

> **Repositori:** `lliuraments`. Obre-hi OpenCode (`cd lliuraments` i `opencode`), amb el model del curs.

> 📋 Els prompts de la T8 són a [`assets/prompts-08-inferencia.md`](../teoria/assets/prompts-08-inferencia.md), apartat T8.

## Abans de començar

| Has de tenir | D'on surt |
|---|---|
| L'eina `cli/` amb la teva clau a `cli/settings.env` | T4, pas 6 |
| Node.js 24.22 o superior | Abans del primer dia |
| Només per al pas 4, que és opcional: el model local en marxa i el seu proveïdor a la configuració global d'OpenCode (`local-machine` o `ssh-remote`) | Activitat guiada d'aquesta sessió, passos 0 a 6 (veure [Activitat guiada](../teoria/08%20-%20Servidors%20d'infer%C3%A8ncia.md#activitat-guiada--desplegar-un-model)) |

No cal saber programar ni llegir el codi: cada pas és un prompt o una ordre, i després hi ha què has de veure.

## Què es crea

| Peça | Què és |
|---|---|
| `bench/bench.mjs` | El banc de proves. Llegeix la clau de `cli/settings.env`: no se'n copia cap enlloc més |
| `bench/results.json` | Els resultats de l'última prova |
| `bench/local.env` | Només al pas 4: l'adreça del teu model local. El git l'ignora |
| `docs/models.md` | La taula i la teva conclusió. És el lliurable |

## Passos

1. **L'agent escriu el banc de proves** (prompt T8.1). És un programa a part, com l'eina de la T4: no toca la web ni els tests.
2. **Passa la prova** (ordre T8.2). Triga menys d'un minut. Veuràs una línia per petició i, al final, una taula amb els dos models.
3. **Mira els números abans de continuar.** Quin model és més ràpid? Han encertat les tres preguntes tots dos?
4. **Opcional · Afegeix-hi el teu model local** (prompt T8.3) i torna a passar la prova (ordre T8.2). Ara la taula té tres files.
5. **L'agent escriu `docs/models.md`** (prompt T8.4) amb la taula. **La conclusió l'escrius tu**, en tres línies: per a quina feina triaries cada model, i per què.
6. **Commit, etiqueta `t8` i push** (prompt T8.5).

## Com llegir els resultats

- **Els números canvien d'una prova a l'altra.** El servidor del curs el fa servir tota la classe alhora: si hi ha molta gent, cadascú va més a poc a poc (veure [Batching](../teoria/08%20-%20Servidors%20d'infer%C3%A8ncia.md#18-batching-compartir-lectures-de-pesos)). Per això cada model es mesura tres vegades i es pren el valor del mig.
- **Un model que raona sembla més lent del que és.** Abans de respondre pensa, i aquest temps també compta.
- **El model local pot sortir tan ràpid com el del curs.** És petit i només et serveix a tu; el del curs serveix tota la classe alhora.
- **Tres preguntes són poques.** Diuen si un model respon bé coses senzilles, no si sap programar. Un model petit les pot encertar totes i, tot i això, no ser capaç de fer una pàgina que funcioni (veure [Equipament sense gràfica](../teoria/08%20-%20Servidors%20d'infer%C3%A8ncia.md#22-equipament-sense-gràfica)). Tingues-ho present a la conclusió.

## Si alguna cosa falla

| Què veus | Què vol dir | Què fer |
|---|---|---|
| `Missing key` | `cli/settings.env` no té la clau | Posa-la-hi tu, a l'editor, com al pas 6 de la T4 |
| `HTTP 401` a la fila d'un model | La clau no és vàlida | Torna-la a copiar de `~/.config/ieti-agents/agents_server_key` |
| `server not reachable` a la fila del model local | El servidor local està aturat, o falta el túnel SSH | Engega'l des de `ia-08-inferencia` (prompt T8.3) o obre el túnel del pas 6 |
| Un model té error i els altres no | La prova continua amb els altres | Torna a passar-la; si es repeteix, apunta l'error a la conclusió |

## Comprova-ho

- `node bench/bench.mjs` acaba amb una taula de dues files, o de tres si has fet el pas 4.
- `docs/models.md` té la mateixa taula que has vist al terminal, i la conclusió és teva.
- `git check-ignore -v cli/settings.env` mostra la regla `*.env`. Si has fet el pas 4, `git check-ignore -v bench/local.env` també.
- `npm test` continua en verd: aquesta tasca no toca el codi del projecte.

**Lliurable:** enllaç a l'etiqueta `t8` de `lliuraments` (commit, etiqueta i push, veure [Git sense comandes](../teoria/01%20-%20Agents%20IA%20i%20OpenCode.md#17-git-sense-comandes)), amb `bench/bench.mjs`, `bench/results.json` i `docs/models.md`.
