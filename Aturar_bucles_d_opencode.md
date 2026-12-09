# Guia d'emergència: Aturar bucles i consum de tokens a OpenCode

## ⚡ Solució ràpida

En cas que vegis que s'estan consumint tokens sense parar i no estàs fent res, probablement el opencode estigui executant en 2n pla algun agent que ha entrat en bucle i no pot parar. Per fer-lo parar,
Executa aquesta ordre una sola vegada al terminal per crear la comanda `reset-opencode` al teu sistema (per a Zsh; si fas servir Bash, canvia `~/.zshrc` per `~/.bashrc`):

```bash
pkill -9 -f opencode; rm -rf ~/.local/share/opencode ~/.local/state/opencode ~/.cache/opencode && echo "✅ OpenCode aturat i estat netejat"
```

O pots crear un àlies i sempre que vegis que es consumeixen tokens en segon pla o que un agent entra en bucle, només has d'escriure al terminal:

```bash
echo 'alias reset-opencode="pkill -9 -f opencode; rm -rf ~/.local/share/opencode ~/.local/state/opencode ~/.cache/opencode && echo \"✅ OpenCode aturat i estat netejat\""' >> ~/.zshrc && source ~/.zshrc
reset-opencode
```

---

## 🛠️ Instruccions manuals pas a pas

Si prefereixes fer-ho manualment o verificar què està passant:

1. **Mata tots els processos d'OpenCode actius:**
   ```bash
   pkill -9 -f opencode
   ```
   *Comprovació:* Executa `ps -ea | grep opencode` i assegura't que no apareix cap procés.

2. **Esborra l'estat de sessions i cues en segon pla** (no esborra la teva configuració de `~/.config/opencode/opencode.json` ni la teva clau API):
   ```bash
   rm -rf ~/.local/share/opencode ~/.local/state/opencode ~/.cache/opencode
   ```
   *Comprovació:* Executa `ls -d ~/.local/share/opencode ~/.local/state/opencode ~/.cache/opencode 2>/dev/null` i verifica que no retorna cap carpeta.

3. **Comprova que no queden connexions de xarxa obertes cap al servidor:**
   ```bash
   ss -tp | grep opencode
   ```
   *Comprovació:* No ha d'aparèixer cap connexió activa (`ESTAB`).

4. **Arrenca OpenCode en un directori neutre abans de tornar al projecte:**
   ```bash
   cd /tmp && opencode
   ```
   *Comprovació:* Revisa el marcador de `Recent usage` durant 30 segons per confirmar que les crides i els tokens es mantenen completament aturats abans de tornar a la carpeta del teu projecte.



## Per què pot passar?

### 1. Per què l'agent pot entrar en bucle?

* **Un requisit matemàticament impossible de complir:** L'agent *Orchestrator* està programat per repetir un cicle automàtic (`Implementer` → `Tester` → `Review`) fins que totes les tasques del projecte passen els tests. La tasca **Problemàtica** pot exigir cel·les de $44 \times 44\text{ px}$ en una pantalla de $320\text{ px}$ d'amplada, però $9 \times 44\text{ px} = 396\text{ px}$ no hi caben sense *scroll* horitzontal. Cada vegada que falla el test, torna a engegar el cicle des de zero.
* **Confusió d'eines (*Tool-calling loop*):** En alguns torns, el model crida repetidament `opencode.session.move` cap al mateix directori perquè perd la referència de l'estat entre subagents, gastant milions de tokens de context en cada reintent.

### 2. Per què s'executa en segon pla encara que no facis res?

* **Arquitectura client-servidor d'OpenCode:** OpenCode no és només la finestra de text que veus a la pantalla; per sota arrenca un procés servidor en segon pla (`opencode.exe` / `opencode-pty`). Encara que tanquis una pestanya o obris una sessió en blanc, el servidor manté vives les sessions anteriors i continua executant les tasques que tenien pendents.

### 3. Per què torna a arrencar tot sol cada vegada que obris OpenCode?

* **Persistència d'estat al disc:** OpenCode desa automàticament l'estat de les sessions actives, els missatges pendents i les cues dels subagents a `~/.local/share/opencode` i `~/.local/state/opencode`. En obrir el programa de nou, llegeix aquestes carpetes, i veu que hi ha una execució "inacabada" i la repré automàticament sense demanar permís. En esborrar aquestes carpetes, s'elimina la memòria de la tasca pendent i el bucle desapareix.

### 4. Com evitar que torni a passar

* **Revisa els criteris d'acceptació abans de llançar un *Task loop*:** Assegura't que no hi ha restriccions contradictòries o físicament impossibles entre els tests i el codi que demanes.
* **Posa límits explícits al *prompt* de l'Orchestrator:** Afegeix sempre una regla de seguretat com ara: *"Si una mateixa tasca falla 2 vegades seguides, atura el cicle complet i demana intervenció humana"*.