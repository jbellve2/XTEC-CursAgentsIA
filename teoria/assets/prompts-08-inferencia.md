# Prompts · Sessió 08 · Servidors d'inferència

Prompts de [08 - Servidors d'inferència](../08%20-%20Servidors%20d'inferència.md), en ordre i preparats per copiar i enganxar.

**Com fer-los servir**

- Els blocs `text` van a **OpenCode**, obert dins la carpeta `lliuraments`. Els blocs `bash` van al **terminal**, també des de la carpeta `lliuraments`.
- Enganxa **un prompt cada vegada** i revisa el resultat abans del següent.
- Primer va l'activitat guiada, que es fa a classe amb el docent; després, la tasca T8.

---

## Activitat guiada · Repositori `ia-08-inferencia`

Es fa amb el docent: ell ho projecta i cada alumne ho fa alhora al seu ordinador. En acabar, tindràs un model desplegat a la teva màquina o en un servidor, el que correspon al que la màquina pot moure, i OpenCode connectat amb ell. A la tasca T8 el podràs comparar, si vols, amb els models del curs.

Els prompts valen per a macOS, Linux i Windows: l'agent tria les ordres del teu sistema. On alguna cosa canvia segons el sistema, el prompt ho diu.

### Pas 0 · El repositori de l'activitat

Crea a GitHub un repositori nou i buit `ia-08-inferencia`, clona'l i obre-hi OpenCode, com a les sessions anteriors.

```bash
git clone https://github.com/<usuari>/ia-08-inferencia.git
cd ia-08-inferencia
opencode
```

Tria el model del curs (`ieti-agents/active-model`) i l'agent `build`.

### Pas 1 · El `.gitignore`

El `.gitignore` de la sessió 01 i el primer commit, abans de crear res més. `*.env` deixa fora també `tokens.env`, on anirà el token d'un model si en demana.

```text
Crea un .gitignore per a aquest projecte que ignori .secrets/, keys.env, *.env, node_modules/ i .DS_Store. Després fes un commit amb el .gitignore amb el missatge "chore: add .gitignore" i fes push.
```

### Pas 2 · La màquina on treballarem

Abans de res, l'agent ha de saber on s'executarà el model. Tria **un** dels dos prompts.

**El teu ordinador:**

```text
En aquest projecte els models s'executaran en aquest mateix ordinador. Crea MACHINE.md amb exactament aquest contingut i no facis res més:

# Machine

- Where: this computer
- Connection: none, the commands run here
```

**Un servidor remot.** Canvia `usuari@IP -p 2225` per la teva connexió, a tot arreu on surt. La clau pública ja ha de ser al servidor (diapositiva «Recordatori serveis remots»): `ssh-copy-id -i ~/.ssh/id_ed25519.pub -p 2225 usuari@IP`.

```text
En aquest projecte els models s'executaran en un servidor remot. Aquest ordinador només hi envia ordres. La connexió és: ssh usuari@IP -p 2225
La clau pública ja és al servidor: no demanis mai la contrasenya ni la posis en cap ordre.

Comprova la connexió amb: ssh -o BatchMode=yes usuari@IP -p 2225 hostname
Si no funciona, digue'm l'error i atura't. Si funciona, crea MACHINE.md amb exactament aquest contingut i no facis res més:

# Machine

- Where: remote server
- Connection: ssh usuari@IP -p 2225
- Remote folder: ~/ia-08-inferencia, for the files that must run on the server
```

**Comprova-ho:** `MACHINE.md` diu on s'executarà el model i, si és un servidor, l'ordre de connexió sense cap contrasenya.

### Pas 3 · L'inventari i la proposta

Primer l'agent mira què té la màquina. Després li dius què hi vols desplegar, amb el prompt del teu cas, i ell comprova que hi cap.

> **Mac: sense contenidors.** Al Mac, Docker no pot fer servir la GPU. El motor s'hi instal·la directament al sistema, i el pas 4 té un prompt propi.

**L'inventari**, igual per a tothom:

```text
Inspecciona la màquina de MACHINE.md, amb les ordres del seu sistema operatiu (macOS, Linux o Windows). Només ordres de lectura: no instal·lis, no baixis ni engeguis res. Compte: hi ha ordres de consulta que engeguen el servei que consulten, i llavors ocupa memòria. Abans de preguntar res a un motor que ja és instal·lat, mira a la llista de processos si corre; si no corre, no li preguntis res.

Esbrina: sistema operatiu i arquitectura; CPU i nuclis; RAM total i disponible ara, que és la que el sistema pot donar a un programa nou (a Linux, la columna available de free; a macOS, el percentatge lliure que dona l'ordre memory_pressure, aplicat a la RAM total; a Windows, la memòria disponible); GPU, VRAM i driver, o si és memòria unificada; espai lliure al disc; si hi ha Docker i Docker Compose; i quins motors d'inferència hi ha ja instal·lats o engegats, i en quins ports.

Afegeix a MACHINE.md, en anglès, un apartat "## Inventory" amb el que has trobat. Després digue'm en tres línies, en català: quanta RAM hi ha disponible, quina gràfica hi ha i amb quanta VRAM, i quant espai lliure queda al disc. No proposis res encara.
```

