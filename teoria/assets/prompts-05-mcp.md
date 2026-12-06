# Prompts · Sessió 05 · MCPs: GitHub, Playwright i MCP propi

Prompts de [05 - MCPs GitHub, Playwright i MCP propi](../05%20-%20MCPs%20GitHub,%20Playwright%20i%20MCP%20propi.md), en ordre i preparats per copiar i enganxar.

**Com fer-los servir**

- Els blocs `text` van a **OpenCode**, obert dins la carpeta del repositori (`lliuraments`; el docent fa la demostració en un repositori seu de proves). Els blocs `bash` van al **terminal**.
- Enganxa **un prompt cada vegada**, en ordre, i fes la comprovació abans de passar al següent.
- Els prompts són en català, però demanen en **anglès** el codi, els noms de fitxers i funcions i el contingut dels fitxers que es creen. Els noms que ja surten als prompts (`submit_task_report`, `opencode.json`, `"done"`…) no es tradueixen.
- Després de canviar `opencode.json`, els agents o el codi d'un MCP, escriu `/reload` a OpenCode. Sortir i tornar a entrar no n'hi ha prou: el servidor d'OpenCode continua en marxa.

---

## Activitat guiada · Token i MCP globals

Es fa amb el docent, amb OpenCode obert a l'arrel del projecte `lliuraments`.

### Pas 0 · El token de GitHub

Guarda el token de GitHub **fora del projecte**, a `~/.secrets/github_token` (només el valor, una sola línia). A macOS, amb el token copiat:

```bash
mkdir -p ~/.secrets && chmod 700 ~/.secrets
pbpaste > ~/.secrets/github_token && chmod 600 ~/.secrets/github_token
```

