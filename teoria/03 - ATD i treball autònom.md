# 03 · ATD i treball autònom

> **Objectius de la sessió**
> - Descompondre un projecte gran en tasques atòmiques i validables (ATD).
> - Escriure cada tasca en un fitxer Markdown (`tasks/TXX-nom.md`) amb un `PLAN.md` que en porta l'estat.
> - Saber quan té sentit un bucle agèntic autònom i quan no.
> - Fer que l'agent treballi sol amb `/run-tasks`, programar-lo amb el programador del sistema i deixar el projecte preparat per continuar més tard.
>
> Cal haver fet la [sessió 02](02%20-%20Harness%20Engineering.md) (arnès i `/next-task`). La tasca T3 acaba l'aplicació que a la T2 va quedar a mitges.

> 📋 Els prompts de les demostracions, en ordre, són a [`assets/prompts-03-atd.md`](assets/prompts-03-atd.md). Els de les tasques programades són només aquí, a [Tasques programades](#12-tasques-programades).

| Bloc | Temps |
|---|---|
| Explicació · part A: ATD i format de tasques (veure de [Per què](#1-per-què) a [Tasques en Markdown: `PLAN.md` + `tasks/T*.md`](#8-tasques-en-markdown-planmd--taskstmd)) | 30 min |
| Explicació · part B: bucles agèntics (veure de [Què és un bucle](#9-què-és-un-bucle) a [Peces d'un bucle](#11-peces-dun-bucle)) | 12 min |
| Explicació · part C: donar continuïtat a la feina (tasques programades, continuar més tard i altres usos dels agents) | 13 min |
| Guiat · demostració del docent: el Sudoku, de les tasques en Markdown al bucle `/run-tasks` | 20 min |
| Activitat · tasca T3, cada alumne pel seu compte: les tasques que falten i el bucle `/run-tasks`, a `lliuraments` | 1 h 20 min |
| **Total a classe** | **2 h 35 min** (55 min d'explicació, 20 min de demostració i 1 h 20 min d'activitat) |
| Fora de classe | Res. Opcional: l'ampliació de la T3 |

La tasca programada de la part C només s'explica: fer-la és una ampliació opcional de la T3.

---

## Part A · Descomposició atòmica de tasques

### 1. Per què

El mode `build`, sol, té limitacions:

- No pot planificar projectes complexos.
- No pot mantenir una planificació entre sessions.

El mode `plan` tampoc no és suficient: planifica, però no modifica el projecte, i el pla es queda a la conversa. No el divideix en tasques que es puguin validar ni en porta l'estat.

La solució és definir molt bé el context del projecte, **conjuntament amb el mateix agent**. La descomposició atòmica de tasques (ATD, *Atomic Task Decomposition*) divideix l'objectiu en subtasques petites i crea un entorn perquè l'agent pugui encarar projectes grans.

Una tasca és **atòmica** quan l'agent la pot implementar i validar en una sola conversa, sense haver-la de partir més. La idea recorda el «divideix i venceràs» dels algorismes, però aquí no es divideix per eficiència sinó perquè l'agent treballa millor amb contexts acotats, i cada tasca es valida per separat.

```mermaid
flowchart LR
  O[Objectiu] --> A[Arnès] --> T[Tasques] --> I[Implementació] --> V{Validació}
  V -->|falla| I
  V -->|passa| T
```

### 2. Objectiu, subtasques, validació

Què ha de tenir un encàrrec perquè l'agent el pugui fer sol? Tres peces:

| | Per què |
|---|---|
| **Objectiu** clar | Una explicació pobra fa que l'agent no sàpiga què ha d'implementar |
| **Subtasques** | Com més complexa és una tasca, més es desvia l'agent. Dividir-la redueix la desviació |
| **Validació** | Si l'agent no pot comprovar que la implementació passa una prova, no sap si és correcta |

### 3. Separar planificació i execució

> *«Planificar i implementar són problemes diferents.»*

Els agents treballen millor amb contexts acotats:

1. Definir l'entorn i l'arnès.
2. Descompondre l'objectiu en tasques petites.
3. Implementar i validar cada tasca per separat.

### 4. Reduir el context

> *«La disciplina evita que l'agent s'allunyi de l'objectiu.»*

Dues necessitats que encaixen:

- Repartir la feina entre agents especialitzats: **subagents**, cada un amb el seu context.
- Dividir el treball en **tasques atòmiques**, petites i només amb la informació necessària.

Així cada tasca només té la informació necessària, i l'estat del projecte es guarda **fora de la conversa** (`AGENTS.md`, `PLAN.md`, `tasks/`). Agents, skills i documents actuen com a memòria externa.

### 5. Tasques atòmiques

> *«Una tasca ha de ser prou petita per poder-se implementar i validar.»*

Els prompts *one-shot* com «Implementa un tetris» no poden resoldre projectes complexos: cal una planificació i una organització que permetin fer-ne el seguiment durant diferents sessions.

Per fer-ho, cada tasca atòmica:

- Té una única responsabilitat principal.
- Té acotades les dependències i les limitacions (què **no** ha de fer).
- Té un resultat mesurable o observable.
- Té criteris d'acceptació clars (sempre).
- Es pot validar amb un test (no sempre).

### 6. Validació i regressions

> *«Validar multiplica l'efectivitat del model.»*

- Una tasca no està feta fins que s'ha validat.
- El test dona a l'agent una referència externa de correcció.
- Els tests antics es conserven per evitar regressions.
- La validació pot ser contra logs d'execució o contra interfícies gràfiques.

Maneres de validar:

| Com | Eina |
|---|---|
| Executar el programa i llegir la sortida | `bash`, tests |
| Visualment, dins l'app o el sistema | Un MCP propi |
| Al web | MCP de Playwright (sessió 05) |

Organització de l'arnès: els rols de la sessió 02 (orchestrator, programmer, reviewer) més un **tester** que només executa els tests i en retorna la sortida:

```mermaid
flowchart LR
  O[Orchestrator] --> P[Programmer] --> T["Tester<br/>executa tests"] --> R["Reviewer<br/>interpreta el resultat"]
  R -->|falla| P
```

El *tester* és opcional. L'arnès del Sudoku en tindrà un; a «Lliuraments» (T3) no n'hi ha, i és el `reviewer` qui executa els tests.

### 7. Com començar un projecte

**No comencis demanant el que vols implementar.** Explica el projecte i demana a l'agent que transformi els requisits en prompts separats per a l'arnès, la planificació i la implementació.

L'explicació inicial ha d'incloure:

- Objectiu del projecte.
- Limitacions del model.
- Forma de treball desitjada.
- Criteris de validació.

I ha de demanar:

**Definició de l'arnès**: agents, skills, `PLAN.md`, i `AGENTS.md` (un cop definides les tasques).

**Definició de cada tasca**:
- objectiu (arquitectura, requisits funcionals…),
- descripció suficient per treballar amb poc context,
- dependències,
- criteris d'acceptació,
- tests necessaris,
- una única responsabilitat.

### 8. Tasques en Markdown: `PLAN.md` + `tasks/T*.md`

A la sessió 02 ja vas escriure les tasques així: cada tasca té **el seu propi fitxer** i `PLAN.md` en porta l'ordre i l'estat. Aquí veiem el format amb detall, i per què convé.

```text
PLAN.md                 ordre de les tasques i estat de cadascuna
tasks/
├── T01-board-model.md
├── T02-board-render.md
└── T03-validate-move.md
```

`PLAN.md` és **l'única font de l'estat**: els fitxers de tasca no el repeteixen, i així no es poden contradir.

```markdown
# PLAN · Sudoku

1:[done] T01 · Board model
2:[done] T02 · Board render
3:[ready] T03 · Validate a move
4:[backlog] T04 · Mark errors in the interface
```

| Estat | Significat |
|---|---|
| `N:[backlog]` | Definida, però encara li falten dependències |
| `N:[ready]` | Es pot començar: totes les dependències estan fetes |
| `N:[in progress]` | Un agent hi està treballant |
| `N:[in review]` | Implementada, pendent de validació |
| `N:[done]` | Validada |

`N` és la prioritat: entre les tasques `[ready]`, primer la de número més petit. Si la validació falla, la tasca **torna a `N:[ready]`** amb el motiu escrit a la línia de sota. Si es quedés a `[in review]`, el bucle no trobaria cap tasca `[ready]` i s'aturaria dient que no queda feina.

Les tasques s'escriuen **en anglès**, com la resta de l'arnès i el codi: així el `programmer` no barreja llengües als comentaris ni als missatges de commit.

**Un fitxer de tasca** (Sudoku):

```markdown
# T03 · Validate a move

Depends on: T01 (board model), T02 (board render)

## Goal
Pure function `isValidMove(board, row, col, value)` in `src/rules.js`.

## Context
The board is a 9×9 matrix of numbers (0 = empty), defined in T01.
The interface already shows the board (T02), but this task does not touch the interface.

## Do not
- Do not modify `src/render.js` or the HTML.
- Do not add dependencies.

## Acceptance criteria
- Returns `false` if the value is already in the row, the column or the 3×3 box.
- Returns `true` in any other case.

## Tests
`tests/rules.test.mjs` with one case for row, column, box and a valid move. `npm test` passes.
```

**Plantilla** per a `tasks/TXX-nom.md`:

```markdown
# TXX · Title
Depends on: —

## Goal
## Context
## Do not
## Acceptance criteria
## Tests
```

| Apartat | Què hi va |
|---|---|
| `Depends on` | Dependències de la tasca |
| `Goal` | Objectiu de la tasca |
| `Context` | Context dins del projecte |
| `Do not` | Què no està permès fer |
| `Acceptance criteria` | Criteris d'acceptació |
| `Tests` | Tests que ha de passar |

**Per què Markdown i no JSON?** Les tasques també es podrien desar en un sol fitxer JSON, amb un camp `status` per tasca. El Markdown és millor per descompondre: cada tasca porta el seu context en prosa, l'agent només obre el fitxer de la tasca que fa, i canviar `[ready]` per `[done]` en una línia de text no trenca res, mentre que una coma mal posada invalida tot un JSON. A més, són fitxers que una persona pot llegir i corregir, i queden versionats amb git. El JSON té sentit quan qui ha de llegir les tasques és un programa i no un agent.

---

## Demostració del docent · Sudoku amb tasques en Markdown

Objectiu: veure un Sudoku en HTML fet amb ATD, amb una tasca per fitxer.

> **Demostració.** Aquesta part i la de les comandes (més avall) les fa el docent, en un repositori seu de proves (`ia-03-sudoku`, nou i buit, amb el `.gitignore` de la sessió 01). Convé portar-lo preparat fins al pas 4 i fer en directe només el bucle. Els alumnes miren; després, a la T3, fan el mateix recorregut al seu projecte. Els prompts es deixen aquí per a qui vulgui repetir-ho pel seu compte.

Crea a GitHub un repositori nou i buit `ia-03-sudoku`, clona'l i obre-hi OpenCode, com a la sessió 01 (veure [Git sense comandes](01%20-%20Agents%20IA%20i%20OpenCode.md#17-git-sense-comandes)):

```bash
git clone https://github.com/<usuari>/ia-03-sudoku.git
cd ia-03-sudoku
opencode
```

Copia [`assets/prompt-sudoku.md`](assets/prompt-sudoku.md) a `prompts/` i revisa'l. Després executa aquests quatre prompts a OpenCode, **un per un**: espera que acabi cada un abans d'enganxar el següent.

**1 · Generar els tres prompts.**

```text
Llegeix @prompts/prompt-sudoku.md i genera els tres prompts a prompts/.
```

**2 · L'arnès.**

```text
Implementa la descripció de @prompts/prompt-sudoku-arnes.md
```

Escriu `/reload` perquè OpenCode carregui l'arnès: amb MAJ + TAB ha d'aparèixer l'agent orquestrador que s'acaba de crear.

**3 · Les tasques.**

```text
Implementa la descripció de @prompts/prompt-sudoku-tasques.md. Cada tasca de tasks/TXX-nom.md ha de seguir aquesta plantilla:
# TXX · Title
Depends on: —
## Goal
## Context
## Do not
## Acceptance criteria
## Tests
```

**4 · `AGENTS.md`.**

```text
Genera AGENTS.md per a aquest projecte a partir de l'arnès, PLAN.md i les tasques. Escriu-lo en anglès.
```

Revisa les tasques **abans** d'implementar-les: cada una té una sola responsabilitat? Es pot validar amb un test? Diu què no ha de fer? Les dependències de `PLAN.md` són correctes? Corregeix els fitxers a mà si cal: són teus.

> El prompt d'implementació (`prompt-sudoku-implementa.md`) no s'executa: la implementació la porta el bucle, a la demostració següent.

---

## Part B · Bucles agèntics

### 9. Què és un bucle

Un bucle agèntic és un sistema que repeteix aquests passos tot sol, fins que no queda feina:

1. Troba feina (a `PLAN.md`).
2. Invoca l'agent (amb la tasca de `tasks/`).
3. Verifica el resultat (`npm test` i els criteris d'acceptació).
4. Guarda l'estat (a `PLAN.md`).
5. Decideix el pas següent (continua o s'atura).

Entre parèntesis, com es fa cada pas a l'arnès del curs.

```mermaid
flowchart LR
  subgraph sense["Sense bucle: tu ets el bucle"]
    direction LR
    a1[Prompt] --> a2[Agent treballa] --> a3[S'atura] --> a4[Revises] --> a1
  end
  subgraph amb["Amb bucle: l'agent el tanca"]
    direction LR
    b1[Defineixes l'objectiu] --> b2[Agent treballa] --> b3{Avaluador}
    b3 -->|no| b2
    b3 -->|sí| b4[Fet]
  end
```

### 10. Necessito un bucle?

> Un bucle només val la pena si la tasca **es repeteix** i hi ha **verificació automàtica**.

Cal poder treure la revisió humana, amb tests o amb avaluacions fetes per subagents.

| Bons candidats | **No** haurien de ser bucles |
|---|---|
| Classificar nous clients en categories | Reescriure l'arquitectura |
| Classificar incidències | Autenticació / OAuth |
| Corregir bugs amb test de reproducció | Pagaments i cobraments |
| Implementar tasques petites amb criteris clars | Contrasenyes i xifratge |
| | Pujades a producció |

> Qualsevol tasca amb **responsabilitat humana** NO ha de ser un bucle.

### 11. Peces d'un bucle

| Peça | Exemples |
|---|---|
| Disparador | cron, GitHub Actions, PM2, scripts, un *watcher*, **una tasca programada amb `opencode run`** |
| Context i skills | `AGENTS.md`, `.agents/skills/*/SKILL.md`, `.agents/commands/*.md` |
| Subagents | `.agents/agents/*.md`, invocats amb `@agent` |
| Connectors | MCPs, tools pròpies |
| Estat | **`PLAN.md`**, `STATUS.md`, SQLite, RAG |
| Verificació | tests, build, linter, typecheck, validador propi, Playwright |
| Aïllament | `git worktree add ../project-task-123 -b task-123` (una carpeta i una branca per tasca) |

## Demostració del docent · Les comandes de tasca i de bucle

Al repositori de la demostració, `ia-03-sudoku`. Primer, la comanda que fa **una** tasca: és la mateixa `/next-task` de la sessió 02, adaptada als agents d'aquest projecte. Executa aquest prompt a OpenCode dins del projecte:

```text
Crea l'arxiu .agents/commands/next-task.md amb exactament aquest contingut. Si l'agent orquestrador de .agents/agents/ no es diu orchestrator, posa el seu nom a la línia agent:. Després, afegeix a les permissions de l'orquestrador només el que li cal per a aquesta comanda, una regla per a cada cosa: edit sobre PLAN.md, i shell per a "git status *", "git diff *", "git log *", "git add *" i "git commit *".
---
description: Implement and validate the highest-priority [ready] task in PLAN.md. One task only.
agent: orchestrator
---
# /next-task — one task

Use the agents defined in .agents/agents/.
1. Read PLAN.md. If a task is N:[in progress] or N:[in review] from an interrupted run, set it back to N:[ready]. Pick the N:[ready] task with the lowest N. If there is none, report it and stop.
2. Change its status to N:[in progress] in PLAN.md and read only its file in tasks/.
3. Delegate the implementation to the implementation subagent. Respect the "Do not" section of the task.
4. Change the status to N:[in review] and delegate the validation to the test and review subagents: npm test (all tests, not only the new ones) and every acceptance criterion.
5. If the validation passes, set the status to N:[done], move to N:[ready] every N:[backlog] task whose dependencies are now all done, and make one commit "TXX: <title>".
6. If the validation fails, set the status back to N:[ready], write the reason on the line below the task in PLAN.md, do not commit, and stop.
Only the orchestrator edits PLAN.md. Never work on more than one task.
The orchestrator makes the commit itself. Its only shell commands are git status, git diff, git log, git add and git commit: run them one at a time, never chained with && or ;.
```

Escriu `/reload` perquè OpenCode carregui la comanda. Prova `/next-task` un cop i revisa el diff i `PLAN.md`. Després, el bucle:

```text
Crea l'arxiu .agents/commands/run-tasks.md amb exactament aquest contingut, i a la línia agent: posa el mateix agent que a next-task.md:
---
description: Run the /next-task workflow in a loop until no [ready] task is left, a task fails or the limit is reached.
agent: orchestrator
---
# /run-tasks — task loop

Read .agents/commands/next-task.md and follow its steps once per cycle. Do not change or duplicate its rules.
- Process only one task per cycle. Never work on more than one task at a time.
- Re-read PLAN.md before and after every cycle.
- Stop when there are no [ready] tasks, as soon as a cycle fails, or after $ARGUMENTS completed tasks (10 if no number is given).
- At the end, print a summary: tasks done in this run, the task that failed (if any) and what is left.
```

A la demostració, després d'un `/reload` perquè OpenCode carregui la comanda, s'executa `/run-tasks 3` (tres tasques com a màxim) i se segueixen `PLAN.md` i `git log` mentre treballa.

Quan el bucle s'atura, se serveix el projecte des de `ia-03-sudoku` per veure què hi ha fet fins ara:

```bash
npx serve .
```

I s'obre `http://localhost:3000`. Cal un servidor perquè, si el Sudoku fa servir mòduls de JavaScript, obrir l'HTML directament des del disc (`file://`) no funciona. El pla sol tenir vint tasques o més: amb tres, potser encara no es veu res. Per acabar el joc es torna a executar `/run-tasks` (deu tasques cada vegada, si no s'hi posa cap número) fins que no en queden de `[ready]`; després de cada tasca nova n'hi ha prou amb recarregar la pàgina. Quan arribem a la sessió 05, el mateix servidor el farà servir Playwright.

A la T3 cada alumne ja té `/next-task`, de la T2: hi afegeix `/run-tasks` i executa el bucle amb les seves tasques.

> El límit de tasques i l'aturada en cas d'error són fonamentals: un bucle sense límits pot gastar molts tokens o fer molts canvis incorrectes.

### Abans de deixar-lo sol

Un bucle encadena moltes accions sense que les revisis una per una: els permisos de cada agent i subagent són la xarxa de seguretat (veure [Agents](02%20-%20Harness%20Engineering.md#4-agents-agentsagents), a la sessió 02). A l'arnès de la T2:

| Agent | Què pot fer | Què no pot fer |
|---|---|---|
| `orchestrator` | Editar `PLAN.md` i cinc ordres de `git` | Editar el codi |
| `programmer` | Implementar la tasca | Tocar `PLAN.md` ni `tasks/` |
| `reviewer` | Executar `npm test` | Editar res |

- Permet només el que la tasca necessita, amb una regla per a cada cosa.
- Un permís en `ask` fa que OpenCode demani confirmació: si no hi ets, el bucle es queda esperant.
- Sempre amb límit de tasques i aturada si falla.

---

## Part C · Donar continuïtat a la feina

### 12. Tasques programades

> **A classe** aquesta part només s'explica. Fer els quatre passos és una ampliació opcional de la T3, a `lliuraments`; també els pots provar a `ia-03-sudoku`.

Una tasca programada és un **disparador** per als bucles: el programador del sistema operatiu (`launchd` a macOS, `cron` o `systemd` a Linux, el Programador de tasques a Windows) executa `opencode run` a una hora concreta. `opencode run` envia un sol prompt sense obrir la interfície i acaba quan l'agent ha acabat. S'executa a la carpeta del projecte, amb el seu `opencode.json`, els seus agents i els seus MCPs.

> Amb OpenCode 1 es feia amb el plugin [OpenCode Scheduler](https://github.com/different-ai/opencode-scheduler). La darrera versió publicada (1.3.0) és un plugin d'OpenCode 1, i els plugins d'OpenCode 1 **no s'executen a OpenCode 2**: OpenCode no el pot carregar. Mentre no se'n publiqui una versió per a OpenCode 2, l'agent programa la tasca directament al sistema operatiu.

**1 · El prompt que s'executarà.** Dins d'`ia-03-sudoku`:

```text
Crea l'arxiu prompts/resum-diari.md amb exactament aquest contingut:
# Daily summary
You run unattended: nobody can answer questions or approve permissions.
1. Read PLAN.md and the git log of the last 24 hours.
2. Run npm test.
3. Overwrite STATUS.md with: tasks done today, tasks still pending, the task that failed (if any) and the test result.
Do not modify any other file.
```

**2 · L'script que el llança.** El programador del sistema no carrega la configuració del terminal (ni el `PATH` ni les variables d'entorn), per això l'script fa servir rutes absolutes:

```text
Crea l'script scripts/resum-diari.sh (a Windows, scripts/resum-diari.ps1). L'script ha d'entrar a la carpeta d'aquest projecte amb la seva ruta absoluta i executar, amb la ruta absoluta de l'executable opencode:
opencode run --file prompts/resum-diari.md "Follow the instructions in the attached file."
Ha d'afegir la data, la sortida i els errors a logs/resum-diari.log. Afegeix logs/ al .gitignore. No l'executis.
```

**3 · Programar-lo.** Digues explícitament que és una tasca **programada**; si no, l'agent pot executar les instruccions en aquell moment:

```text
Programa scripts/resum-diari.sh perquè el sistema operatiu l'executi cada dia a les 21:00 amb el nom resum-diari (launchd a macOS, cron a Linux, Programador de tasques a Windows). No l'executis ara. Digues-me on l'has registrat i com es desactiva.
```

**4 · Comprovar-ho sense esperar fins a les 21:00.** Al terminal, des d'`ia-03-sudoku`, executa l'script (`bash scripts/resum-diari.sh`, o `powershell -File scripts\resum-diari.ps1` a Windows). Quan acabi (uns minuts), comprova que s'ha creat `STATUS.md` i llegeix el final de `logs/resum-diari.log` (`tail -n 20 logs/resum-diari.log`). Si hi surt `permission requested: … auto-rejecting`, el projecte té `ask` per a aquella eina: mira la primera recomanació de sota.

Recomanacions:

- Les tasques programades **no poden preguntar**: `opencode run` rebutja qualsevol petició de permís i ho escriu al log (`permission requested: … auto-rejecting`). Si el projecte té `ask` per a `npm test` o per editar fitxers, la tasca no ho podrà fer. `opencode run --auto` aprova tot el que no està denegat: no el facis servir en tasques programades. És millor permetre a `opencode.json` només el que la tasca necessita.
- Les claus han d'arribar a OpenCode sense el terminal: amb la carpeta `.secrets/` (sessió 01) funciona, perquè `{file:…}` es llegeix des de la carpeta del projecte.
- L'ordinador ha d'estar engegat a l'hora programada.
- Millor un projecte dedicat a cada tasca programada, amb el seu propi arnès (`.agents/agents`).
- Guarda els prompts programats en una carpeta:

```text
prompts/
├── resum-diari.md
├── manteniment-setmanal.md
└── arregla-bugs.md
```

---

### 13. Continuar més tard

Prompts útils per guardar l'estat **fora de la conversa**:

| Situació | Prompt |
|---|---|
| Continuar una tasca més tard | «Atura't, però abans crea `RESUME.md` amb l'estat actual: què està acabat, què falta, decisions preses, errors coneguts i quin hauria de ser el pas següent.» |
| Passar la feina a un altre agent | «Crea `HANDOFF.md` amb només la informació necessària perquè un altre agent pugui continuar des d'una conversa nova sense tornar a investigar el projecte.» |
| Guardar decisions | «Actualitza `DECISIONS.md` amb les decisions tècniques d'avui i una frase explicant-ne el motiu.» |
| Deixar el projecte segur | «Abans d'acabar, comprova que compila, executa els tests i escriu a `STATUS.md` què funciona i què no.» |
| Evitar repetir investigació | «Crea `FINDINGS.md` amb el que ja has comprovat, incloses les hipòtesis descartades.» |

### 14. Altres usos dels agents

Tot el que hem vist fins ara (`AGENTS.md`, skills, comandes, tasques en Markdown, verificació i fitxers d'estat) serveix igual quan la feina no és programar. Canvia el contingut de l'arnès, no la manera de treballar:

| Àmbit | Què fa l'agent | Què canvia a l'arnès |
|---|---|---|
| Gestió administrativa | Actes, informes i respostes a tràmits, a partir de documents i fulls de càlcul | `AGENTS.md` amb la normativa i les plantilles; una skill per tipus de document |
| Investigació científica | Llegir articles, analitzar dades i redactar resultats | `FINDINGS.md` amb les fonts i les hipòtesis descartades; un agent revisor comprova que cada cita existeix |
| Decisions comercials | Comparar ofertes, resumir vendes i preparar propostes | Dades amb accés de només lectura; l'agent proposa i una persona decideix |
| Docència | Material, rúbriques i correcció amb criteris | Les rúbriques com a skill; una llista de comprovació en lloc de tests |

El que tenen en comú és la **verificació**. On en programació hi ha tests, aquí hi ha una llista de comprovació, un agent revisor o una persona. Sense verificació, l'agent no hauria de treballar sol.

## Tasca de la sessió · Projecte «Lliuraments» (T3)

L'enunciat de la T3 és a [enunciats/03 - Tasca T3.md](../enunciats/03%20-%20Tasca%20T3.md).

## Resum

- Objectiu → arnès → tasques atòmiques → implementació validada.
- Cada tasca, en un fitxer Markdown (`tasks/T*.md`) amb el seu context, i l'ordre i l'estat només a `PLAN.md`.
- Planificar i implementar per separat; l'estat fora de la conversa, a `PLAN.md`.
- Un bucle només si la tasca es repeteix i es pot validar automàticament; mai per a tasques amb responsabilitat humana.
- `/run-tasks` fa una sola tasca per cicle, s'atura si falla i té un límit; una tasca que falla torna a `[ready]` amb el motiu.
- Una tasca programada (programador del sistema + `opencode run`) n'és el disparador: s'ha de demanar explícitament que la programi, i la tasca no pot fer preguntes.