**Comprova-ho:** `MACHINE.md` té l'apartat `## Inventory` i no s'ha instal·lat ni engegat res.

**La proposta.** Amb el que t'ha dit l'agent, tria **un** dels tres prompts:

| La teva màquina | Prompt |
|---|---|
| Sense gràfica, o amb una gràfica de menys de 16 GB de VRAM | A |
| Una gràfica de 16 GB de VRAM o més | B |
| Memòria unificada de 64 GB o més (DGX Spark, Strix Halo, Mac) | C |

Un Mac amb menys de 64 GB de memòria fa servir el prompt A.

**A · Sense gràfica, o amb menys de 16 GB de VRAM.** Un model petit, que funciona a tots els ordinadors. Crida eines, extreu dades i resumeix; no serveix per programar.

```text
Vull desplegar a la màquina de MACHINE.md aquesta configuració:
- Model: LFM3-1.7B, de Liquid AI, en format GGUF (repositori LiquidAI/LFM3-1.7B-GGUF de Hugging Face), quantització Q4_K_M.
- Motor: llama.cpp. A Linux i Windows, amb la seva imatge oficial de Docker per a CPU, i només amb la CPU encara que hi hagi una gràfica. Al Mac, llama.cpp instal·lat directament al sistema i no amb Docker, encara que n'hi hagi; allà fa servir la GPU integrada (Metal), que és com funciona per defecte.
- Context de 32k, un sol usuari, raonament desactivat de debò: el model no ha de pensar abans de respondre, no n'hi ha prou amb amagar el raonament.
- Port: 8000, el mateix a la màquina i dins del contenidor. Si ja està ocupat, no aturis res: digue-m'ho i atura't.
- Paràmetres de generació, els que recomana el fabricant: temperature 0.1, top_k 50, repeat penalty 1.1.

Abans de proposar res, busca a la web (Hugging Face i la documentació actual del motor) la mida real dels fitxers i la versió actual del motor: són recents i potser no els coneixes. No baixis res.

Fes el compte de memòria: pesos del model + KV cache (creix amb el context) + marge. Ha de cabre a la memòria disponible ara de l'apartat Inventory, no a la total. Si ja hi ha un servidor de models engegat, no el toquis: la memòria que ocupa no està disponible, i el seu port tampoc.

Si hi cap, afegeix a MACHINE.md, en anglès, un apartat "## Proposal" amb: engine and version, model, quantization, context, users at once (1), port, with Docker or directly on the system, sampling parameters i el compte de memòria. Si no hi cap, o no hi ha prou espai al disc, no escriguis la proposta: digue'm què falta i atura't.

Explica'm la proposta en català i espera: no instal·lis res.
```

**B · Una gràfica de 16 GB de VRAM o més.** Un model gran, repartit entre la gràfica i la RAM. Amb aquest sí que es pot programar.

```text
Vull desplegar a la màquina de MACHINE.md aquesta configuració:
- Model: Qwen4-35B-A3B, repartit entre la VRAM i la RAM. En 4 bits si el compte de memòria hi cap; si no, en 3 bits.
- Motor: Strata (imatge ghcr.io/niko1221/strata, que es configura amb variables d'entorn), amb Docker. Comprova a la seva documentació que té imatge per a aquesta gràfica; amb algunes AMD el suport és experimental, i llavors llama.cpp amb ROCm o Vulkan.
- Context de 75k si hi cap; si no, de 32k. Un sol usuari.
- Port: 8000, el mateix a la màquina i dins del contenidor. Si ja està ocupat, no aturis res: digue-m'ho i atura't.
- Paràmetres de generació, els que recomani la fitxa del model.

Abans de proposar res, busca a la web (Hugging Face i la documentació actual del motor) la mida real dels fitxers i la versió actual del motor: són recents i potser no els coneixes. No baixis res.

Fes el compte de memòria: pesos del model + KV cache (creix amb el context) + marge. Ha de cabre a la memòria disponible ara de l'apartat Inventory, no a la total. Si ja hi ha un servidor de models engegat, no el toquis: la memòria que ocupa no està disponible, i el seu port tampoc.

Si hi cap, afegeix a MACHINE.md, en anglès, un apartat "## Proposal" amb: engine and version, model, quantization, context, users at once (1), port, with Docker or directly on the system, sampling parameters i el compte de memòria. Si no hi cap, o no hi ha prou espai al disc, no escriguis la proposta: digue'm què falta i atura't.

Explica'm la proposta en català i espera: no instal·lis res.
```

