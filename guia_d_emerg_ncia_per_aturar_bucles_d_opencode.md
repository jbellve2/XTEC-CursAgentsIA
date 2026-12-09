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