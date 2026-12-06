# T2 · Projecte «Lliuraments»

> Enunciat de la tasca de la sessió 02, que és també la pràctica de la sessió. La teoria és a [02 - Harness Engineering](../teoria/02%20-%20Harness%20Engineering.md): els enllaços «veure …» d'aquest enunciat porten a l'apartat corresponent d'aquests apunts.

**Objectiu:** muntar de zero l'arnès SDD del projecte, peça a peça, i fer-li implementar i validar la primera funcionalitat.

**Repositori:** `lliuraments`, el mateix de la T1. Tot el que demana la tasca es crea allà.

**Temps:** 1 h 55 min a classe, en dos blocs. Primer bloc (passos 1–7, uns 80 min): l'arnès, amb la validació i la documentació. Segon bloc (passos 8–10, uns 35 min): les tasques, una execució i el lliurament.

Aquest arnès és el del projecte del curs: **les tasques següents el faran créixer** (la T3, la T5 i la T8 el fan servir), de manera que ha de quedar complet.

> **L'aplicació queda a mitges, i és expressament.** En aquesta tasca es munta l'arnès i es comprova que funciona fent **una sola tasca**, la T01. En acabar, l'aplicació s'engega i mostra la taula d'alumnes i pràctiques, però encara no es pot editar: la T02 i la T03, que surten del teu pla, queden pendents a `PLAN.md`. No és feina que t'hagis deixat: a la sessió 03 veurem els **bucles agèntics**, i a la T3 serà l'agent qui acabi l'aplicació tot sol, tasca a tasca, mentre tu el supervises.

> **Com fer servir els prompts.** Obre OpenCode a l'arrel del projecte: `cd lliuraments` i `opencode`. Els blocs `text` són prompts: s'enganxen a OpenCode, amb l'agent **`build`**, un cada vegada i en ordre. Els blocs `bash` i `powershell` van al terminal. Fes la comprovació de cada pas abans de passar al següent.

## Punt de partida

La T2 continua el que vas deixar a la T1. Comprova que a l'arrel de `lliuraments` hi ha:

| Arxiu | Per a què el fa servir la T2 |
|---|---|
| `opencode.json` | La regla que demana confirmació abans del `git push` |
| `.gitignore` | Evita pujar claus i `node_modules/` |
| `PLAN.md` | El pla del projecte: l'arnès el llegeix per saber què es construeix |
| `data/lliuraments.json` | Les dades que el servidor llegeix i desa |

Si en falta algun, acaba primer la [T1](01%20-%20Tasca%20T1.md).

Obre `PLAN.md` i comprova que té una **llista numerada de funcionalitats**, en l'ordre en què s'han de construir: les tasques sortiran d'aquesta llista. Si no la té, demana-la amb aquest prompt abans de continuar:

```text
Afegeix a PLAN.md una llista numerada de sis funcionalitats petites, en l'ordre en què s'han de construir. Cada funcionalitat és una frase que diu què podrà veure o fer el docent quan estigui acabada; la primera només engega el servidor i mostra la taula, sense poder editar res. No canviïs la resta de PLAN.md ni implementis res.
```

## Abans de començar: Node, `package.json` i les proves

L'arnès valida cada tasca amb **proves automàtiques**. No cal saber programar-les: les escriu l'agent `programmer` i les executa l'agent `reviewer`. Tu només has d'entendre què són aquestes tres peces, perquè sortiran als prompts i als informes.

| Peça | Què és | Què en fem aquí |
|---|---|---|
| **Node.js** | Un programa que executa JavaScript fora del navegador, des del terminal | Executar les proves i el servidor de l'aplicació (`server.js`). La pàgina continua sent HTML, CSS i JavaScript de navegador |
| **`package.json`** | La fitxa d'un projecte JavaScript: nom, dependències i ordres amb nom (*scripts*) | Hi definim dues ordres, `test` i `start`. No hi ha cap dependència ni cal instal·lar res |
| **`npm test`** | L'ordre que executa l'script `test` del `package.json` | Aquí vol dir `node --test`: Node busca els arxius de proves (`tests/*.test.mjs`) i els executa |
| **`npm start`** | L'ordre que executa l'script `start` | Aquí vol dir `node server.js`: engega l'aplicació a `http://localhost:3000`. Es para amb CTRL + C |