**C · Memòria unificada de 64 GB o més.** El mateix model gran, sencer a la memòria.

```text
Vull desplegar a la màquina de MACHINE.md aquesta configuració:
- Model: Qwen4-35B-A3B, en 4 bits, sencer a la memòria unificada, deixant-ne per al sistema.
- Motor, segons la màquina: TensorFold versió 1.4.3 al DGX Spark, Halogen al Strix Halo, TensorFold al Mac amb Apple Silicon. Al Mac, sense Docker: el motor s'instal·la directament al sistema. A la resta, amb Docker.
- Context de 75k si hi cap; si no, de 32k. Un sol usuari.
- Port: 8000, el mateix a la màquina i dins del contenidor. Si ja està ocupat, no aturis res: digue-m'ho i atura't.
- Paràmetres de generació, els que recomani la fitxa del model.

Abans de proposar res, busca a la web (Hugging Face i la documentació actual del motor) la mida real dels fitxers i la versió actual del motor: són recents i potser no els coneixes. No baixis res.

Fes el compte de memòria: pesos del model + KV cache (creix amb el context) + marge. Ha de cabre a la memòria disponible ara de l'apartat Inventory, no a la total. Si ja hi ha un servidor de models engegat, no el toquis: la memòria que ocupa no està disponible, i el seu port tampoc.

Si hi cap, afegeix a MACHINE.md, en anglès, un apartat "## Proposal" amb: engine and version, model, quantization, context, users at once (1), port, with Docker or directly on the system, sampling parameters i el compte de memòria. Si no hi cap, o no hi ha prou espai al disc, no escriguis la proposta: digue'm què falta i atura't.

Explica'm la proposta en català i espera: no instal·lis res.
```

**Comprova-ho:** `MACHINE.md` té l'apartat `## Proposal`, el seu compte de memòria cap a la memòria disponible de `## Inventory`, i no s'ha instal·lat ni engegat res. Si l'agent diu que no hi cap, fes servir el prompt A.

### Pas 4 · Docker i les condicions

Li diem a l'agent com desplegarem i en quines condicions. Les desa a `AGENTS.md`, perquè valguin també en una conversa nova. Hi ha dos prompts: el primer per a Linux i Windows, amb Docker; el segon per al Mac, sense.

**Linux i Windows, amb Docker:**

```text
En aquest projecte desplegarem el model amb Docker. Primer comprova, a la màquina de MACHINE.md, que funcionen docker i docker compose i, si la proposta de MACHINE.md fa servir la GPU, que Docker la pot donar als contenidors, sense baixar cap imatge. Amb NVIDIA: a Linux, que docker info mostri el runtime nvidia; a Windows, que Docker Desktop faci servir el motor WSL 2. Amb AMD a Linux: que existeixi /dev/dri/renderD128 i que l'usuari sigui dels grups video i render. Si falta alguna cosa, digue'm què falta i atura't: no instal·lis res.

Mira també quanta memòria veuen els contenidors, amb docker info. Amb Docker Desktop, com a Windows, Docker treballa dins d'una màquina virtual i en pot veure menys que la RAM de la màquina. Si en veu menys, digue'm quanta, si el compte de memòria de la proposta de MACHINE.md encara hi cap i com es canvia. No ho canviïs tu.

Si tot hi és, crea AGENTS.md amb exactament aquest contingut:

# Model deployment

The model runs with Docker on the machine described in `MACHINE.md`. If it is remote, run the commands through the ssh command written there.

## Docker

- Before writing or changing the compose file, read the current documentation of the engine on the web. Do not rely on memory: engines change every week.
- One compose file, `compose.yml`, in the root of the repository.
- Use the official image of the engine, with the version pinned. Never `latest`.
- Publish the port only on 127.0.0.1: `"127.0.0.1:<port>:<port>"`.
- Model weights go in a named Docker volume, so they are downloaded only once. Never in the repository.
- The model must fit in the memory that Docker gives to containers (`docker info`). With Docker Desktop it can be less than the RAM of the machine.
- `tokens.env` is only for a token that a model download needs, passed with `env_file`. Never write tokens in the compose file. The server has no API key if the engine allows it: it only listens on 127.0.0.1. If the engine requires one, let the engine generate it and keep it inside its volume: never write it in the repository or in `MACHINE.md`, and never show it in the chat.
- Give the container the GPU only if the proposal in `MACHINE.md` uses it. NVIDIA: `gpus: all`. AMD: pass `/dev/dri` with `devices` and add the ids of the host groups `video` and `render` with `group_add`.
- `restart: "no"`: the model must not come back after a reboot.
- Show the compose file and wait for the user to say yes before starting it.
- Ask before stopping a container, downloading an image or a model, or deleting a volume.
- Never stop, reuse or remove a container that this project did not start.
- Explanations to the user in Catalan. File contents in English.

Fes un commit amb AGENTS.md i MACHINE.md amb el missatge "chore: machine and docker rules" i fes push.
```

