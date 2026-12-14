# 06 · Serveis de Google per a agents

> **Objectius de la sessió**
> - Conèixer les dues maneres que té un agent d'arribar a Google: un MCP amb OAuth i el navegador integrat.
> - Connectar l'agent amb Google Drive, Sheets, Docs, Slides i Gmail amb els MCP oficials de Google i OAuth.
> - Saber on es defineixen els permisos de l'agent (l'abast i les regles de `permissions`) i què és només una instrucció.
>
> Cal haver fet la [sessió 05](05%20-%20MCPs.md).

> 📋 Tots els prompts d'aquesta sessió, en ordre, són a [`assets/prompts-06-google.md`](assets/prompts-06-google.md).

| Bloc | Temps |
|---|---|
| Explicació · dues maneres d'arribar a Google i què és OAuth (veure [Dues maneres d'arribar a Google](#dues-maneres-darribar-a-google)) | 10 min |
| Activitat guiada, passos 0 a 5 · client OAuth, els cinc MCP de Google a la configuració global, permisos, autorització i la prova del full «Notes» (veure de [Client OAuth a Google Cloud](#1-client-oauth-a-google-cloud) a [Els MCP de Google](#2-els-mcp-de-google)) | 25 min |
| Activitat guiada, pas 6 · el mateix full, al navegador integrat de l'aplicació d'escriptori, com a demostració (veure [Demostració: el full, al navegador integrat](#demostració-el-full-al-navegador-integrat)) | 5 min |
| Activitat guiada, pas 7 · un resum del correu, amb l'MCP de Gmail (veure [Prova'l: un resum del correu](#proval-un-resum-del-correu)) | 5 min |
| Activitat · tasca T6: el resum per alumne al full «Lliuraments» | 10 min |
| **Total a classe** | **55 min** (10 min d'explicació, 35 min d'activitat guiada i demostració, i 10 min de tasca) |
| Abans de classe | Recomanat: fer els passos de la consola de Google (veure [Client OAuth a Google Cloud](#1-client-oauth-a-google-cloud)). Són clics, i a classe ocupen bona part dels 25 minuts |
| Fora de classe | Acabar la T6, si no ha donat temps. Opcional: la comanda `/gmail-important` (veure [Una comanda per a Gmail](#3-una-comanda-per-a-gmail)), ≈ 10 min |

Aquest tema es fa el mateix dia que el [tema 05](05%20-%20MCPs.md): entre tots dos, 3 h.

## Dues maneres d'arribar a Google

| | MCP amb OAuth | Navegador integrat |
|---|---|---|
| Qui accedeix | Tu, amb l'abast que autoritzes | Tu, amb tota la teva sessió |
| Com treballa | Crida funcions concretes: `update_values`, per exemple, escriu tot un rang de cel·les en una sola crida | Mira la pàgina i hi fa clics i tecleja, pas a pas, com faries tu |
| Què veu | El que li deixin veure l'abast i les regles de `permissions` | Tot el que veus tu |
| Preparació | Consola de Google Cloud, client OAuth i consentiment | Iniciar sessió, i prou |
| On funciona | Terminal i aplicació d'escriptori | Només a l'aplicació d'escriptori |
| Per a què | Automatismes: funciona sense ningú davant | Treballar conversant, mirant el document |
| Ús al curs | Drive, Sheets i Gmail, a l'activitat guiada; Drive i Sheets, a la T6. Docs i Slides queden configurats per a la teva feina | Demostració guiada |

Un MCP dona a l'agent **funcions específiques**: li passa les dades i rep el resultat, sense haver de mirar cap pantalla. Per això serveix per a automatismes. Amb el navegador, l'agent ha de llegir la pàgina i actuar-hi amb el ratolí i el teclat: no cal configurar res, però hi té tot el que tens tu.

### Què és OAuth?

**OAuth** és un estàndard per donar permís a una aplicació sobre el teu compte **sense donar-li la contrasenya**. És el mecanisme del botó «Continua amb Google» de moltes webs. Funciona en tres passos:

1. L'aplicació (aquí, OpenCode) t'envia a una pàgina de Google, i és allà on inicies sessió. La contrasenya no surt de Google.
2. Google et mostra què demana l'aplicació, l'**abast** (*scope*), i tu ho acceptes. Per exemple, `gmail.readonly` només deixa llegir el correu.
3. Google dona a l'aplicació un **token**: una clau que només serveix per a aquell abast i que pots revocar quan vulguis a <https://myaccount.google.com/permissions>.

A partir d'aquí l'agent actua **en nom teu**, dins de l'abast. L'abast és un límit real, perquè l'aplica Google i no l'agent.

Els **MCP oficials de Google** (Drive, Docs, Sheets, Slides, Gmail, Calendar…) funcionen amb OAuth. Són MCP **remots**: una URL de Google, sense instal·lar res a l'ordinador. Són els que fem servir en aquesta sessió.

> **Repositori de l'activitat guiada:** es fa amb OpenCode obert al repositori **`lliuraments`**, no en un de nou (`cd lliuraments` i `opencode`). El resultat és la tasca T6. Els MCP de Google es configuren de manera global, i l'identificador i el secret del client OAuth es desen a `~/.secrets/`, com el token de GitHub de la sessió 05.

---

## 1. Client OAuth a Google Cloud

Un **client OAuth** identifica l'aplicació que demana permís; aquí, OpenCode. Es crea una vegada a la consola de Google Cloud, amb el compte amb què vols treballar. Cada pas porta l'adreça de la pàgina i el nom dels botons. La consola no té versió en català: els noms són els de la versió en castellà.

1. **Crea un projecte.** A <https://console.cloud.google.com/cloud-resource-manager> crea un projecte (al curs, sota l'organització XTEC). Si ja en tens un, tria'l al selector de la barra de dalt.

2. **Activa les deu API.** Obre cada adreça i prem el botó blau **«Habilitar»**:

   - Google Drive API: <https://console.cloud.google.com/apis/library/drive.googleapis.com>
   - Google Sheets API: <https://console.cloud.google.com/apis/library/sheets.googleapis.com>
   - Drive MCP API (a la biblioteca surt com a «Google Drive MCP»): <https://console.cloud.google.com/apis/library/drivemcp.googleapis.com>
   - Sheets MCP API: <https://console.cloud.google.com/apis/library/sheetsmcp.googleapis.com>
   - Google Docs API: <https://console.cloud.google.com/apis/library/docs.googleapis.com>
   - Docs MCP API: <https://console.cloud.google.com/apis/library/docsmcp.googleapis.com>
   - Google Slides API: <https://console.cloud.google.com/apis/library/slides.googleapis.com>
   - Slides MCP API: <https://console.cloud.google.com/apis/library/slidesmcp.googleapis.com>
   - Gmail API: <https://console.cloud.google.com/apis/library/gmail.googleapis.com>
   - Gmail MCP API: <https://console.cloud.google.com/apis/library/gmailmcp.googleapis.com>

   Cada servei té dues peces: l'API de sempre, que fa la feina, i l'API de l'MCP, que és el servidor amb què parla l'agent. Calen totes dues.

   **Comprova-ho:** a <https://console.cloud.google.com/apis/dashboard>, apartat **«APIs y servicios habilitados»**, hi ha la llista de les API i dels MCP que tens activats al projecte. Hi han de sortir les deu (la captura és d'un projecte que només en té sis).

   ![API i MCP activats](assets/images/captures/06-google-api-habilitades.png)

   ![Activar l'API de l'MCP de Drive](assets/images/captures/06-google-mcp-api.png)

3. **Configura la pantalla de consentiment**, només la primera vegada. A <https://console.cloud.google.com/auth/overview> la consola et demana el nom de l'aplicació, el teu correu i el tipus d'usuaris. Amb un compte de l'organització (XTEC) tria usuaris **interns**. Amb un compte personal tria usuaris **externs** i, després, a <https://console.cloud.google.com/auth/audience> (*Público*), afegeix el teu correu als usuaris de prova: si no, l'autorització falla.

4. **Crea el client.** Al menú *APIs y servicios*, obre **«Credenciales»** (<https://console.cloud.google.com/apis/credentials>), prem **«+ Crear credenciales»** i tria **«ID de cliente de OAuth»**:

   ![Crear credencials](assets/images/captures/06-google-crear-credencials.png)

   Omple el formulari:

   - *Tipo de aplicación*: **«App de escritorio»**.
   - *Nombre*: `OpenCode MCP`.
   - Marca la casella **«Usar este cliente para un agente potenciado por IA»**. Google la demana per als clients que fan servir els seus MCP.
   - Prem **«Crear»**.

   ![Crear el client OAuth](assets/images/captures/06-google-oauth-agent-client.png)

5. **Desa l'identificador i el secret.** El diàleg «Se creó el cliente de OAuth» mostra l'*ID de cliente* i el *Secreto del cliente*, cadascun amb un botó per copiar-lo. El secret només es veu en aquest diàleg: no el tanquis fins que l'hagis desat.

   ![Identificador i secret del client](assets/images/captures/06-google-oauth-secret.png)

   Els desem a `~/.secrets/`, la carpeta del token de GitHub de la sessió 05, amb una ordre que escriu el porta-retalls en un fitxer. Així no hi ha espais ni extensions de més. Per a cada valor:

   1. Enganxa l'ordre al terminal, **sense prémer Intro**.
   2. Al diàleg de Google, prem el botó de copiar del valor.
   3. Torna al terminal i prem Intro.

   macOS, primer l'identificador i després el secret:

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

   A macOS i Linux, deixa'ls llegibles només per a tu: `chmod 600 ~/.secrets/google-client-*.txt`. Si la carpeta `~/.secrets` no existeix, crea-la abans com a la sessió 05 (veure [Els MCPs globals de GitHub i Playwright](05%20-%20MCPs.md#pas-2--els-mcps-globals-de-github-i-playwright)).

   | Fitxer | Contingut |
   |---|---|
   | `~/.secrets/google-client-id.txt` | L'identificador del client (acaba en `.apps.googleusercontent.com`) |
   | `~/.secrets/google-client-secret.txt` | El secret del client (comença per `GOCSPX-`) |

   **Comprova-ho:** `cat ~/.secrets/google-client-id.txt` (a Windows, `Get-Content $HOME\.secrets\google-client-id.txt`) mostra un sol valor que acaba en `.apps.googleusercontent.com`. Després prem **«Aceptar»** al diàleg. Si l'has tancat sense copiar el secret, esborra el client i crea'n un de nou.

## 2. Els MCP de Google

Configurem cinc MCP oficials de Google. Tots cinc es configuren igual i amb el mateix client OAuth; només canvien la URL i l'abast:

| MCP | URL | Abast | Per a què |
|---|---|---|---|
| `google-drive` | `https://drivemcp.googleapis.com/mcp/v1` | `drive` | Crear fitxers i carpetes, cercar, llegir i moure a la paperera |
| `google-sheets` | `https://sheetsmcp.googleapis.com/mcp/v1` | `drive` | Llegir i escriure valors i fórmules en un full |
| `google-docs` | `https://docsmcp.googleapis.com/mcp/v1` | `drive` | Llegir i modificar un document |
| `google-slides` | `https://slidesmcp.googleapis.com/mcp/v1` | `drive` | Llegir i modificar una presentació, i veure'n la miniatura d'una diapositiva |
| `gmail` | `https://gmailmcp.googleapis.com/mcp/v1` | `gmail.modify` | Cercar i llegir correus, etiquetar-los, moure'ls a la paperera, fer esborranys i enviar |

Els MCP de Sheets, Docs i Slides llegeixen i modifiquen, però no tenen cap eina per crear un fitxer nou: el crea l'MCP de Drive.

Són abasts amplis: `drive` arriba a tots els fitxers del teu Drive i `gmail.modify` a tot el correu. Per això hi afegim regles de `permissions`: OpenCode et **demana confirmació** abans de cada accés, excepte per crear fitxers.

Com GitHub i Playwright a la sessió 05, els MCP de Google van a la configuració **global** d'OpenCode: el compte de Google és el teu, no el d'un projecte, i així els tens a `lliuraments` i a qualsevol altre repositori sense tornar-los a configurar.

| Què hi ha | macOS i Linux | Windows |
|---|---|---|
| Els cinc MCP de Google i les seves regles de `permissions` | `~/.config/opencode/opencode.json` | `$HOME\.config\opencode\opencode.json` |
| L'identificador i el secret del client OAuth | `~/.secrets/` | `$HOME\.secrets\` |

Executa aquest prompt a OpenCode dins del projecte:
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

**No has d'editar cap fitxer a mà:** l'agent escriu la configuració. El que et toca és **comprovar el resultat**. L'agent te'l mostra al final; també pots obrir el fitxer global. Si el teu fitxer global és `opencode.jsonc` (amb comentaris), l'agent ha de fer servir aquest: comprova que no n'ha creat un altre al costat. Cada MCP ha de quedar així, amb la seva URL i el seu abast:

```json
"google-sheets": {
  "type": "remote",
  "url": "https://sheetsmcp.googleapis.com/mcp/v1",
  "oauth": {
    "client_id": "{file:~/.secrets/google-client-id.txt}",
    "client_secret": "{file:~/.secrets/google-client-secret.txt}",
    "scope": "https://www.googleapis.com/auth/drive"
  }
}
```

I, a `permissions`, les sis regles noves, després de les que ja hi hagués:

```json
{ "action": "google-drive_*", "resource": "*", "effect": "ask" },
{ "action": "google-drive_create_file", "resource": "*", "effect": "allow" },
{ "action": "google-drive_share_file", "resource": "*", "effect": "deny" },
{ "action": "google-drive_request_access", "resource": "*", "effect": "deny" },
{ "action": "gmail_*", "resource": "*", "effect": "ask" },
{ "action": "gmail_create_filter", "resource": "*", "effect": "deny" }
```

Al fitxer no hi ha cap clau: amb `{file:…}`, OpenCode llegeix l'identificador i el secret de `~/.secrets/` cada vegada que arrenca. Al repositori `lliuraments` només canvia `AGENTS.md`, amb les dues línies de la secció `# MCPs`.

Escriu `/reload` a OpenCode.

### On es defineixen els permisos

El que l'agent pot fer amb el teu compte de Google es decideix en tres llocs. Els dos primers són **permisos**: els aplica algú altre i l'agent no els pot saltar. El tercer és una **instrucció**.

| Límit | On es defineix | Qui l'aplica |
|---|---|---|
| Abast (*scope*) | Al camp `scope` del bloc `oauth` de cada MCP, a la configuració d'OpenCode. L'acceptes a la pantalla de permís de Google | Google |
| Regles de `permissions` | A la configuració d'OpenCode: `allow`, `ask` o `deny` per a cada eina | OpenCode |
| Instrucció | A `AGENTS.md` o al prompt | Ningú: l'agent la pot saltar |

- **L'abast** `drive` deixa veure, crear, modificar i moure a la paperera qualsevol fitxer del teu Drive. L'abast `gmail.modify` deixa llegir el correu, etiquetar-lo, moure'l a la paperera, fer esborranys i enviar; no deixa esborrar-lo definitivament.
- **Les regles de `permissions`** decideixen què passa amb cada eina. El nom d'una eina d'un MCP és `<servidor>_<eina>`: `google-drive_create_file`. La primera regla de cada MCP posa totes les seves eines en `ask`; les següents hi fan excepcions. Quan dues regles coincideixen, **guanya l'última**.

| Efecte | Eines | Què passa |
|---|---|---|
| `allow` | Crear fitxers i carpetes a Drive | Es fa sense preguntar |
| `ask` | La resta d'eines de Drive (cercar, llegir, moure a la paperera…) i totes les de Gmail, també enviar | OpenCode et demana confirmació cada vegada |
| `deny` | Compartir fitxers, demanar accés i crear filtres de correu | L'agent ni tan sols veu l'eina |

- Quan una eina és en `ask`, OpenCode s'atura i mostra què vol fer l'agent. Pots respondre **«Allow once»** (només aquesta vegada), **«Allow always»** (queda desat per al projecte i no torna a preguntar) o **«Reject»**.
- La confirmació és **per crida**: si acceptes una cerca, l'agent rep tots els resultats. Llegeix què vol cercar abans d'acceptar.
- Amb `ask` cal algú davant: en una execució no interactiva (`opencode run`), l'eina queda rebutjada. Per a un automatisme, l'eina que necessiti ha de ser en `allow`.
- Els MCP de Sheets, Docs i Slides no tenen cap regla: llegeixen i escriuen sense preguntar als fitxers dels quals tenen l'identificador. Normalment l'aconsegueixen creant el fitxer o cercant-lo, i la cerca sí que pregunta.
- Les regles globals **se sumen** a les de l'`opencode.json` de cada projecte: a `lliuraments` continua valent la regla del `git push` de la T1.

Per canviar què pot fer l'agent, canvia les regles o l'abast i escriu `/reload`. Si canvies l'abast, torna a autoritzar l'MCP.

### Autoritza l'accés

L'autorització es fa **una vegada per MCP, al terminal**:

```bash
opencode mcp auth google-drive
```

S'obre el navegador. Tria el teu compte i, a la pantalla «… sol·licita accedir al teu Compte de Google», prem **«Permet»**. El navegador mostra «Authorization successful» i el terminal, `Connected to google-drive`: ja pots tancar la pestanya.

![Autorització feta](assets/images/captures/06-google-autoritzat.png)

Després fes el mateix amb els altres quatre:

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

La pantalla diu quin permís dones. Per a Drive, Sheets, Docs i Slides: «Veure, editar, crear i suprimir tots els teus fitxers de Google Drive». Per a Gmail: «Llegir, redactar i enviar correus electrònics des del teu compte de Gmail».

Si ja havies autoritzat un MCP i n'has canviat l'abast, l'ordre pregunta «Re-authenticate?»: respon «Yes».
 Els tokens queden desats a la configuració d'OpenCode del teu usuari.

**Comprova-ho:** `opencode mcp list` (al terminal) mostra `google-drive`, `google-sheets`, `google-docs`, `google-slides` i `gmail` amb `connected`. Si la llista surt buida, torna a executar l'ordre: la primera vegada el servidor encara pot estar arrencant.

Si el terminal diu `OAuth state mismatch` o el navegador mostra «Authorization failed», has fet servir una pestanya d'un intent anterior: tanca-la i torna a executar l'ordre.

### Prova'l: un full de notes

Abans de fer-lo servir al projecte, comprova que els MCP creen i escriuen. Executa aquest prompt a OpenCode dins del projecte:
```text
Fes servir els MCP de Google Drive i Google Sheets. Crea a Google Drive un full de càlcul nou anomenat "Notes" i omple'l amb dades de 10 alumnes ficticis de l'assignatura "Llenguatges de programació", amb notes també fictícies de dues pràctiques i un examen.
La fila 1 són les capçaleres: Alumne, Pràctica 1, Pràctica 2, Examen, Nota final. La fila 2 són els percentatges de ponderació: 20% (pràctica 1), 30% (pràctica 2) i 50% (examen). Els alumnes van a partir de la fila 3. Escriu les notes com a nombres, no com a text.
Calcula la nota final de cada alumne amb una fórmula que faci servir les cel·les dels percentatges de la fila 2, de manera que canviar una nota o un percentatge actualitzi les notes finals automàticament.
Quan acabis, dona'm l'enllaç del full.
```

![El full «Notes» que ha creat l'agent](assets/images/captures/06-google-full-notes.png)

**Comprova-ho:** obre l'enllaç que et dona l'agent. Les notes finals han de ser fórmules: canvia un percentatge de la fila 2 i mira com canvien totes. Mira també que hi siguin les cinc capçaleres: si en falta alguna, demana-la a l'agent. El full és a l'arrel de «La meva unitat» del teu Drive. Per comprovar les regles, demana a l'agent que cerqui al teu Drive una carpeta que ja tinguis: OpenCode et demana confirmació abans de cercar.

> ⚠️ **Privacitat: què veu l'agent.** Tot el que l'agent llegeix, amb un MCP o a la pàgina, s'envia al proveïdor del model. Amb l'abast `drive`, una cerca torna el títol i un fragment de qualsevol document del teu Drive: per això les regles fan que OpenCode pregunti abans. Mantén les regles, llegeix cada confirmació abans d'acceptar-la, fes les proves amb dades inventades i, a la feina real, fes servir **identificadors anònims en lloc de dades personals**.

## Demostració: el full, al navegador integrat

> Pas 6 de l'activitat guiada, com a demostració. Cal l'aplicació d'escriptori d'OpenCode: l'OpenCode de terminal no té navegador integrat (veure [MCP de Playwright](05%20-%20MCPs.md#4-mcp-de-playwright), a la sessió 05).

El full «Notes» que l'agent acaba de crear amb els MCP també es pot obrir al navegador integrat, al costat de la conversa. No cal client OAuth ni cap clau: el professor hi inicia sessió amb el seu compte de Google, una vegada, i l'agent treballa sobre la pàgina que tots dos veuen.

Exemples del que s'hi pot demanar:

- «Quins alumnes tenen la nota final per sota de 5?»
- «Ordena la taula per la nota final, de més a menys.»
- «Afegeix una columna Observacions.»

| | MCP de Google | Navegador integrat |
|---|---|---|
| Com treballa | Crida funcions concretes de l'MCP | Mira la pàgina i hi fa clics, pas a pas |
| Què veu l'agent | El que tornen les eines permeses, amb l'abast autoritzat | Tot el que hi ha a la teva sessió de Google |
| Què pot fer | El que permeten l'abast i les regles de `permissions` | Tot el que pots fer tu amb el ratolí i el teclat |
| Sense ningú davant | Sí | No |

> ⚠️ **Privacitat.** El que l'agent llegeix a la pàgina s'envia al proveïdor del model, i al navegador no hi ha cap regla que li amagui res. Un full de notes té dades d'alumnes: per a la demostració, dades inventades; a la feina real, identificadors anònims en lloc de dades personals.

Amb els MCP hi ha dos **permisos** que limiten l'agent: l'abast i les regles de `permissions` (veure [On es defineixen els permisos](#on-es-defineixen-els-permisos)). Amb el navegador no n'hi ha cap: l'únic límit és el que li dius, i això és una **instrucció**. Una instrucció normalment se segueix, però l'agent la pot saltar, i un text maliciós dins d'un document el pot convèncer del contrari. Limita amb permisos, no només amb instruccions.

## Prova'l: un resum del correu

> Pas 7 de l'activitat guiada, amb l'MCP de Gmail que has configurat i autoritzat als passos 3 i 4.

> ⚠️ **Privacitat.** Quan l'agent llegeix o resumeix correus, el contingut s'envia al proveïdor del model. Si el compte de l'escola té correus amb dades d'alumnes o famílies, fes aquest pas amb un **compte personal o de proves**.

OpenCode et demanarà confirmació abans de cercar i de llegir els correus. Executa aquest prompt a OpenCode dins del projecte:
```text
Fes servir l'MCP de Gmail per resumir els 10 correus més importants dels dos últims dies. Mostra'n l'assumpte.
```

**Comprova-ho:** demana-li que t'enviï a tu mateix un correu amb el resum. OpenCode et mostra el correu i et demana confirmació abans d'enviar-lo: sense el teu sí, no surt.

## Una configuració més restrictiva

La configuració de l'activitat confia en tu: l'agent pot arribar a tot el Drive i a tot el correu, i ets tu qui accepta o rebutja cada accés. Si vols que el límit no depengui de cap confirmació (un compte amb dades sensibles, o un automatisme sense ningú davant), tanca-ho amb l'abast i amb `deny`:

| | A l'activitat | Més restrictiva |
|---|---|---|
| Abast de Drive, Sheets, Docs i Slides | `drive`: tots els fitxers | `drive.file`: només els fitxers creats amb aquest client |
| Abast de Gmail | `gmail.modify` | `gmail.readonly`: només llegir |
| Regles | `ask` per a gairebé tot | `deny` per a tot, i `allow` només per a les eines que calen |

```json
{ "action": "google-drive_*", "resource": "*", "effect": "deny" },
{ "action": "google-drive_create_file", "resource": "*", "effect": "allow" },
{ "action": "gmail_*", "resource": "*", "effect": "deny" },
{ "action": "gmail_search_threads", "resource": "*", "effect": "allow" },
{ "action": "gmail_get_thread", "resource": "*", "effect": "allow" },
{ "action": "gmail_get_message", "resource": "*", "effect": "allow" },
{ "action": "gmail_list_labels", "resource": "*", "effect": "allow" }
```

Amb aquestes regles i aquests abasts, l'MCP de Drive només pot crear fitxers i carpetes, i l'MCP de Gmail només pot cercar i llegir. Té un cost: l'agent no pot desar res en una carpeta que ja tinguis, només a l'arrel de «La meva unitat» o en una carpeta que hagi creat ell mateix. Després de canviar l'abast, torna a autoritzar l'MCP.

No és un pas de l'activitat.

## 3. Una comanda per a Gmail

> **Ampliació.** Aquest apartat no es fa a classe, i la T6 no el necessita.


Crea l'arxiu `.agents/commands/gmail-important.md`. OpenCode només troba les comandes a `.opencode/`: si `lliuraments` encara no té l'enllaç `.opencode` → `.agents`, crea'l com a la sessió 02 (veure [Compartir l'arnès amb altres programes](02%20-%20Harness%20Engineering.md#9-compartir-larnès-amb-altres-programes-agents)).

```markdown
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

Escriu `/reload` perquè OpenCode carregui la comanda i executa `/gmail-important`.

> Fixa't que l'última línia de la comanda és una **instrucció**: l'agent normalment la segueix, però un correu maliciós podria intentar convèncer-lo del contrari. Les regles de `permissions` són **permisos**: encara que l'agent ho intentés, OpenCode et demanaria confirmació abans de modificar o enviar res.

## Tasca de la sessió · Projecte «Lliuraments» (T6)

Amb els MCP configurats i provats, a la T6 l'agent crea el full «Lliuraments» i hi escriu el resum per alumne del projecte. L'enunciat de la T6 és a [enunciats/06 - Tasca T6.md](../enunciats/06%20-%20Tasca%20T6.md).

## Resum

- Dues maneres d'arribar a Google: un MCP amb OAuth (funcions concretes, amb l'abast que autoritzes) i el navegador integrat (tu, amb tota la sessió).
- Els MCP oficials de Google (Drive, Sheets, Docs, Slides, Gmail…) són remots i funcionen amb OAuth: un client a Google Cloud, una autorització al navegador i res a instal·lar.
- L'MCP serveix per a automatismes; el navegador integrat, per treballar conversant, i només a l'aplicació d'escriptori.
- L'identificador i el secret del client OAuth, a `~/.secrets/`. La configuració hi fa referència amb `{file:…}` i no conté cap clau.
- Els MCP de Google van a la configuració global, com GitHub i Playwright: el compte és teu, no d'un projecte. L'agent escriu la configuració i tu en comproves el resultat.
- Tot el que l'agent llegeix arriba al proveïdor del model: dades inventades a les proves, i identificadors anònims en lloc de dades personals.
- Els permisos es defineixen a la configuració d'OpenCode: l'abast (`scope`), que aplica Google, i les regles de `permissions` (`allow`, `ask`, `deny`), que aplica OpenCode. Amb `ask`, l'agent arriba a tot però tu confirmes cada accés. Limita l'agent amb permisos, no només amb instruccions.