Una **prova** és un tros de codi petit que crida una funció amb unes dades conegudes i comprova el resultat. Per exemple: «si la data de lliurament és posterior a la data límit, `isLate` ha de tornar `true`». El resultat de `npm test` és una llista de proves i un resum al final. Aquesta mostra està resumida:

```text
✔ isLate returns true when the delivery is after the due date
✔ isLate returns false when the delivery is on the due date
ℹ tests 2
ℹ pass 2
ℹ fail 0
```

Si totes passen, es diu que els tests estan **en verd**. Per això el `reviewer` no es limita a llegir el codi: executa `npm test` i només accepta la tasca si no hi ha cap `fail`.

Comprova que tens Node instal·lat (versió 24 o superior):

```bash
node --version
```

Si l'ordre no existeix, instal·la'l des de <https://nodejs.org> abans de continuar.

## Pas 1 · La carpeta de l'arnès i l'enllaç (terminal)

OpenCode busca els agents i les comandes a `.opencode/`. L'arnès viu a `.agents/` i `.opencode` n'és un enllaç.

```bash
mkdir -p .agents && ln -s .agents .opencode
```

```powershell
New-Item -ItemType Directory -Force .agents; cmd /c mklink /D .opencode .agents
```

**Comprova-ho:** `ls -l` (o `Get-Item .opencode`) mostra `.opencode -> .agents`.

## Pas 2 · Estructura

Amb OpenCode obert a l'arrel del projecte `lliuraments`, executa aquest prompt:

```text
Aquest repositori és el projecte "Lliuraments", descrit a PLAN.md, i encara no té cap arnès d'OpenCode. La carpeta .agents ja existeix i .opencode n'és un enllaç simbòlic: escriu sempre a .agents/, mai a .opencode/.
Crea aquestes carpetes buides, cadascuna amb un fitxer .gitkeep perquè git les conservi:
./.agents/agents
./.agents/commands
./.agents/skills
./tasks
./webs
./tests
No creïs cap altre fitxer.
```

**Comprova-ho:** hi ha les sis carpetes i `.opencode` continua apuntant a `.agents`.

## Pas 3 · Agents