**Mac, sense Docker:**

```text
En aquest projecte el motor s'instal·la directament al sistema, sense Docker. Comprova només, sense instal·lar res, si el motor de la proposta de MACHINE.md ja és instal·lat i en quina versió, i digue-m'ho.

Després crea AGENTS.md amb exactament aquest contingut:

# Model deployment

The model runs directly on the machine described in `MACHINE.md`, without Docker.

## Server

- Before writing or changing the start script, read the current documentation of the engine on the web. Do not rely on memory: engines change every week.
- One start script, `start.sh`, in the root of the repository. It starts the server in the background, writes its output to `server.log` and its process id to `server.pid`. A second script, `stop.sh`, stops that process.
- Add `server.log` and `server.pid` to `.gitignore`.
- If the engine is already installed, use it and write its version in `MACHINE.md`. Do not update or reinstall it without asking.
- The server listens only on 127.0.0.1.
- Model weights go in the cache folder of the engine. Never in the repository.
- The server has no API key if the engine allows it. If the engine requires one, let the engine generate it: never write it in the repository or in `MACHINE.md`, and never show it in the chat.
- The server must not start by itself after a reboot.
- Show the start script and wait for the user to say yes before running it.
- Ask before installing anything, downloading a model or stopping a process.
- Never stop a process that this project did not start.
- Explanations to the user in Catalan. File contents in English.

Fes un commit amb AGENTS.md i MACHINE.md amb el missatge "chore: machine and server rules" i fes push.
```

Escriu `/reload` perquè OpenCode carregui les regles.

**Comprova-ho:** `AGENTS.md` té l'apartat `## Docker`, amb tretze regles (al Mac, l'apartat `## Server`, amb dotze). Si l'agent t'ha dit que Docker veu menys memòria que la màquina, decideix ara: o li'n dones més, o tornes al pas 3 amb el prompt A.

### Pas 5 · Desplegar la proposta

Primer, la configuració, sense engegar res:

```text
Prepara la configuració de la proposta de MACHINE.md.
1. Consulta a la web la documentació actual del motor.
2. Escriu el fitxer de configuració a l'arrel del projecte: compose.yml si va amb Docker, o un script d'arrencada si el motor s'instal·la directament al sistema (start.sh a macOS i Linux, start.ps1 a Windows). Versió del motor fixada, mai latest. El servidor ha d'escoltar només a 127.0.0.1 i, si el motor ho permet, no ha de demanar clau d'API. Si el motor n'exigeix una, deixa que la generi ell: no n'escriguis cap al fitxer, i digue-m'ho.
3. Ensenya-me'l i explica-me'l en català, una frase per cada línia del fitxer.
No baixis ni engeguis res: espera que et digui que sí.
```

Llegeix el fitxer que t'ensenya. Quan l'entenguis i hi estiguis d'acord:

```text
Sí, endavant. Baixa el que calgui, engega el servidor i espera que respongui. Si el port ja està ocupat o hi ha un altre servidor de models engegat, no l'aturis: digue-m'ho i espera.
Quan respongui, fes-li una petició de prova a /v1/chat/completions (amb curl o amb node, el que hi hagi en aquest sistema) amb el missatge "Write three sentences about the sea." i ensenya'm la resposta i els tokens per segon. Si la proposta demana el raonament desactivat i la resposta en porta (un bloc <think> o un camp reasoning_content), corregeix la configuració, ensenya'm el canvi i torna a provar. Si el servidor demana clau d'API, llegeix-la d'on la desa el servidor i fes-la servir a la petició sense ensenyar-me-la ni escriure-la en cap fitxer.
Si la proposta fa servir la GPU, comprova que el model hi és de debò amb una sola mirada a la VRAM ocupada i al registre del servidor, sense fer més peticions. En una màquina de memòria unificada, com un Mac, no hi ha VRAM per mirar: allà no ho comprovis, n'hi ha prou amb els tokens per segon. Si corre a la CPU, no ho donis per bo: digue'm per què (per exemple, un driver massa antic per a la imatge) i què proposes.
Després afegeix a MACHINE.md, en anglès, un apartat "## Deployed" amb la data, el motor i la versió, el nom exacte del model que retorna /v1/models, el port, si el servidor demana clau d'API (yes o no, mai la clau) i els tokens per segon de la prova.
Fes un commit amb el missatge "feat: model deployed" i fes push.
```