A Linux (escriu l'ordre, Enter, enganxa el token i Enter):

```bash
mkdir -p ~/.secrets && chmod 700 ~/.secrets
read -rs TOKEN && printf '%s' "$TOKEN" > ~/.secrets/github_token && unset TOKEN
chmod 600 ~/.secrets/github_token
```

A Windows (PowerShell), amb el token copiat:

```powershell
New-Item -ItemType Directory -Force "$HOME\.secrets" | Out-Null
[IO.File]::WriteAllText("$HOME\.secrets\github_token", (Get-Clipboard).Trim())
```

### Pas 1 · MCPs globals de GitHub i Playwright

S'instal·len a la configuració global d'OpenCode: serviran per a tots els projectes.

```text
Afegeix els MCPs de GitHub i de Playwright a la configuració global d'OpenCode (~/.config/opencode/opencode.json), perquè estiguin disponibles a tots els projectes, seguint la documentació oficial:
https://github.com/github/github-mcp-server
https://github.com/microsoft/playwright-mcp
Si el fitxer ja existeix, conserva'n la resta de configuració. No toquis l'opencode.json d'aquest projecte.
Per a l'MCP de GitHub, llegeix el token amb {file:~/.secrets/github_token} i no escriguis mai el token a cap fitxer de configuració.
Afegeix a l'AGENTS.md d'aquest projecte (crea'l si no existeix) aquesta secció, exactament en anglès:
# MCPs
- GitHub MCP: configured globally; the token is read from ~/.secrets/github_token. Never write the token in any file.
- Playwright MCP: available to inspect, debug and interact with websites.
```

OpenCode et demanarà permís per escriure fora del projecte: accepta-ho només per a aquest fitxer.

**Comprova-ho:** escriu `/reload` a OpenCode i executa `opencode mcp list` al terminal: `github` i `playwright` connectats. El token no surt a cap fitxer de configuració.

### Pas 2 · Metadades del repositori

```text
Fes servir l'MCP de GitHub per obtenir les metadades del repositori git al qual pertany aquesta carpeta.
```

---

## Demostració del docent · Issues, Playwright i `computer-use`

Els passos 3 a 5 els fa el docent en un repositori seu de proves; els alumnes miren.

### Pas 3 · Sis issues

Abans, crea `webs/` i copia-hi [`todo-app.html`](todo-app.html).

```text
Fes servir l'MCP de GitHub per crear sis issues separades al repositori actual sobre la pàgina @webs/todo-app.html, una per cada bug d'aquesta llista.
Escriu títols i descripcions en català, amb els passos per reproduir-lo, el comportament actual i l'esperat.
No modifiquis el codi ni creïs cap pull request.
1. Les tasques desades no es recuperen en tornar a obrir la pàgina.
2. Els filtres «Pendents» i «Completades» mostren les tasques invertides.
3. En esborrar una tasca, desapareixen totes les altres.
4. El comptador de tasques pendents mostra un valor incorrecte.
5. Es poden afegir tasques buides tot i mostrar-se un avís.
6. El botó «Esborra completades» no funciona.
```

**Comprova-ho:** hi ha sis issues obertes a GitHub.

### Pas 4 · Playwright

En un altre terminal, des del repositori de la demostració (port 3000):

```bash
npx serve webs
```

```text
Fes servir l'MCP de Playwright per obrir http://localhost:3000/todo-app.html. Afegeix tres tasques, esborra'n una i explica què passa amb les altres. Fes una captura de pantalla i digues si es reprodueix el bug «En esborrar una tasca, desapareixen totes les altres».
```

### Pas 5 · MCP d'escriptori `computer-use`

Abans, revisa els permisos del teu sistema (veure [MCP d'escriptori: `computer-use`](../05%20-%20MCPs%20GitHub,%20Playwright%20i%20MCP%20propi.md#5-mcp-descriptori-computer-use), «Requisits i permisos»). A macOS, dona permís d'**Accessibilitat** i de **Gravació de pantalla** (i, si vols, de **Monitoratge de l'entrada**) a l'aplicació des d'on executes OpenCode. A Linux, instal·la les eines de la teva sessió (X11 o Wayland) i AT-SPI. A Windows no cal res més. No toquis el ratolí ni el teclat mentre treballa; `ctrl+alt+escape` l'atura.

```text
Afegeix a l'opencode.json d'aquest projecte l'MCP computer-use, seguint https://github.com/zavora-ai/computer-use-mcp:
- MCP local a mcp.servers amb l'ordre ["npx", "-y", "@zavora-ai/computer-use-mcp"] i "disabled": false.
- A "environment", COMPUTER_USE_ALLOWED_APPS amb només la calculadora d'aquest sistema operatiu i COMPUTER_USE_FS_ROOTS amb ".".
- No toquis els altres MCPs.
Afegeix a la secció # MCPs d'AGENTS.md aquesta línia, exactament en anglès:
- computer-use MCP: desktop control, only for the apps listed in COMPUTER_USE_ALLOWED_APPS. Disable it ("disabled": true) when not in use.
```

**Comprova-ho:** escriu `/reload` a OpenCode; `opencode mcp list` mostra `computer-use` connectat.

```text
Fes servir l'eina doctor de l'MCP computer-use i explica'm quins permisos o dependències falten en aquest ordinador i com activar-los.
```

```text
Fes servir l'MCP computer-use per obrir la calculadora del sistema.
Abans de cada clic, assegura't que la calculadora és la finestra activa i que és per damunt de les altres; si no ho és, activa-la i torna-ho a comprovar.
Calcula 128 × 37 fent clic als botons, no amb el teclat. Abans de fer clic per coordenades, mira a la descripció de l'eina si espera coordenades de pantalla o relatives a la finestra. Si les has tret d'una captura de la finestra i l'eina en vol de pantalla, suma-hi la posició de la finestra. Si pots, fes clic als botons pel seu nom (accessibilitat) en lloc de per coordenades.
Fes una captura del resultat, llegeix el número que mostra i comprova que és correcte. Després tanca la calculadora.
```

**Comprova-ho:** el resultat és 4736. Demana-li que obri el navegador: ha de dir que no té permís. Quan acabis, posa `"disabled": true` a `computer-use` i escriu `/reload` a OpenCode.

---

# Tasca T5 · Projecte «Lliuraments»

La T5 és la pràctica de la sessió: una issue de principi a fi (creada, implementada amb `/next-task` i tancada), una captura amb Playwright i l'MCP propi `task-contract`, tot al repositori `lliuraments`. Tots els prompts són a l'enunciat, en ordre i a punt per copiar.

👉 [enunciats/05 - Tasca T5.md](../../enunciats/05%20-%20Tasca%20T5.md)
