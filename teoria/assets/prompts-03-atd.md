# Prompts · Sessió 03 · ATD i treball autònom

Prompts de [03 - ATD i treball autònom](../03%20-%20ATD%20i%20treball%20autònom.md), en ordre i preparats per copiar i enganxar.

**Com fer-los servir**

- Els blocs `text` van a **OpenCode**, obert dins la carpeta del repositori on treballes. Els blocs `bash` van al **terminal**.
- Enganxa **un prompt cada vegada** i revisa el resultat abans del següent.
- Després de crear o canviar agents, comandes o skills, escriu `/reload` a OpenCode perquè els carregui. Sortir i tornar a entrar no n'hi ha prou: el servidor d'OpenCode continua en marxa.

---

## Demostració del docent · Repositori `ia-03-sudoku`

### Pas 0 · Repositori nou i `.gitignore`

Crea a GitHub un repositori nou i buit `ia-03-sudoku`, clona'l i obre-hi OpenCode, com a la sessió 01. No es clona cap projecte fet: tot el que hi haurà ho genera OpenCode amb aquests prompts.

```bash
git clone https://github.com/<usuari>/ia-03-sudoku.git
cd ia-03-sudoku
opencode
```

El mateix `.gitignore` de la sessió 01:

```text
Crea un .gitignore per a aquest projecte que ignori .secrets/, keys.env, *.env, node_modules/ i .DS_Store. Després fes-ne commit amb el missatge "chore: add .gitignore" i fes push.
```

Copia `teoria/assets/prompt-sudoku.md`, del repositori del curs, a `prompts/prompt-sudoku.md` del repositori nou i revisa'l.

### Pas 1 · Generar els tres prompts

```text
Llegeix @prompts/prompt-sudoku.md i genera els tres prompts a prompts/.
```

### Pas 2 · L'arnès

```text
Implementa la descripció de @prompts/prompt-sudoku-arnes.md
```

Escriu `/reload` perquè OpenCode carregui l'arnès. **Comprova-ho:** amb MAJ + TAB ha d'aparèixer l'agent orquestrador que s'acaba de crear.

### Pas 3 · Les tasques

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

### Pas 4 · `AGENTS.md`

```text
Genera AGENTS.md per a aquest projecte a partir de l'arnès, PLAN.md i les tasques. Escriu-lo en anglès.
```

**Comprova-ho:** cada tasca té una sola responsabilitat, un test, una secció «Do not», i les dependències de `PLAN.md` són correctes. Corregeix a mà el que calgui.

---

## Demostració del docent · `/next-task` i `/run-tasks`

### Pas 5 · Comanda `/next-task`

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

Escriu `/reload` perquè OpenCode carregui la comanda i executa `/next-task` una vegada. **Comprova-ho:** el diff, el commit i `PLAN.md`.

### Pas 6 · Comanda `/run-tasks`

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

Escriu `/reload` perquè OpenCode carregui la comanda i executa `/run-tasks 3`. Mentre treballa, segueix `PLAN.md` i `git log`.

### Pas 7 · Veure el resultat (terminal)

Quan el bucle s'aturi, des de `ia-03-sudoku`:

```bash
npx serve .
```

Obre `http://localhost:3000` per veure què hi ha fet fins ara. El pla sol tenir vint tasques o més: amb tres, potser encara no es veu res. Per acabar el joc, torna a executar `/run-tasks` (deu tasques cada vegada, si no hi poses cap número) fins que no en quedin de `[ready]`. Cal un servidor perquè, si el Sudoku fa servir mòduls de JavaScript, obrir l'HTML directament des del disc (`file://`) no funciona. Després de cada tasca nova n'hi ha prou amb recarregar la pàgina.

---

## Tasca T3 · Projecte «Lliuraments»

La T3 és la pràctica de la sessió: les tasques que falten del pla, la comanda `/run-tasks` i el bucle que acaba l'aplicació, tot al repositori `lliuraments`. Tots els prompts són a l'enunciat, en ordre i a punt per copiar.

👉 [enunciats/03 - Tasca T3.md](../../enunciats/03%20-%20Tasca%20T3.md)