**Comprova-ho:** a l'arrel hi ha `compose.yml` (o l'script d'arrencada, al Mac), el servidor respon a `127.0.0.1` i `MACHINE.md` té l'apartat `## Deployed` amb els tokens per segon.

### Pas 6 · Connectar OpenCode

El proveïdor va a la configuració **global** d'OpenCode, no a l'`opencode.json` del projecte: així el model es pot fer servir des de qualsevol projecte. El proveïdor es diu sempre igual: `local-machine` si el model és al teu ordinador, `ssh-remote` si és en un servidor. El model conserva el nom real, el que has desplegat.

```text
Connecta OpenCode amb el servidor que acabem de desplegar (apartat Deployed de MACHINE.md). Ha de ser a la configuració GLOBAL d'OpenCode, no a l'opencode.json d'aquest projecte.

- L'arxiu global és a la carpeta .config/opencode de la meva carpeta d'usuari (~/.config/opencode/ a macOS i Linux; $HOME\.config\opencode\ a Windows) i es diu opencode.json o opencode.jsonc. Edita el que ja existeix; no en creïs cap altre. Abans, fes-ne una còpia al costat amb el sufix .bak-lab.
- Afegeix-hi un proveïdor compatible amb OpenAI, amb el mateix format que el proveïdor ieti-agents que ja hi ha. Posa les capacitats a capabilities (tools, input i output).
- L'identificador del proveïdor és fix: local-machine si MACHINE.md diu que el model corre en aquest ordinador, ssh-remote si és un servidor remot. El nom visible (name) és "Local Machine" o "SSH Remote". Si ja hi ha un proveïdor amb aquest identificador, substitueix-lo sencer: n'hi ha d'haver un de sol.
- baseURL: http://127.0.0.1:<port>/v1, amb el port de MACHINE.md. El model, amb el nom exacte que retorna el servidor a /v1/models. limit.context i limit.output, segons la configuració desplegada. Només text d'entrada i de sortida, amb tools.
- La clau: si l'apartat Deployed diu que el servidor no en demana, no n'hi posis. Si en demana, llegeix-la d'on la desa el servidor i posa-la només en aquest arxiu global, de la mateixa manera que la del proveïdor ieti-agents. No me l'ensenyis ni l'escriguis enlloc més.
- Si la màquina és remota, el servidor només escolta al 127.0.0.1 d'allà i cal un túnel SSH des d'aquest ordinador. Tria el port local així: primer mira si aquí ja hi ha un túnel obert cap al port del servidor (un procés ssh amb -L que apunti a aquella màquina i a aquell port); si hi és, fes servir el seu port local. Si no n'hi ha cap, fes servir el port local 8000 si està lliure; si està ocupat, busca'n un altre de lliure. Posa aquest port local al baseURL i dona'm, en una línia a part al final, l'ordre exacta del túnel que he de deixar oberta en un altre terminal, o digue'm que ja està obert.
- No modifiquis res més de l'arxiu: ni el proveïdor ieti-agents, ni els MCP, ni el model per defecte. No ensenyis ni copiïs enlloc cap clau que hi trobis.

Al final, digue'm quin proveïdor i quin model has posat.
```

Si el model és en un servidor remot, obre ara en un altre terminal el túnel que t'ha donat l'agent, i deixa'l obert. Si el port 8000 del teu ordinador era lliure, és aquest, amb la teva connexió en lloc de `usuari@IP -p 2225`:

```bash
ssh -N -L 8000:127.0.0.1:8000 usuari@IP -p 2225
```

Si l'agent ha trobat el 8000 ocupat, el primer número de l'ordre serà un altre: fes servir la que t'ha donat ell.

Escriu `/reload`, obre `/models` i tria el model del proveïdor nou. Prova'l:

```text
Digues en una frase quin model ets i en quina màquina creus que funciones.
```

**Comprova-ho:** a `/models` surt el proveïdor `local-machine` o `ssh-remote` amb el teu model, el model respon i al projecte no hi ha cap `opencode.json` amb proveïdors. Si surt `ECONNREFUSED`, OpenCode no arriba al servidor: o està aturat, o falta el túnel SSH.