Tres rols (veure [Agents](../teoria/02%20-%20Harness%20Engineering.md#4-agents-agentsagents)): un agent primari que coordina i dos subagents, cadascun amb els permisos justos.

La **capçalera** de cada agent es dona escrita, perquè els permisos són la part que no pot fallar: guanya l'última regla que coincideix, i per això primer es denega tot i després es permet només el que cal (veure [Agents](../teoria/02%20-%20Harness%20Engineering.md#4-agents-agentsagents)). El **cos**, que són les instruccions del rol, l'escriu l'agent a partir de la teva descripció. Fixa't que la capçalera ja preveu el que vindrà als passos 5 i 6: les skills i `npm test`.

Amb OpenCode obert a l'arrel del projecte `lliuraments`, executa aquest prompt:

```text
Crea tres agents per treballar amb Spec Driven Development. Les tasques seran fitxers Markdown a tasks/, un per tasca, amb els seus criteris d'acceptació; l'ordre i l'estat de cada tasca seran a la secció "## Tasks" de PLAN.md. Encara no existeixen i no les has de crear ara.
Cada fitxer té dues parts. La capçalera, que has de copiar exactament com te la dono, sense afegir-hi ni treure'n cap regla. I el cos, a sota, que has d'escriure tu en anglès a partir de la descripció.

Fitxer .agents/agents/orchestrator.md. Capçalera:
---
description: Coordinates one task at a time. Picks the first ready task in PLAN.md, delegates it to the programmer and the reviewer, and marks it done only when every acceptance criterion passes.
mode: primary
permissions:
  - action: "*"
    resource: "*"
    effect: deny
  - action: read
    resource: "*"
    effect: allow
  - action: grep
    resource: "*"
    effect: allow
  - action: glob
    resource: "*"
    effect: allow
  - action: edit
    resource: "PLAN.md"
    effect: allow
  - action: subagent
    resource: "programmer"
    effect: allow
  - action: subagent
    resource: "reviewer"
    effect: allow
  - action: shell
    resource: "git status *"
    effect: allow
  - action: shell
    resource: "git diff *"
    effect: allow
  - action: shell
    resource: "git log *"
    effect: allow
  - action: shell
    resource: "git add *"
    effect: allow
  - action: shell
    resource: "git commit *"
    effect: allow
---
Cos: llegeix la secció "## Tasks" de PLAN.md, tria la primera tasca [ready], demana al programmer que la implementi, demana al reviewer que la verifiqui i només la marca com a feta quan es compleixen tots els criteris d'acceptació. No escriu codi: l'únic fitxer que edita és PLAN.md, i només la secció "## Tasks". Quan una tasca queda feta, en fa ell mateix el commit.

Fitxer .agents/agents/programmer.md. Capçalera:
---
description: Implements exactly one task with small, dependency-free changes and reports the files it changed.
mode: subagent
permissions:
  - action: "*"
    resource: "*"
    effect: deny
  - action: read
    resource: "*"
    effect: allow
  - action: grep
    resource: "*"
    effect: allow
  - action: glob
    resource: "*"
    effect: allow
  - action: edit
    resource: "*"
    effect: allow
  - action: edit
    resource: "PLAN.md"
    effect: deny
  - action: edit
    resource: "tasks/*"
    effect: deny
  - action: shell
    resource: "npm test *"
    effect: allow
  - action: skill
    resource: "project-design"
    effect: allow
---
Cos: implementa només la tasca actual, amb canvis petits i sense dependències, i informa dels fitxers que ha canviat. Escriu sempre en anglès el codi, els comentaris i els noms de fitxers, funcions i variables, encara que la tasca estigui escrita en català; només el text que veu l'usuari a la web és en català.

Fitxer .agents/agents/reviewer.md. Capçalera:
---
description: Reviews the files changed by one task, checks every acceptance criterion and runs the tests. Never edits files.
mode: subagent
permissions:
  - action: "*"
    resource: "*"
    effect: deny
  - action: read
    resource: "*"
    effect: allow
  - action: grep
    resource: "*"
    effect: allow
  - action: glob
    resource: "*"
    effect: allow
  - action: shell
    resource: "npm test *"
    effect: allow
  - action: skill
    resource: "code-review"
    effect: allow
---
Cos: revisa els fitxers canviats, verifica cada criteri d'acceptació, comprova que el que ja funcionava continua funcionant i l'accessibilitat bàsica, i diu si la tasca es pot marcar com a feta. No edita cap fitxer ni executa npm start.

Encara no implementis la web. Crea només els tres agents.
```

**Comprova-ho:** hi ha els tres arxius a `.agents/agents/`; les capçaleres són les del prompt, sense cap regla de més ni de menys; l'`orchestrator` és `mode: primary`, només pot editar `PLAN.md` i de `shell` només té cinc ordres de `git`; el `programmer` no pot tocar `PLAN.md` ni `tasks/`; i el `reviewer` no té cap regla que li permeti `edit`. Llegeix el cos de cada agent: diu el que li has demanat?

## Pas 4 · La comanda `/next-task`

Una comanda és un prompt desat (veure [Commands](../teoria/02%20-%20Harness%20Engineering.md#6-commands-agentscommands)). Aquesta posa en marxa l'equip per fer **una** tasca i en desa l'estat a `PLAN.md`. El text es dona escrit, perquè és el procediment que tot l'arnès ha de seguir.

Cada tasca passa per aquests estats, sempre amb el número de prioritat al davant:

| Estat | Què vol dir |
|---|---|
| `N:[backlog]` | Definida, però depèn d'una altra que encara no està feta |
| `N:[ready]` | Es pot començar |
| `N:[in progress]` | El `programmer` hi està treballant |
| `N:[in review]` | El `reviewer` l'està validant |
| `N:[done]` | Validada i amb el seu commit |

Amb OpenCode obert a l'arrel del projecte `lliuraments`, executa aquest prompt:

```text
Crea l'arxiu .agents/commands/next-task.md amb exactament aquest contingut:
---
description: Implement and validate the highest-priority [ready] task in PLAN.md. One task only.
agent: orchestrator
---
# /next-task — one task

Use the agents defined in .agents/agents/: orchestrator, programmer and reviewer.
1. Read the "## Tasks" section of PLAN.md. If a task is N:[in progress] or N:[in review] from an interrupted run, set it back to N:[ready]. Pick the N:[ready] task with the lowest N. If there is none, report it and stop.
2. Change its status to N:[in progress] in PLAN.md and read only its file in tasks/.
3. Delegate the implementation to the programmer. Respect the "Do not" section of the task.
4. Change the status to N:[in review] and delegate the validation to the reviewer: npm test (all tests, not only the new ones) and every acceptance criterion.
5. If the validation passes, set the status to N:[done], move to N:[ready] every N:[backlog] task whose dependencies are now all done, and make one commit "TXX: <title>".
6. If the validation fails, set the status back to N:[ready], write the reason on the line below the task in PLAN.md, do not commit, and stop.
Only the orchestrator edits PLAN.md, and only its "## Tasks" section. Never work on more than one task: after this task, always stop and write the report, even if other tasks are ready.
The orchestrator makes the commit itself. Its only shell commands are git status, git diff, git log, git add and git commit: run them one at a time, never chained with && or ;.

No creïs cap altre fitxer ni implementis cap tasca del projecte.
```

**Comprova-ho:** `.agents/commands/next-task.md` té `description` i `agent: orchestrator` a la capçalera, i el text és el del prompt.

## Pas 5 · Skills

Les skills donen experiència en un camp (veure [Skills](../teoria/02%20-%20Harness%20Engineering.md#5-skills-agentsskills)): una per revisar i una per dissenyar. Aquí és on es decideix si el resultat semblarà un prototip o un producte acabat: l'agent no endevina el nivell de qualitat que vols, l'has d'escriure. Per això la skill de disseny no diu «fes-ho bonic», sinó regles concretes que el reviewer pot comprovar.

Amb OpenCode obert a l'arrel del projecte `lliuraments`, executa aquest prompt:

```text
Crea dues skills, cadascuna amb name (igual que el nom de la carpeta) i description (de què tracta i quan s'ha de fer servir) a la capçalera:
- .agents/skills/code-review/SKILL.md: per revisar canvis en aquesta aplicació, feta amb HTML, CSS i JavaScript i un servidor de Node, tot sense dependències. Ha de comprovar, en aquest ordre: els criteris d'acceptació de la tasca actual; que les funcionalitats existents no s'han trencat; que la pàgina obté i desa les dades només a través de l'API del servidor i no en porta cap d'escrita al codi; que el servidor valida tot el que rep, respon amb el codi HTTP correcte i mai serveix fitxers de fora de webs/; que el text que ve de les dades s'insereix a la pàgina amb textContent i mai amb innerHTML; que la pàgina compleix les regles de la skill project-design; i que el codi és senzill i llegible, sense codi mort ni console.log. Ha d'evitar refactoritzacions grans i preferir correccions petites i concretes.
- .agents/skills/project-design/SKILL.md: per al disseny de les pàgines, que han de semblar un producte acabat i no un prototip. Ha de recollir aquestes regles, totes:
  - Estructura: HTML semàntic, amb un header amb el nom de l'aplicació en un h1, un main, una section amb el seu h2 per a cada bloc i un footer. L'element html porta lang="ca", i el head, meta charset, meta viewport i un title descriptiu.
  - Estils: tots a webs/styles.css, sense cap atribut style a l'HTML ni estils posats des de JavaScript. Els colors, els espaiats i els radis es defineixen un sol cop com a variables CSS a :root. Una sola família de lletra, la del sistema, amb una mida base de 16px o més. El contingut va centrat, amb una amplada màxima de 1280px, i cada bloc és una targeta amb fons blanc, vora suau i cantonades arrodonides sobre un fons de pàgina gris clar.
  - Taules: capçalera amb th i scope="col", el nom de cada fila en un th amb scope="row", files separades per una línia fina i espai suficient a les cel·les. Cada cel·la de dades porta un atribut data-label amb el títol de la seva columna, que es fa servir al mòbil.
  - Estats: es mostren com a etiquetes (badges) amb el text i un color de fons suau: verd per a Lliurat, ambre per a Tard i gris per a Pendent. El color no pot ser mai l'única pista: el text hi és sempre.
  - Densitat (a partir de 700px d'amplada): la taula principal és la peça central de la pàgina i ha de ser compacta. Cada fila té una sola línia de contingut i no passa de 56px d'alçada: dins d'una cel·la, l'estat i la data van de costat, mai l'un sota l'altre, i la data és un text petit. Les accions (Edita, Esborra) són botons petits, només de text, sense fons ni vora. A la fila d'un alumne van al costat del nom, a la mateixa línia. La capçalera d'una pràctica és estreta: la columna té una amplada màxima de 200px (max-width), el títol hi pot ocupar dues línies (white-space: normal) i, a sota, en una línia de text petit, van la data, els dies i les accions. La columna del nom de l'alumne no fa més de 280px. Així, amb tres pràctiques i les columnes de resum, tota la taula hi cap sense desplaçament horitzontal en una finestra de 1280px. La primera columna queda fixa (position: sticky) quan la taula es desplaça horitzontalment.
  - Ordre de la pàgina: primer la taula i, al final, els formularis per afegir elements.
  - Controls: tot el que es pot clicar és un element button amb text visible, i tot camp de formulari té el seu label. Els botons que esborren es distingeixen dels altres. Cada acció dona resposta visible: la taula s'actualitza i, si falla, surt un missatge.
  - Accessibilitat: contrast de text AA, focus visible als elements interactius i res que depengui només del ratolí.
  - Mòbil (per sota de 700px d'amplada): la taula principal deixa de ser una graella i passa a ser una targeta per alumne, només amb CSS, dins d'una media query (max-width: 699px) i sense canviar l'HTML. La taula, el tbody, les files i les cel·les passen a display: block. Cada fila del tbody és una targeta amb vora, radi i marge. La cel·la del nom ocupa tota l'amplada, a dalt de la targeta, amb el nom sencer i llegible (mai tallat ni amagat) i les seves accions a sota o al costat; aquí no és sticky. Cada cel·la de dades és una línia de la targeta: a l'esquerra, el títol de la columna, tret de data-label amb ::before i content: attr(data-label); a la dreta, el contingut de la cel·la. L'etiqueta ocupa com a mínim la meitat de l'amplada de la línia i no es parteix a mitja paraula (sense word-break: break-all). La capçalera de la taula també es veu: cada th de pràctica és un bloc amb el títol, la data i les accions, un sota l'altre, abans de les targetes. Els altres th de la capçalera, que són el de la cantonada i els de les columnes de resum, s'amaguen: al mòbil només es veuen els de pràctica. La fila del peu es mostra com una targeta més. La pàgina no té mai scroll horitzontal, a cap amplada a partir de 360px: cap element fa més ample que la pantalla.
  - Responsive: s'ha de veure bé des de 360px d'amplada fins a l'escriptori.
  - Missatges: mentre es carreguen les dades, quan no es poden carregar o desar i quan una llista és buida, la pàgina mostra un missatge clar en català.
Després, actualitza els agents perquè sàpiguen quina skill han de carregar: el programmer, project-design quan toca HTML o CSS; el reviewer, code-review sempre. El permís per carregar-les ja és a la capçalera de cada agent: no toquis les capçaleres, canvia només el cos.
Escriu en anglès el contingut dels fitxers que creïs. Els noms de fitxers, carpetes, funcions i variables, i les claus JSON, també en anglès.
No creïs cap altra skill i no implementis cap tasca del projecte.
```

**Comprova-ho:** cada `SKILL.md` té `name` i `description`; el cos de `programmer.md` i de `reviewer.md` anomena la seva skill, i les capçaleres no han canviat.

## Pas 6 · Validació

**Revisar no és validar.** Sense proves, el reviewer només pot *revisar* el codi: llegir-lo i dir si és coherent. No el pot *validar*. Per això, abans de crear les tasques, l'arnès es prepara perquè cada tasca es pugui comprovar amb proves automàtiques: la lògica de l'app són funcions pures, les proves s'executen amb `npm test`, i una tasca només és `done` si passen.

Amb OpenCode obert a l'arrel del projecte `lliuraments`, executa aquest prompt:

```text
Prepara l'arnès perquè cada tasca es pugui validar, no només revisar:
- Afegeix un package.json mínim sense dependències, amb "type": "module" i dos scripts: "test": "node --test" i "start": "node server.js".
- Estructura de l'aplicació: el servidor és server.js, a l'arrel, i només fa servir mòduls de Node (node:http, node:fs, node:path…). Tota la web va a la carpeta webs/: la pàgina és webs/index.html, amb els estils a webs/styles.css, el codi del DOM a webs/main.js i la lògica a webs/lliuraments.js. Les dades són a data/lliuraments.json. No s'ha de crear cap fitxer de la web a l'arrel del repositori.
- L'aplicació s'engega amb npm start i s'obre a http://localhost:3000. El servidor serveix els fitxers de webs/ i una API JSON sota /api. La pàgina obté les dades de GET /api/data amb fetch i l'opció cache: "no-store", i tots els canvis els desa cridant l'API: mai llegeix el fitxer JSON directament ni porta cap dada escrita al codi o a l'HTML. Si PLAN.md diu una altra cosa, corregeix-ho.
- server.js exporta createServer(dataFile), que retorna el servidor sense posar-lo a escoltar; només escolta, al port de la variable d'entorn PORT o al 3000 i amb data/lliuraments.json, quan s'executa directament. Així les proves el poden engegar amb unes dades de prova.
- Regles del servidor: llegeix el fitxer de dades a cada petició i el desa a cada canvi (primer en un fitxer temporal, que després reanomena), sense guardar-ne cap còpia en memòria. Tota escriptura correcta respon amb un 200 i les dades senceres actualitzades. Una dada no vàlida o un JSON mal format rep un 400, i una ruta o un id que no existeix, un 404, sempre amb el cos { "error": "missatge" } i sense canviar res. No accepta cossos de més de 100 kB ni serveix cap fitxer de fora de webs/.
- Cada tasca que afegeix una funcionalitat l'ha de fer visible a la pàgina, no només a les proves. Després de cada canvi, la pàgina es torna a dibuixar amb les dades que respon el servidor, sense recarregar-se. Si el servidor no respon o retorna un error, mostra un missatge visible en lloc de quedar-se en blanc.
- El text que veu l'usuari a la pàgina és en català. Els estats d'un lliurament es mostren sempre amb aquestes paraules: Lliurat, Tard i Pendent.
- Les dates es mostren a la pàgina amb el format DD/MM/AAAA (per exemple, 05/03/2026), encara que al JSON siguin AAAA-MM-DD.
- El text que ve de les dades s'insereix a la pàgina amb textContent, mai amb innerHTML.
- El programmer manté la lògica de l'app com a funcions pures a webs/lliuraments.js (un mòdul ES que fan servir tant la pàgina com el servidor), separada del codi del DOM i del servidor, i en posa els tests a tests/lliuraments.test.mjs amb node:test i node:assert. Els tests de l'API van a tests/api.test.mjs: engeguen createServer al port 0 amb una còpia temporal de les dades, fan peticions amb fetch i tanquen el servidor en acabar. Cap test pot modificar data/lliuraments.json.
- El programmer i el reviewer executen npm test (ja en tenen el permís a la capçalera), i ningú executa npm start, que no acaba mai. El reviewer ha d'incloure la sortida de npm test a l'informe, i una tasca només és "done" si els tests passen.
Actualitza el cos dels agents i la skill code-review amb aquestes regles, sense tocar les capçaleres dels agents. Si PLAN.md descriu una altra estructura de fitxers per a la web, actualitza'n només aquest apartat perquè coincideixi.
Escriu en anglès el contingut dels fitxers que creïs. Els noms de fitxers, carpetes, funcions i variables, i les claus JSON, també en anglès.
Ara no implementis cap funcionalitat de l'app.
```

**Comprova-ho:** `npm test` s'executa sense errors (encara no hi ha proves); les capçaleres dels agents no han canviat.

## Pas 7 · `AGENTS.md`

`AGENTS.md` és sempre al context de tots els agents (veure [`AGENTS.md`](../teoria/02%20-%20Harness%20Engineering.md#3-agentsmd)). Documenta l'arnès que acabes de muntar.

Amb OpenCode obert a l'arrel del projecte `lliuraments`, executa aquest prompt:

```text
Crea AGENTS.md documentant l'arnès d'OpenCode d'aquest projecte, a partir del que hi ha a .agents/, package.json i PLAN.md.
Deixa clar que el flux de tasques només s'executa quan faig servir /next-task o demano explícitament continuar el desenvolupament de tasques. Amb els prompts normals (salutacions, preguntes, depuració) cal respondre amb normalitat i no tocar la secció "## Tasks" de PLAN.md.
Inclou-hi:
- Les tasques són fitxers Markdown a tasks/, un per tasca, i la secció "## Tasks" de PLAN.md és l'única font del seu ordre i del seu estat: N:[backlog], N:[ready], N:[in progress], N:[in review] i N:[done].
- /next-task tria la tasca [ready] de més prioritat, implementa només aquesta tasca, verifica els criteris d'acceptació, la marca com a feta només si tots es compleixen i en fa un commit.
- L'orchestrator coordina, el programmer implementa i el reviewer verifica.
- Skills disponibles: project-design i code-review.
- L'estructura del projecte: el servidor a server.js, la web a webs/, les dades a data/lliuraments.json i les proves a tests/. L'aplicació s'engega amb npm start i s'obre a http://localhost:3000.
- Una secció "Validation" amb les regles de npm test.
- Una secció "Language": tot l'arnès (agents, comandes, skills i aquest AGENTS.md), el codi, els comentaris, els noms de fitxers i funcions, les claus JSON, PLAN.md, les tasques i els missatges de commit s'escriuen sempre en anglès, encara que l'usuari escrigui en català. Només són en català el text que veu l'usuari a la web i el README.md. Les respostes a l'usuari es fan en la seva llengua.
Escriu AGENTS.md en anglès.
Ara no implementis l'aplicació.
```

**Comprova-ho:** `AGENTS.md` és a l'arrel, anomena els tres agents, la comanda i les dues skills, i té la secció *Validation*.

## Pas 8 · Les tasques

A SDD, l'especificació és el contracte que l'arnès ha de complir. Les tasques surten del teu `PLAN.md`: el model converteix les tres primeres funcionalitats del pla en tasques, i tu les revises abans d'executar-ne cap. Per això cada alumne tindrà unes tasques diferents, i una aplicació diferent.

Cada tasca és un fitxer Markdown a `tasks/`, amb aquestes parts:

| Part | Què hi va |
|---|---|
| `Depends on` | De quines tasques depèn, o `—` si no depèn de cap |
| `Goal` | Què s'ha d'aconseguir, en una o dues frases |
| `Context` | El que cal saber per fer-la sense preguntar |
| `Do not` | Els límits: què no s'ha de tocar |
| `Acceptance criteria` | Els criteris que el `reviewer` verificarà |
| `Tests` | Quines proves ho demostren |

Perquè una tasca es pugui validar, tindrà sempre quatre criteris d'acceptació:

| Criteri | Què diu |
|---|---|
| Servidor | Què fa l'API: ruta, mètode, cos, i què respon quan les dades no són vàlides |
| Lògica | Quina funció pura hi ha a `webs/lliuraments.js`, amb el nom, els paràmetres i què retorna |
| Pàgina | **Què s'ha de veure i poder fer** a `webs/index.html`, amb el text exacte dels botons |
| Proves | Quins tests ho demostren |

L'ordre i l'estat de les tasques no són als fitxers: són a `PLAN.md`, en una secció `## Tasks` amb una línia per tasca. Així cada dada és en un sol lloc.

Amb OpenCode obert a l'arrel del projecte `lliuraments`, executa aquest prompt:

```text
Llegeix PLAN.md i escriu a tasks/ una tasca per a cadascuna de les tres primeres funcionalitats de la seva llista, en el mateix ordre: tasks/T01-name.md, tasks/T02-name.md i tasks/T03-name.md. No implementis l'app.
Cada fitxer de tasca ha de seguir aquesta plantilla:
# TXX · Title
Depends on: —
## Goal
## Context
## Do not
## Acceptance criteria
## Tests
A "Acceptance criteria" hi ha exactament quatre criteris, en aquest ordre:
1. Servidor: què fa l'API en aquesta tasca (mètode, ruta i cos de cada petició), i què respon amb una dada no vàlida (400) o un id que no existeix (404).
2. Lògica: la funció pura, o les funcions, que webs/lliuraments.js exporta per a aquesta tasca, amb el nom, els paràmetres i què retorna.
3. Pàgina: què es veu i què es pot fer a webs/index.html quan la tasca està acabada, amb el text exacte, en català, dels botons, les capçaleres i els missatges.
4. Proves: npm test passa, i quins tests inclou de les funcions i de l'API d'aquesta tasca.
Regles:
- La T01 només engega el servidor i mostra la taula: createServer(dataFile) a server.js, GET /api/data, i la pàgina amb una fila per alumne, una columna per pràctica i l'estat a cada cel·la. Encara no es pot editar res.
- Cada tasca fa una sola cosa, i no depèn de cap tasca posterior.
- Cada criteri s'ha de poder comprovar llegint el codi o executant les proves: res de "funciona bé" o "és fàcil de fer servir".
- Els criteris no poden contradir PLAN.md ni AGENTS.md.
- A l'apartat "Do not" posa-hi només límits d'abast (fitxers que no s'han de tocar, dependències, feina que és d'una altra tasca): no hi afegeixis requisits nous ni res que contradigui un criteri d'acceptació.
Afegeix al final de PLAN.md una secció "## Tasks" amb una línia per tasca, en ordre, amb el número de prioritat, l'estat, l'id, el títol i el fitxer: N:[ready] si es pot començar ara, o N:[backlog] si depèn d'una altra que encara no està feta (indica-ho a "Depends on"). No toquis la resta de PLAN.md.
Escriu les tasques en anglès; el text que es veurà a la pàgina, en català.
```

**Comprova-ho:** hi ha tres fitxers a `tasks/`, cadascun amb quatre criteris, i `PLAN.md` acaba amb la secció `## Tasks`, amb la T01 `[ready]`. Llegeix les tasques amb calma, perquè són el contracte: corresponen a les tres primeres funcionalitats del teu `PLAN.md`? El criteri de la pàgina diu prou clar què has de veure? Diu què no s'ha de fer (apartat *Do not*)? Si un criteri és vague o no t'agrada, corregeix-lo a mà ara: després, l'arnès farà exactament el que hi digui.

## Pas 9 · Executa una tasca

1. Escriu `/reload` perquè OpenCode carregui l'arnès. Amb MAJ + TAB ha d'aparèixer l'agent `orchestrator`, i escrivint `/` hi ha d'haver `/next-task`.
2. Amb OpenCode obert a l'arrel del projecte `lliuraments`, escriu `/next-task` **una vegada** i segueix `PLAN.md` mentre treballa: l'orchestrator tria la T01, que passa per `[in progress]`, `[in review]` i `[done]`.
3. Comprova `PLAN.md`: la T01 ha passat a `[done]`, i la T02 i la T03 no estan fetes? Hi ha `server.js` i la pàgina `webs/index.html`? L'informe del reviewer inclou la sortida de `npm test`? `git log` té un commit `T01: …`? Si la tasca ha fallat, torna a ser `[ready]` i el motiu és a la línia de sota: llegeix-lo i decideix si cal corregir la tasca o l'arnès.
4. Per veure l'aplicació, executa `npm start` en un altre terminal, des de `lliuraments`, i obre `http://localhost:3000`. Deixa aquest terminal obert mentre la fas servir; es para amb CTRL + C.
5. **Què has de veure a la web:** una taula amb una fila per alumne, ordenades per nom, i una columna per pràctica, ordenades per data límit, amb el títol i la data a la capçalera. A cada cel·la hi ha l'estat: Lliurat, Tard o Pendent. Encara no es pot editar res: això són les tasques següents. Canvia una data de lliurament a `data/lliuraments.json`, recarrega la pàgina i comprova que l'estat d'aquella cel·la canvia: el servidor llegeix les dades a cada petició, no les porta escrites.
6. **Torna a l'agent `build`** amb MAJ + TAB (o obre una sessió nova amb `/new`) abans de continuar: la comanda deixa la conversa amb l'agent `orchestrator`, que no pot fer `git` ni editar la resta d'arxius.

## Pas 10 · Commit, etiqueta i push

Comprova que l'agent actiu és `build`, no `orchestrator`.

Amb OpenCode obert a l'arrel del projecte `lliuraments`, executa aquest prompt:

```text
Fes un commit de tots els canvis, crea l'etiqueta t2 i fes push de la branca main i de les etiquetes.
```

**Lliurable:** enllaç a l'etiqueta `t2` de `lliuraments`, amb l'arnès a `.agents/`, `AGENTS.md`, les tasques a `tasks/`, la T01 `[done]` a `PLAN.md` i `npm test` en verd.

**Ampliació (opcional):** executa `/next-task` dues vegades més per fer la T02 i la T03 a mà. Si no ho fas, no passa res: les acabarà el bucle de la T3.
