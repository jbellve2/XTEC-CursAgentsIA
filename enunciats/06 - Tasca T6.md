# T6 · Projecte «Lliuraments»

> Enunciat de la tasca de la sessió 06. La teoria i la pràctica són a [06 - Serveis de Google per a agents](../teoria/06%20-%20Serveis%20de%20Google%20per%20a%20agents.md): els enllaços «veure …» d'aquest enunciat porten a l'apartat corresponent d'aquests apunts.

**Objectiu:** que l'agent publiqui el resum per alumne en un full de càlcul.

**Temps:** 10 min a classe, amb els MCP de Google ja configurats i provats a l'activitat guiada (veure [MCP de Google: Drive, Sheets i Gmail](../teoria/06%20-%20Serveis%20de%20Google%20per%20a%20agents.md#2-mcp-de-google-drive-sheets-i-gmail)). Si a classe no has acabat la configuració del client OAuth, la pots acabar fora de classe.

> 📋 Els prompts de la T6 són a [`assets/prompts-06-google.md`](../teoria/assets/prompts-06-google.md), apartat T6.

1. **Crea i omple el full «Lliuraments».** Amb OpenCode obert a l'arrel del projecte `lliuraments`, executa aquest prompt:

   ```text
   Fes servir els MCP de Google Drive i Google Sheets. Crea a Google Drive un full de càlcul nou anomenat "Lliuraments".
   Llegeix data/lliuraments.json i escriu-hi una fila per alumne amb: nom, pràctiques lliurades dins del termini, lliurades tard i pendents.
   La fila 1 és la capçalera: Alumne, Lliurades, Tard, Pendents. Els alumnes van a partir de la fila 2.
   Quan acabis, dona'm l'enllaç del full.
   ```

   Obre l'enllaç i comprova que el full té una fila per alumne: tria'n un i compara els seus tres números amb `data/lliuraments.json`.

2. Comparteix el full amb el professor (només lectura): a Google Sheets, botó «Comparteix».
3. **Actualitza `AGENTS.md`.** Cada tasca que afegeix una peça al projecte l'ha de deixar documentada, perquè `AGENTS.md` és sempre al context dels agents. Amb OpenCode obert a l'arrel del projecte `lliuraments`, executa aquest prompt:

   ```text
   Revisa AGENTS.md comparant-lo amb l'estat actual del projecte (carpetes, arnès de .agents/, opencode.json i package.json, inclosos els arxius nous que encara no són a git) i actualitza'l perquè reflecteixi el que hem afegit en aquesta tasca. Canvia només el que ja no sigui cert o hi falti; no reescriguis la resta. Escriu-lo en anglès.
   ```

   Comprova que a la secció `# MCPs` hi surten els MCP de Google, que diu que estan configurats de manera global i quin full fa servir el projecte.

4. Demana a l'agent el commit, l'etiqueta `t6` i el push (veure [Git sense comandes](../teoria/01%20-%20Agents%20IA%20i%20OpenCode.md#17-git-sense-comandes)). Al repositori no hi ha res de Google: els MCP són a la configuració global d'OpenCode i les credencials a `~/.secrets/`. Del pas guiat, al repositori només hi queden les línies d'`AGENTS.md`.

**Lliurable:** enllaç al full i enllaç a l'etiqueta `t6` de `lliuraments`, amb `AGENTS.md` actualitzat i els MCP de Google a la secció `# MCPs`.

**Ampliació (opcional):**

- Posa les regles del full a `AGENTS.md`: quines columnes té, que no s'esborren files i que es pregunta abans de sobreescriure una cel·la amb dades. Serveixen igual per als MCP que per al navegador integrat.
- Crea la comanda `/gmail-important`, que mostra els 10 correus més importants (veure [Una comanda per a Gmail](../teoria/06%20-%20Serveis%20de%20Google%20per%20a%20agents.md#3-una-comanda-per-a-gmail)).
