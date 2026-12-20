# T8 · Projecte «Lliuraments»

> Enunciat de la tasca de la sessió 08. La teoria és a [08 - Servidors d'inferència](../teoria/08%20-%20Servidors%20d%27infer%C3%A8ncia.md): els enllaços «veure …» d'aquest enunciat porten a l'apartat corresponent d'aquests apunts.

**Objectiu:** fer amb el model local que has desplegat a l'activitat guiada una feina que no ha de sortir del centre, i decidir amb dades si n'hi ha prou o cal el model del curs.

**La feina.** Tens una carpeta amb butlletins de notes en PDF i la llista d'alumnes del grup. Cal una taula que digui de qui és cada PDF i quin és el correu de l'alumne, que és dins del PDF. A la llista hi ha més alumnes que butlletins: l'agent se n'ha d'adonar i dir quins falten.

| nom | correu | nom_arxiu_pdf |
|---|---|---|
| Cognoms, Nom | el correu que surt al PDF, o `-` | `butlleti-NN.pdf`, o `-` |

> **Repositori:** `lliuraments`. Obre-hi OpenCode (`cd lliuraments` i `opencode`).

> 📋 Els prompts de la T8 són a [`assets/prompts-08-inferencia.md`](../teoria/assets/prompts-08-inferencia.md), apartat T8.

## Abans de començar

| Has de tenir | D'on surt |
|---|---|
| El projecte `lliuraments` amb l'arnès a `.agents/` i `npm test` en verd | T2 |
| El model desplegat i el seu proveïdor a la configuració global d'OpenCode (`local-machine` o `ssh-remote`) | Activitat guiada d'aquesta sessió, passos 0 a 6 (veure [Activitat guiada](../teoria/08%20-%20Servidors%20d'infer%C3%A8ncia.md#activitat-guiada--desplegar-un-model)) |
| Node.js 24.22 o superior | Abans del primer dia |

Les dades dels butlletins són inventades. Amb dades reals, aquesta feina s'hauria de fer en local: és el motiu de l'activitat.

## Per què un arnès a mida

Un model local sol ser petit: crida bé les eines, però es perd si en té moltes i si la feina té molts passos (veure [Equipament sense gràfica](../teoria/08%20-%20Servidors%20d'infer%C3%A8ncia.md#22-equipament-sense-gràfica)). Per això la tasca porta el seu arnès:

| Peça | Què fa | Per què |
|---|---|---|
| `butlletins/tools/pdf-text.mjs` | Treu el text de tots els PDF d'un cop | El model local no llegeix PDF: només text |
| `.agents/agents/butlletins.md` | Un agent que només pot llegir, executar aquest script i escriure `docs/butlletins.md` | Menys eines i menys passos: un màxim de vuit |
| `butlletins/tools/check.mjs` | Comprova la taula contra el text de cada PDF | Que l'agent digui que ha acabat no vol dir que estigui bé |

## Passos

1. **Comprova que el model local respon** (prompt T8.1). És el de l'activitat guiada: el seu proveïdor ja és a la configuració global d'OpenCode, i a l'`opencode.json` del projecte no cal afegir-hi res. Si el servidor està aturat, el mateix prompt diu com tornar-lo a engegar.
2. **Porta el material al projecte** (prompt T8.2): la carpeta `butlletins/` amb els PDF, `alumnes.txt` i `tools/`, i l'agent a `.agents/agents/butlletins.md`. Escriu `/reload`.
3. **Mira què veurà el model** (prompt T8.3): executa l'script i llegeix el text d'un parell de butlletins. Obre també `.agents/agents/butlletins.md` i mira'n els permisos.
4. **Fes la taula amb el model local** (prompt T8.4): sessió nova, el model del teu proveïdor, agent `butlletins` (MAJ + TAB, a l'OpenCode de terminal). Apunta el temps.
5. **Comprova-la** (prompt T8.5). El comprovador ha de dir `OK: 15 students, 12 PDF files, 3 students without PDF.` Si troba problemes, els llista: apunta'ls i **no els corregeixis a mà**.
6. **Repeteix els passos 4 i 5 amb el model del curs** (`ieti-agents/active-model`), en una sessió nova i amb el mateix agent. La taula nova substitueix l'anterior.
7. **Torna a l'agent `build`** amb MAJ + TAB (o obre una sessió nova amb `/new`): l'agent `butlletins` no pot editar cap altre arxiu ni fer `git`. Escriu `docs/models.md` (prompt T8.6) amb la comparació i una conclusió de tres línies: per a quina mena de feina n'hi ha prou amb el model local, per a quina cal el del curs, i per què.
8. **Commit, etiqueta `t8` i push** (prompt T8.7).

## Comprova-ho

- `node butlletins/tools/check.mjs docs/butlletins.md` acaba amb `OK`.
- `docs/butlletins.md` té 15 files i la línia `Sense PDF (3): …` amb tres noms.
- El butlletí que no té correu surt amb `-`, i en cap fila hi ha el correu del tutor.
- `npm test` continua en verd: aquesta tasca no toca el codi del projecte.
- `docs/models.md` té una fila per model, amb el que ha dit el comprovador a cada prova, i la conclusió és teva.

**Lliurable:** enllaç a l'etiqueta `t8` de `lliuraments` (commit, etiqueta i push, veure [Git sense comandes](../teoria/01%20-%20Agents%20IA%20i%20OpenCode.md#17-git-sense-comandes)), amb `butlletins/`, `.agents/agents/butlletins.md`, `docs/butlletins.md` i `docs/models.md`.
