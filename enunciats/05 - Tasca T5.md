# T5 · Projecte «Lliuraments»

> Enunciat de la tasca de la sessió 05, que és també la pràctica de la sessió. La teoria és a [05 - MCPs GitHub, Playwright i MCP propi](../teoria/05%20-%20MCPs%20GitHub%2C%20Playwright%20i%20MCP%20propi.md): els enllaços «veure …» d'aquest enunciat porten a l'apartat corresponent d'aquests apunts.

**Objectiu:** fer el cicle complet d'una issue de GitHub (crear-la, que l'agent la implementi i tancar-la), veure la web amb un navegador real i afegir al projecte un MCP propi que valida els informes de les tasques.

**Repositori:** `lliuraments`. Tot el que demana la tasca es crea allà.

**Temps:** 1 h 10 min a classe, en dos blocs. Primer bloc (passos 1–6, uns 35 min): la issue, de principi a fi. Segon bloc (passos 7–10, uns 35 min): l'MCP propi i el lliurament.

> **Com fer servir els prompts.** Obre OpenCode a l'arrel del projecte: `cd lliuraments` i `opencode`. Els blocs `text` són prompts: s'enganxen a OpenCode, amb l'agent **`build`**, un cada vegada i en ordre. Els blocs `bash` van al terminal. Fes la comprovació de cada pas abans de passar al següent.

## Punt de partida

| Què has de tenir | D'on surt |
|---|---|
| La web completa, amb `npm test` en verd | T2 i T3 |
| L'arnès a `.agents/`, amb les comandes `/next-task` (T2) i `/run-tasks` (T3), i `AGENTS.md` | T2 i T3 |
| `PLAN.md` amb la secció `## Tasks` i la carpeta `tasks/` | T3 |
| El token de GitHub a `~/.secrets/github_token` | Activitat guiada d'aquesta sessió (veure [Token i instal·lació dels MCPs](../teoria/05%20-%20MCPs%20GitHub,%20Playwright%20i%20MCP%20propi.md#2-token-i-installació-dels-mcps)) |
| Els MCP de GitHub i Playwright instal·lats globalment, i la secció `# MCPs` a `AGENTS.md` | Activitat guiada d'aquesta sessió (veure [Token i instal·lació dels MCPs](../teoria/05%20-%20MCPs%20GitHub,%20Playwright%20i%20MCP%20propi.md#2-token-i-installació-dels-mcps)) |

## Pas 1 · Comprova els MCP (terminal)

```bash
opencode mcp list
```

**Comprova-ho:** `github` i `playwright` surten connectats, i `AGENTS.md` té la secció `# MCPs`. Si no, repeteix l'activitat guiada (veure [Token i instal·lació dels MCPs](../teoria/05%20-%20MCPs%20GitHub,%20Playwright%20i%20MCP%20propi.md#2-token-i-installació-dels-mcps)).

## Pas 2 · Una issue amb l'MCP de GitHub

Una issue descriu una funcionalitat nova, amb criteris que es puguin comprovar. Pots fer servir la d'exemple o canviar-la per una idea teva: ha de ser petita.

Amb OpenCode obert a l'arrel del projecte `lliuraments`, executa aquest prompt:

```text
Fes servir l'MCP de GitHub per crear una issue al repositori actual amb aquesta funcionalitat nova: "Filtrar la taula d'alumnes pel nom".
Escriu el títol i la descripció en català, amb una llista de criteris d'acceptació que es puguin comprovar.
No modifiquis el codi ni creïs cap pull request.
```

**Comprova-ho:** la issue surt a la pestanya *Issues* del repositori a GitHub.

## Pas 3 · La issue, convertida en tasca

L'agent no implementa la issue directament: primer la redacta com una tasca atòmica, amb el format de la T3.

Amb OpenCode obert a l'arrel del projecte `lliuraments`, executa aquest prompt:

