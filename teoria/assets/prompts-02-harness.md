# Prompts · Sessió 02 · Harness Engineering

Prompts de [02 - Harness Engineering](../02%20-%20Harness%20Engineering.md), en ordre i preparats per copiar i enganxar.

**Com fer-los servir**

- Els blocs `text` van a **OpenCode**, obert dins la carpeta del repositori (`ia-02-harness-sdd` per a l'exemple, `lliuraments` per a la tasca). Els blocs `bash` i `powershell` van al **terminal**.
- Enganxa **un prompt cada vegada**, en ordre, i fes la comprovació abans de passar al següent.
- Els prompts són en català, però demanen en **anglès** el contingut dels fitxers que es creen (agents, comandes, skills, `AGENTS.md`, codi) i els noms de fitxers, funcions i claus JSON. Els noms que ja surten als prompts (`orchestrator`, `PLAN.md`, `[ready]`…) no es tradueixen.
- Després de crear o canviar agents, comandes o skills, escriu `/reload` a OpenCode perquè els carregui. Sortir i tornar a entrar no n'hi ha prou: el servidor d'OpenCode continua en marxa.

---

## Exemple · L'arnès d'exemple en marxa

### `.gitignore`

El mateix de la sessió 01, al repositori nou `ia-02-harness-sdd`.

```text
Crea un .gitignore per a aquest projecte que ignori .secrets/, keys.env, *.env, node_modules/ i .DS_Store. Després fes-ne commit amb el missatge "chore: add .gitignore" i fes push.
```

### El rellotge de mostra

Perquè hi hagi alguna cosa per auditar, copia [clock-audit.html](clock-audit.html), d'aquesta mateixa carpeta, al repositori nou amb el nom `webs/clock.html` (veure [L'arnès d'exemple en marxa](../02%20-%20Harness%20Engineering.md#10-larnès-dexemple-en-marxa), pas 1). És un rellotge amb errors posats expressament.

### Copia l'arnès d'exemple i crea l'enllaç

Al terminal, dins la carpeta del teu repositori, copia la carpeta `teoria/.agents` del repositori del curs i crea l'enllaç `.opencode` → `.agents` (veure [L'arnès d'exemple en marxa](../02%20-%20Harness%20Engineering.md#10-larnès-dexemple-en-marxa), pas 2). Sense l'enllaç, OpenCode no troba els agents ni les comandes.

```bash
cp -R <repositori-del-curs>/teoria/.agents .
ln -s .agents .opencode
```

```powershell
Copy-Item -Recurse <repositori-del-curs>\teoria\.agents .
cmd /c mklink /D .opencode .agents
```

Escriu `/reload` perquè OpenCode carregui l'arnès.

**Comprova-ho:** amb MAJ + TAB apareix l'agent `coordinator`, i escrivint `/` hi ha `/implement`, `/review`, `/explain` i `/commit`.

### Crea la comanda `/audit`

Amb l'agent `build`:

```text
Crea l'arxiu .agents/commands/audit.md amb exactament aquest contingut, sense afegir-hi ni treure'n res:
---
description: Audit a file, a folder or the whole project and report problems. Read-only.
agent: code_reviewer
subagent: true
---

Audit this project and report the problems you find. Do not change any file.

Request: $ARGUMENTS

- Target: the file or folder named in the request. If there is none, the whole project, without `.agents/`, `.git/` and `node_modules/`.
- Focus: security, interface, patterns, accessibility or performance, as named in the request, in any language. Report only findings of that focus. If no focus is named, do a general audit.
- Report at most 10 findings, the most serious first. Use this format instead of your usual answer format, one line per finding: severity (high, medium or low), file and line, the problem, and the proposed fix.
- If the project is large, audit the main files and list the ones you skipped.
- Write the report in Catalan.
```

Escriu `/reload` perquè OpenCode carregui la comanda.

### Fes servir `/audit`

```text
/audit @webs/clock.html
```

```text
/audit @webs/clock.html seguretat
```

**Comprova-ho:** cada informe té com a màxim deu troballes, amb fitxer i línia. L'auditoria no ha modificat `webs/clock.html`: el revisor no pot editar.

### `/implement` · Corregeix les troballes

A la mateixa sessió, just després de l'auditoria de seguretat, perquè l'informe encara és a la conversa:

```text
/implement Corregeix a webs/clock.html les troballes de l'informe de seguretat
```

Si només en vols corregir una, o l'informe ja no és a la conversa:

```text
/implement A webs/clock.html, corregeix aquesta troballa de l'auditoria: <enganxa aquí la línia de la troballa>
```

**Comprova-ho:** el `coordinator` fa un pla i delega als subagents. Obre `webs/clock.html` al navegador: el rellotge continua funcionant. Torna a executar `/audit @webs/clock.html seguretat`: les troballes han desaparegut.

---

# Tasca T2 · Projecte «Lliuraments»

La T2 és la pràctica de la sessió: munta de zero l'arnès SDD al repositori `lliuraments`. Tots els prompts són a l'enunciat, en ordre i a punt per copiar.

👉 [enunciats/02 - Tasca T2.md](../../enunciats/02%20-%20Tasca%20T2.md)