---

## Ampliació · El laboratori de models

No forma part de l'activitat guiada: és per a qui vulgui continuar. Converteix el repositori en un **laboratori** per comparar configuracions: una altra quantització, un altre model o un altre motor. La idea és mesurar-les sempre igual i anotar-ho tot, també el que es descarta.

Al mateix repositori `ia-08-inferencia`, amb el model del curs i l'agent `build`, després del pas 6.

### A1 · L'estructura del laboratori

```text
Converteix aquest repositori en un laboratori per comparar configuracions de models. No instal·lis ni engeguis res.

1. Crea les carpetes models, tests i results. Posa un fitxer .gitkeep a les que quedin buides.
2. Mou la configuració actual (compose.yml o l'script d'arrencada) a models/, amb el nom <engine>-<model>-<quantization> i la mateixa extensió. Si el servidor està engegat, no l'aturis.
3. Crea HISTORY.md amb exactament aquest contingut:

# Test history

One row per test. Discarded configurations stay here too, with the reason in one line.

| Date | Configuration | Engine and version | Model and quantization | Context | Prefill tok/s | Generation tok/s | Score | Memory | Verdict | Reason |
|---|---|---|---|---|---|---|---|---|---|---|

4. Afegeix al final d'AGENTS.md exactament aquest apartat (si AGENTS.md no existeix, crea'l només amb això):

## Lab

- `models/`: one file per configuration, named `<engine>-<model>-<quantization>`.
- `tests/`: the quick test. It is always the same script: do not change it between configurations.
- `results/`: one folder per test, named with the date and the configuration.
- `HISTORY.md`: one row per test, also when the configuration is discarded.
- Change only one thing between two configurations.
- Only one configuration runs at a time, unless the user says otherwise.

Fes un commit amb el missatge "chore: lab structure" i fes push.
```

Escriu `/reload` perquè OpenCode carregui les regles noves.

**Comprova-ho:** la configuració és a `models/`, `HISTORY.md` té la taula buida amb onze columnes i `AGENTS.md` acaba amb l'apartat `## Lab`.

### A2 · La prova ràpida

Mesura tres coses: la velocitat d'entrada (prefill), la de sortida (generació) i una nota d'intel·ligència sobre 10.

```text
Crea una prova ràpida a tests/quick-test.mjs. Ha de ser sempre la mateixa per a totes les configuracions: és el que permet comparar-les. Node.js sense cap dependència.

Ús: node tests/quick-test.mjs <baseURL> <model> <configuration>
Exemple: node tests/quick-test.mjs http://127.0.0.1:8000/v1 model-name llamacpp-model-q4

Ha de mesurar tres coses, sempre amb /chat/completions en streaming, amb stream_options {"include_usage": true} i temperature 0:

1. Prefill, els tokens per segon d'entrada. Envia un prompt llarg, d'uns 3.000 tokens: un text fix generat dins de l'script, precedit d'un número aleatori perquè la cache de prefix no falsegi la mesura, i acabat amb la instrucció "Summarize the text in one sentence.", amb max_tokens 400. Prefill = prompt_tokens / segons fins al primer tros de resposta. Compta com a resposta tant content com reasoning_content.
2. Generació, els tokens per segon de sortida. Amb la mateixa petició: completion_tokens / segons entre el primer tros i l'últim.
Repeteix aquesta petició tres vegades i dona la mediana de cada mesura.

3. Intel·ligència: deu preguntes fixes amb resposta comprovable per codi, una petició cadascuna, amb max_tokens 2000:
- tres de càlcul i lògica, amb resposta numèrica;
- tres d'extreure dades d'un text curt i tornar un JSON amb unes claus concretes;
- dues de seguir un format exacte, per exemple respondre només amb una paraula en majúscules;
- dues de cridar una eina: s'envia tools amb una funció get_weather(city, unit) i es comprova que la resposta porta tool_calls amb els arguments correctes.
La nota és el nombre d'encerts sobre 10. En comprovar la resposta, ignora el raonament (reasoning_content o blocs <think>).

Sortida: una línia per mesura a la pantalla i un fitxer results/<date>-<configuration>/result.json amb date, configuration, model, prefill_tps, generation_tps, score i el detall de cada pregunta (si l'ha encertada i què ha respost). Si el servidor no respon, un missatge clar i codi de sortida 1.

Després passa la prova al servidor desplegat i afegeix la primera fila a HISTORY.md amb els resultats i la memòria que ocupa el servidor. Si la màquina de MACHINE.md és remota, el servidor només escolta al 127.0.0.1 d'allà: dona'm l'ordre del túnel SSH que he de deixar oberta en un altre terminal i espera que et digui que ja està.

Fes un commit amb el missatge "feat: quick test" i fes push.
```