```text
Fes servir l'MCP de GitHub per llegir la issue oberta d'aquest repositori. Redacta-la com una tasca a tasks/TXX-name.md, numerada a continuació de les que ja hi ha a tasks/, amb la mateixa plantilla que les altres tasques de tasks/ (Depends on, Goal, Context, Do not, Acceptance criteria, Tests). Posa el número de la issue a "Context".
La tasca ha de tenir una sola responsabilitat i s'ha de poder validar amb npm test: la lògica va a webs/lliuraments.js com a funció pura, amb el seu test a tests/lliuraments.test.mjs.
Escriu la tasca en anglès, encara que la issue sigui en català.
Afegeix-la a la secció "## Tasks" de PLAN.md amb el número de prioritat següent i l'estat [ready]. No toquis la resta de PLAN.md. No implementis res.
```

**Comprova-ho:** hi ha un fitxer nou a `tasks/` i una línia nova `[ready]` a `PLAN.md`. Llegeix la tasca i corregeix-la a mà si cal.

## Pas 4 · L'agent la implementa

Amb OpenCode obert a l'arrel del projecte `lliuraments`, escriu `/next-task`: és la comanda de la T2, i fa la tasca que acabes de crear.

Quan acabi, **torna a l'agent `build`** amb MAJ + TAB (o obre una sessió nova amb `/new`): la comanda deixa la conversa amb l'agent `orchestrator`.

**Comprova-ho:** la tasca és `[done]` a `PLAN.md`, `npm test` passa i `git log` té un commit `TXX: …`.

## Pas 5 · La web, vista amb Playwright

Playwright obre l'aplicació per HTTP, de manera que ha d'estar engegada. En un altre terminal, des de `lliuraments`, i deixa'l obert:

```bash
npm start
```

Amb OpenCode obert a l'arrel del projecte `lliuraments`, executa aquest prompt:

```text
Fes servir l'MCP de Playwright per obrir http://localhost:3000. Prova la funcionalitat nova de la issue (escriu el nom d'un alumne al filtre), comprova que la taula canvia i desa una captura de pantalla a docs/captures/lliuraments.png.
```

**Comprova-ho:** `docs/captures/lliuraments.png` existeix i mostra la web amb el filtre aplicat. Si Playwright diu que no troba el navegador, demana a l'agent que l'instal·li amb l'eina `browser_install` de l'MCP.

## Pas 6 · Tanca la issue

Amb OpenCode obert a l'arrel del projecte `lliuraments`, executa aquest prompt:

```text
Fes servir l'MCP de GitHub per afegir a la issue un comentari que enllaci el commit que la implementa, i tanca-la.
```

**Comprova-ho:** la issue surt tancada a GitHub, amb el comentari.

## Pas 7 · Un MCP propi: `task-contract`

