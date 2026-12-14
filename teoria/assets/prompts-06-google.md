# Prompts · Sessió 06 · Serveis de Google per a agents

Prompts de [06 - Serveis de Google per a agents](../06%20-%20Serveis%20de%20Google%20per%20a%20agents.md), en ordre i preparats per copiar i enganxar.

**Com fer-los servir**

- Els blocs `text` van a **OpenCode**, obert dins la carpeta del repositori on treballes. Els blocs `bash` i `powershell` van al **terminal**.
- Enganxa **un prompt cada vegada** i revisa el resultat abans del següent.
- Abans de començar, fes els passos de la consola de Google de la lliçó (veure [Client OAuth a Google Cloud](../06%20-%20Serveis%20de%20Google%20per%20a%20agents.md#1-client-oauth-a-google-cloud)).
- No cal instal·lar res: els MCP de Google són remots.

---

## Activitat guiada · Repositori `lliuraments`

Es fa amb OpenCode obert al repositori `lliuraments`, i els passos porten el mateix número que a les diapositives. Els passos 0 i 1 no tenen prompt: obre OpenCode a `lliuraments` i activa les API a la consola de Google. Al pas 2 es crea el client OAuth i se'n desen l'identificador i el secret a `~/.secrets/`.

### Pas 2 · Desa l'ID i el secret (terminal)

Per a cada valor: enganxa l'ordre al terminal **sense prémer Intro**, copia el valor al diàleg de Google amb el seu botó i torna al terminal a prémer Intro. Primer l'identificador del client, després el secret.

macOS:

```bash
pbpaste > ~/.secrets/google-client-id.txt
```

```bash
pbpaste > ~/.secrets/google-client-secret.txt
```

Windows (PowerShell):

```powershell
[IO.File]::WriteAllText("$HOME\.secrets\google-client-id.txt", (Get-Clipboard).Trim())
```

```powershell
[IO.File]::WriteAllText("$HOME\.secrets\google-client-secret.txt", (Get-Clipboard).Trim())
```

Linux (amb X11, canvia `wl-paste -n` per `xclip -selection clipboard -o`):

```bash
wl-paste -n > ~/.secrets/google-client-id.txt
```

```bash
wl-paste -n > ~/.secrets/google-client-secret.txt
```

**Comprova-ho:** `cat ~/.secrets/google-client-id.txt` mostra un sol valor que acaba en `.apps.googleusercontent.com`.

### Pas 3 · Configura els MCP de Google (global)

```text
Configura de manera global els cinc MCP oficials de Google. Afegeix-los a la configuració global d'OpenCode (~/.config/opencode/opencode.json, o opencode.jsonc si és el fitxer que hi ha), dins de "mcp" > "servers", i conserva'n la resta de configuració i els comentaris:
- google-drive: "type": "remote", "url": "https://drivemcp.googleapis.com/mcp/v1", amb l'abast https://www.googleapis.com/auth/drive
- google-sheets: "type": "remote", "url": "https://sheetsmcp.googleapis.com/mcp/v1", amb l'abast https://www.googleapis.com/auth/drive
- google-docs: "type": "remote", "url": "https://docsmcp.googleapis.com/mcp/v1", amb l'abast https://www.googleapis.com/auth/drive
- google-slides: "type": "remote", "url": "https://slidesmcp.googleapis.com/mcp/v1", amb l'abast https://www.googleapis.com/auth/drive
- gmail: "type": "remote", "url": "https://gmailmcp.googleapis.com/mcp/v1", amb l'abast https://www.googleapis.com/auth/gmail.modify
A tots cinc posa-hi un bloc "oauth" amb tres camps: "client_id": "{file:~/.secrets/google-client-id.txt}", "client_secret": "{file:~/.secrets/google-client-secret.txt}" i "scope", amb l'abast de cada un.
Escriu les referències {file:...} tal com estan: no obris els fitxers de ~/.secrets ni en copiïs el contingut.
Al mateix fitxer, afegeix a "permissions" (crea la llista si no existeix), després de les regles que ja hi hagi i en aquest ordre, aquestes sis:
- { "action": "google-drive_*", "resource": "*", "effect": "ask" }
- { "action": "google-drive_create_file", "resource": "*", "effect": "allow" }
- { "action": "google-drive_share_file", "resource": "*", "effect": "deny" }
- { "action": "google-drive_request_access", "resource": "*", "effect": "deny" }
- { "action": "gmail_*", "resource": "*", "effect": "ask" }
- { "action": "gmail_create_filter", "resource": "*", "effect": "deny" }
Mostra'm les seccions "mcp" i "permissions" del fitxer tal com han quedat.
Després afegeix a l'AGENTS.md d'aquest projecte (crea'l si no existeix) la secció # MCPs, si encara no hi és, i dins seu aquestes dues línies, exactament en anglès:
- Google Drive, Sheets, Docs and Slides MCPs: configured globally; act on my Google account with OAuth (drive scope). Creating files is allowed; every other Drive tool asks me first; sharing is denied.
- Gmail MCP: configured globally (gmail.modify scope). Every Gmail tool asks me first, including sending; creating filters is denied.
```

No has d'editar cap fitxer a mà. **Comprova el resultat** que et mostra l'agent: cinc MCP (`google-drive`, `google-sheets`, `google-docs`, `google-slides` i `gmail`) amb el seu bloc `oauth`, i sis regles noves a `permissions` (veure [On es defineixen els permisos](../06%20-%20Serveis%20de%20Google%20per%20a%20agents.md#on-es-defineixen-els-permisos)). Si el teu fitxer global és `opencode.jsonc`, ha de ser aquest el que ha canviat. Després escriu `/reload` a OpenCode.

### Pas 4 · Autoritza l'accés (terminal)

Una ordre cada vegada. S'obre el navegador: tria el teu compte i prem «Permet». Si l'ordre pregunta «Re-authenticate?», respon «Yes».

```bash
opencode mcp auth google-drive
```

```bash
opencode mcp auth google-sheets
```

```bash
opencode mcp auth google-docs
```

```bash
opencode mcp auth google-slides
```

```bash
opencode mcp auth gmail
```

**Comprova-ho:** `opencode mcp list` mostra els cinc MCP de Google amb `connected`. Si la llista surt buida, torna a executar l'ordre.

### Pas 5 · Prova'l: un full de notes

```text
Fes servir els MCP de Google Drive i Google Sheets. Crea a Google Drive un full de càlcul nou anomenat "Notes" i omple'l amb dades de 10 alumnes ficticis de l'assignatura "Llenguatges de programació", amb notes també fictícies de dues pràctiques i un examen.
La fila 1 són les capçaleres: Alumne, Pràctica 1, Pràctica 2, Examen, Nota final. La fila 2 són els percentatges de ponderació: 20% (pràctica 1), 30% (pràctica 2) i 50% (examen). Els alumnes van a partir de la fila 3. Escriu les notes com a nombres, no com a text.
Calcula la nota final de cada alumne amb una fórmula que faci servir les cel·les dels percentatges de la fila 2, de manera que canviar una nota o un percentatge actualitzi les notes finals automàticament.
Quan acabis, dona'm l'enllaç del full.
```

**Comprova-ho:** obre l'enllaç. Les notes finals són fórmules: canvia un percentatge de la fila 2 i mira com canvien totes. Demana després a l'agent que cerqui al teu Drive una carpeta que ja tinguis: OpenCode et demana confirmació abans de cercar.

### Pas 6 · El mateix full, al navegador integrat (demostració)

Cal l'aplicació d'escriptori d'OpenCode. Obre el full «Notes» al navegador integrat, amb la sessió de Google iniciada, i demana-ho conversant. Exemples:

- «Quins alumnes tenen la nota final per sota de 5?»
- «Ordena la taula per la nota final, de més a menys.»
- «Afegeix una columna Observacions.»

Fes-la amb dades inventades: el que l'agent llegeix s'envia al proveïdor del model. A la feina real, fes servir identificadors anònims en lloc de dades personals.

### Pas 7 · Prova'l: un resum del correu

Fes-ho amb un compte sense correus amb dades d'alumnes: el que l'agent llegeix s'envia al proveïdor del model. OpenCode et demanarà confirmació abans de cercar i de llegir.

```text
Fes servir l'MCP de Gmail per resumir els 10 correus més importants dels dos últims dies. Mostra'n l'assumpte.
```

**Comprova-ho:** demana-li que t'enviï a tu mateix un correu amb el resum. OpenCode et demana confirmació abans d'enviar-lo.

---

## Ampliació (opcional) · Comanda `/gmail-important`

No es fa a classe.

Crea `.agents/commands/gmail-important.md` amb el contingut de la lliçó (veure [Una comanda per a Gmail](../06%20-%20Serveis%20de%20Google%20per%20a%20agents.md#3-una-comanda-per-a-gmail)), o demana-ho a l'agent:

```text
Crea l'arxiu .agents/commands/gmail-important.md amb exactament aquest contingut:
---
description: Show the 10 most important recent Gmail messages
agent: build
---
# /gmail-important — Top 10 most important Gmail messages

Use the Gmail MCP.
Find the 10 most important recent emails in my inbox. Rank them, in this order, by:
1. Marked as important or starred.
2. Requiring an action, reply, decision or follow-up.
3. Sent by people rather than automated services.
4. More recent first.
Return only a numbered list with subject, sender and received date.
Do not modify, archive, mark as read, delete or reply to any email.
```

Si no hi ha l'enllaç `.opencode` → `.agents`, crea'l (veure [Compartir l'arnès amb altres programes](../02%20-%20Harness%20Engineering.md#9-compartir-larnès-amb-altres-programes-agents)). Escriu `/reload` perquè OpenCode carregui la comanda i executa `/gmail-important`.

---

## Tasca T6 · Projecte «Lliuraments»

Amb els MCP ja configurats i provats, l'agent crea el full «Lliuraments» amb el resum per alumne:

```text
Fes servir els MCP de Google Drive i Google Sheets. Crea a Google Drive un full de càlcul nou anomenat "Lliuraments".
Llegeix data/lliuraments.json i escriu-hi una fila per alumne amb: nom, pràctiques lliurades dins del termini, lliurades tard i pendents.
La fila 1 és la capçalera: Alumne, Lliurades, Tard, Pendents. Els alumnes van a partir de la fila 2.
Quan acabis, dona'm l'enllaç del full.
```

**Comprova-ho:** tria un alumne i compara els seus tres números amb `data/lliuraments.json`.

Comparteix el full «Lliuraments» amb el professor (només lectura). Abans de tancar la tasca, actualitza `AGENTS.md`:

```text
Revisa AGENTS.md comparant-lo amb l'estat actual del projecte (carpetes, arnès de .agents/, opencode.json i package.json, inclosos els arxius nous que encara no són a git) i actualitza'l perquè reflecteixi el que hem afegit en aquesta tasca. Canvia només el que ja no sigui cert o hi falti; no reescriguis la resta. Escriu-lo en anglès.
```

I tanca la tasca:

```text
Fes un commit de tots els canvis, crea l'etiqueta t6 i fes push de la branca main i de les etiquetes.
```