**Comprova-ho:** `HISTORY.md` té la primera fila amb el prefill, la generació i la nota, i a `results/` hi ha la carpeta de la prova amb `result.json`. Mira quines preguntes ha fallat: diu més que la nota.

### A3 · Una segona configuració

Ara sí que hi ha alguna cosa per comparar. Canvia **una sola cosa** i torna a mesurar. Per exemple, la quantització:

```text
Prepara una segona configuració a models/ que sigui igual que l'actual però amb la quantització Q8_0. Comprova primer, amb el compte de memòria de MACHINE.md, que hi cap; si no hi cap, digue-m'ho i proposa'm un altre canvi. Ensenya-me-la i espera que et digui que sí.
```

Quan hi estiguis d'acord:

```text
Sí, endavant. Atura la configuració actual, engega la nova i passa-li la prova ràpida, sense canviar l'script. Afegeix la fila a HISTORY.md. Després compara les dues files i digue'm quina et quedaries i per què, en tres línies. Omple les columnes Verdict (adopted o discarded) i Reason de les dues files, deixa engegada la configuració adoptada i fes un commit amb el missatge "feat: second configuration" i push.
```

**Comprova-ho:** `HISTORY.md` té dues files amb el veredicte i el motiu, i només hi ha engegada la configuració adoptada. Si el proveïdor d'OpenCode apuntava a la configuració descartada, continua valent: el port és el mateix.

---

## Tasca T8 · Projecte «Lliuraments»

Al repositori `lliuraments`, amb el model del curs. L'enunciat és a [enunciats/08 - Tasca T8.md](../../enunciats/08%20-%20Tasca%20T8.md).

### T8.1 · El banc de proves

L'agent escriu un programa que fa les mateixes peticions a cada model i n'apunta la velocitat i els encerts. La clau la llegeix de `cli/settings.env`, on la vas posar a la T4.

```text
Crea un banc de proves de models a la carpeta bench/ d'aquest repositori.
- Node.js, mòduls ES, sense dependències. Un sol fitxer de codi: bench/bench.mjs.
- És un programa a part: no toquis webs/, cli/, tests/, .agents/ ni cap package.json, i no creïs tests.
- Escriu en anglès el codi, els comentaris i els missatges.

Què fa bench/bench.mjs, quan s'executa amb "node bench/bench.mjs" des de l'arrel:
1. Llegeix cli/settings.env (calcula la ruta a partir de import.meta.url, no del directori actual) i en treu OPENAI_BASE_URL i OPENAI_API_KEY, traient-ne les cometes. Si la clau és buida, acaba amb aquest missatge: "Missing key: write your IETI key in cli/settings.env (OPENAI_API_KEY)".
2. Prepara la llista de models:
   - "active-model" i "deepseek-flash", tots dos a OPENAI_BASE_URL amb OPENAI_API_KEY, i where "course server".
   - Si existeix bench/local.env, hi afegeix un tercer model amb LOCAL_BASE_URL, LOCAL_MODEL, LOCAL_API_KEY (pot ser buida) i LOCAL_WHERE d'aquell fitxer.
3. A cada model li fa les mateixes peticions, una darrere l'altra i mai en paral·lel: POST a la URL, que ja és completa (acaba en /chat/completions), en format OpenAI chat completions, sense streaming, amb temperature 0 i max_tokens 1500. Capçalera Authorization: Bearer <clau> només si la clau no és buida. Temps màxim per petició: 180 segons.
   - Velocitat: tres vegades el missatge "Write a story of about 200 words about a lighthouse keeper." Els tokens per segon d'una petició són usage.completion_tokens dividit pels segons que ha trigat tota la petició. El resultat del model és la mediana de les tres.
   - Encerts: aquestes tres preguntes, una petició cadascuna. Abans de comprovar la resposta, treu-ne els blocs <think>...</think>.
     a. "What is 17 times 23? Answer with the number only." És correcta si conté 391.
     b. "A class has 28 students. Three quarters of them handed in the assignment, and 5 of those were late. How many handed it in on time? Answer with the number only." És correcta si conté 16.
     c. "If March 14 is a Friday, what day of the week is March 31 of the same year? Answer with the day only." És correcta si, sense distingir majúscules, conté monday.
4. Si un model falla (no respon, error HTTP, temps esgotat), no s'atura: apunta l'error en una frase curta a la seva fila i continua amb el següent. Si la connexió és rebutjada, la frase és "server not reachable".
5. Mentre treballa, escriu una línia per petició, perquè es vegi que avança. En acabar, mostra una taula amb aquestes columnes: model, where, tokens per second (un decimal), correct (per exemple 3/3) i error.
6. Desa el mateix a bench/results.json: la data i, per a cada model, model, where, tokensPerSecond, runs (els tres valors), correct, total i error. Els tokens per segon, sempre arrodonits a un decimal. Cap clau ni cap URL en aquest fitxer.

No l'executis: l'executaré jo. Explica'm en quatre línies què fa.
```