Un MCP propi pot obligar els agents a retornar una estructura validada (veure [Crear un MCP propi: `task-contract`](../teoria/05%20-%20MCPs%20GitHub,%20Playwright%20i%20MCP%20propi.md#6-crear-un-mcp-propi-task-contract)). Aquest valida l'informe final de cada tasca.

Amb OpenCode obert a l'arrel del projecte `lliuraments`, executa aquest prompt:

```text
Crea un servidor MCP senzill amb Node.js anomenat task-contract a .agents/mcp/task-contract/, amb package.json, server.js, server.test.js i README.md.
- Mòduls ES ("type": "module"). Les úniques dependències permeses són l'SDK oficial @modelcontextprotocol/sdk i zod. Escriu en anglès el codi, els noms, els comentaris i el README.
- Ha d'exposar una sola eina, submit_task_report, amb:
  - taskId: string obligatori
  - status: "done", "failed" o "blocked"
  - changedFiles: array de strings
  - verification: array de strings
  - notes: string opcional
- Si l'entrada és vàlida, afegeix-la com una línia JSON a reports.jsonl i retorna un missatge d'èxit. Si no, retorna un error clar que digui quin camp falla.
- Calcula la ruta de reports.jsonl a partir de la carpeta de server.js (import.meta.url), no del directori actual: OpenCode arrenca l'MCP des d'una altra carpeta.
- Separa la validació en una funció exportada i prova-la a server.test.js amb node:test i node:assert (un informe vàlid i un d'invàlid). Afegeix al package.json de l'MCP l'script "test": "node --test".
- Executa npm --prefix .agents/mcp/task-contract install i npm --prefix .agents/mcp/task-contract test.
- Registra'l a l'opencode.json d'aquest projecte com a MCP local amb l'ordre ["node", ".agents/mcp/task-contract/server.js"], sense tocar la resta de la configuració.
- Afegeix reports.jsonl al .gitignore.
Crea només els fitxers de l'MCP; no modifiquis la web ni el package.json de l'arrel.
```

**Comprova-ho:** `npm --prefix .agents/mcp/task-contract test` passa. Escriu `/reload` a OpenCode i comprova amb `opencode mcp list` que `task-contract` surt connectat.

## Pas 8 · Prova `task-contract`

Amb OpenCode obert a l'arrel del projecte `lliuraments`, executa aquest prompt:

```text
Fes servir l'eina submit_task_report de l'MCP task-contract per enviar un informe de prova: taskId "T01", status "done", changedFiles ["webs/lliuraments.js"], verification ["npm test"]. Després envia'n un amb status "finished" i explica quin error retorna.
```

**Comprova-ho:** `.agents/mcp/task-contract/reports.jsonl` té una línia (la de `T01`) i el segon informe s'ha rebutjat per `status`.

## Pas 9 · Actualitza `AGENTS.md`

Cada tasca que afegeix una peça al projecte l'ha de deixar documentada, perquè `AGENTS.md` és sempre al context dels agents.

Amb OpenCode obert a l'arrel del projecte `lliuraments`, executa aquest prompt:

```text
Revisa AGENTS.md comparant-lo amb l'estat actual del projecte (carpetes, arnès de .agents/, opencode.json i package.json, inclosos els arxius nous que encara no són a git) i actualitza'l perquè reflecteixi el que hem afegit en aquesta tasca. Canvia només el que ja no sigui cert o hi falti; no reescriguis la resta. Escriu-lo en anglès.
```

**Comprova-ho:** a la secció `# MCPs` hi ha `github`, `playwright` i `task-contract`, i la resta d'`AGENTS.md` no ha canviat.

## Pas 10 · Commit, etiqueta i push

Amb OpenCode obert a l'arrel del projecte `lliuraments`, executa aquest prompt:

```text
Fes un commit de tots els canvis, crea l'etiqueta t5 i fes push de la branca main i de les etiquetes.
```

**Lliurable:** enllaç a l'etiqueta `t5` de `lliuraments`, amb la issue creada, implementada i tancada a GitHub, la seva tasca a `tasks/`, la captura de Playwright a `docs/captures/`, l'MCP `task-contract` a `.agents/mcp/` i `AGENTS.md` actualitzat.

## Ampliació (opcional)

- **Dues issues més, amb el bucle.** Crea dues issues més (per exemple, «Ordenar la taula per nombre de pràctiques pendents» i «Exportar la taula a CSV»), converteix-les en tasques i fes-les amb `/run-tasks 2`.
- **El `reviewer` fa servir els MCP.** Fes que també validi la web amb Playwright i que, en acabar cada tasca, enviï l'informe a `task-contract`. No pot engegar el servidor: l'engegues tu amb `npm start` abans d'executar la comanda.

  Amb OpenCode obert a l'arrel del projecte `lliuraments`, executa aquest prompt:

  ```text
  Actualitza .agents/agents/reviewer.md: a partir d'ara també valida la web amb l'MCP de Playwright a http://localhost:3000 (el servidor l'engego jo amb npm start) i, en acabar cada tasca, envia l'informe amb l'eina submit_task_report de l'MCP task-contract. A permissions, afegeix regles allow per a les accions playwright_* i task-contract_*, després de la regla que ho denega tot. Escriu en anglès el que afegeixis al fitxer de l'agent.
  Afegeix a la secció # MCPs d'AGENTS.md aquesta línia, exactament en anglès:
  - task-contract MCP: the reviewer submits the final report of every task with submit_task_report.
  ```

  Escriu `/reload` a OpenCode perquè carregui l'agent actualitzat i crea una issue més, converteix-la en tasca i executa `/next-task`: l'informe ha de quedar a `reports.jsonl`.