**Comprova-ho:** hi ha el fitxer `bench/bench.mjs`, i no ha canviat res més del projecte.

### T8.2 · Passa la prova (terminal)

```bash
node bench/bench.mjs
```

Triga menys d'un minut. Escriu una línia per petició i acaba amb una taula: una fila per a `active-model` i una per a `deepseek-flash`, amb els tokens per segon i els encerts.

**Comprova-ho:** la taula té les dues files i cap error. Si en surt algun, mira la taula «Si alguna cosa falla» de l'enunciat.

### T8.3 · Opcional · El teu model local

Només si tens en marxa el model de l'activitat guiada. L'agent llegeix l'adreça del proveïdor `local-machine` o `ssh-remote`, que el pas 6 va deixar a la configuració global d'OpenCode, i la desa en un fitxer que el git ignora.

```text
Afegeix al banc de proves el model local que vaig desplegar a l'activitat guiada.
1. Llegeix la meva configuració global d'OpenCode (opencode.json o opencode.jsonc, a la carpeta .config/opencode de la meva carpeta d'usuari) i busca-hi el proveïdor local-machine o ssh-remote. No modifiquis aquest arxiu. Si no hi ha cap dels dos, digue-m'ho i atura't.
2. Crea bench/local.env amb aquestes quatre línies, amb els valors d'aquest proveïdor:
LOCAL_BASE_URL="el baseURL del proveïdor, acabat en /chat/completions"
LOCAL_MODEL="el nom del model d'aquest proveïdor"
LOCAL_API_KEY="la clau del proveïdor, o buida si no en té"
LOCAL_WHERE="my computer" si el proveïdor és local-machine, o "remote server" si és ssh-remote
Si el proveïdor té clau, copia-la al fitxer sense ensenyar-me-la ni escriure-la enlloc més.
3. Comprova que git ignora bench/local.env (per la regla *.env) i digue-m'ho.
4. Fes una petició curta al model per veure si respon. Si no respon, no engeguis res: digue'm si el servidor està aturat o si falta el túnel SSH.
```

Si diu que no respon, el servidor està aturat: no torna a engegar-se sol després de reiniciar l'ordinador. Obre OpenCode a la carpeta `ia-08-inferencia`, amb el model del curs, i enganxa-hi:

```text
Engega el servidor de l'apartat Deployed de MACHINE.md, amb la configuració que ja hi ha al projecte, i espera que respongui. No canviïs cap fitxer.
```

Si el model és en un servidor remot, deixa obert el túnel SSH del pas 6 en un altre terminal.

Després torna a `lliuraments` i passa la prova una altra vegada (T8.2).

**Comprova-ho:** la taula té ara tres files, i `git check-ignore -v bench/local.env` mostra la regla `*.env`.

### T8.4 · `docs/models.md`

```text
Crea docs/models.md a partir de bench/results.json. No tornis a executar el banc de proves ni canviïs cap número.
- Un títol, la data de la prova i una frase que digui què es mesura: els tokens per segon inclouen l'espera, i els encerts són sobre tres preguntes.
- Una taula amb una fila per model i aquestes columnes: Model, On s'executa, Tokens per segon, Encerts. Si un model té error, posa l'error a la columna de tokens per segon.
- A la columna On s'executa, escriu "servidor del curs" per "course server", "el meu ordinador" per "my computer" i "servidor remot" per "remote server".
- Una secció "## Conclusió" amb tres línies en blanc perquè les escrigui jo. No l'escriguis tu.
Escriu el document en català.
```

Escriu tu la conclusió, en tres línies: per a quina feina triaries cada model, i per què.

**Comprova-ho:** els números de `docs/models.md` són els que has vist al terminal, i `npm test` continua en verd.

### T8.5 · Commit, etiqueta i push

```text
Fes un commit amb bench/bench.mjs, bench/results.json i docs/models.md (sense cap fitxer .env, ni .rag/ ni .secrets/) amb el missatge "feat: model benchmark", crea l'etiqueta t8 i fes push de la branca main i de les etiquetes.
```
