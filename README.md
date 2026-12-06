# Programació amb agents IA

Material del curs «Programació amb agents IA» (XTEC), pensat per a docents de cicles formatius: apunts, diapositives i enunciats de vuit temes. Tot el contingut és en català.

El curs es fa amb [OpenCode](https://opencode.ai) i gira al voltant d'un sol projecte, «Lliuraments»: una aplicació web i una eina de terminal perquè un docent porti el seguiment de les pràctiques lliurades. Cada tema hi afegeix una peça.

## Per on començar

- **[teoria/README.md](teoria/README.md)**: el calendari, la taula de temes, els requisits previs i la descripció del projecte «Lliuraments».
- **[teoria/01 - Agents IA i OpenCode.md](teoria/01%20-%20Agents%20IA%20i%20OpenCode.md)**: el primer tema, amb la instal·lació.

## Què hi ha

| Carpeta | Contingut |
|---|---|
| [`teoria/`](teoria/) | Apunts de cada tema (`0X - Títol.md`) i el guió del [projecte final](teoria/Projecte%20final.md) |
| [`teoria/assets/`](teoria/assets/) | Prompts per copiar a classe (`prompts-0X-….md`, numerats `TX.n`), imatges i arxius de partida |
| [`diapositives/`](diapositives/) | Les diapositives de cada tema (`0X - Títol.pptx`), amb el mateix títol que els apunts |
| [`enunciats/`](enunciats/) | L'enunciat de la tasca de cada tema (`0X - Tasca TX.md`) |

El número `0X` lliga les quatre peces d'un mateix tema.

## Temes

| Tema | Apunts | Tasca |
|---|---|---|
| 01 | [Agents IA i OpenCode](teoria/01%20-%20Agents%20IA%20i%20OpenCode.md) | [T1](enunciats/01%20-%20Tasca%20T1.md) |
| 02 | [Harness Engineering](teoria/02%20-%20Harness%20Engineering.md) | [T2](enunciats/02%20-%20Tasca%20T2.md) |
| 03 | [ATD i treball autònom](teoria/03%20-%20ATD%20i%20treball%20autònom.md) | [T3](enunciats/03%20-%20Tasca%20T3.md) |
| 04 | [Function calling i models locals](teoria/04%20-%20Function%20calling%20i%20models%20locals.md) | [T4](enunciats/04%20-%20Tasca%20T4.md) |
| 05 | [MCPs GitHub, Playwright i MCP propi](teoria/05%20-%20MCPs%20GitHub,%20Playwright%20i%20MCP%20propi.md) | [T5](enunciats/05%20-%20Tasca%20T5.md) |
| 06 | [Serveis de Google per a agents](teoria/06%20-%20Serveis%20de%20Google%20per%20a%20agents.md) | [T6](enunciats/06%20-%20Tasca%20T6.md) |
| 07 | [RAGs i serveis de dades](teoria/07%20-%20RAGs%20i%20serveis%20de%20dades.md) | [T7](enunciats/07%20-%20Tasca%20T7.md) |
| 08 | [Servidors d'inferència](teoria/08%20-%20Servidors%20d'inferència.md) | [T8](enunciats/08%20-%20Tasca%20T8.md) |

## Com es fa servir a classe

Cada sessió segueix el mateix esquema: el docent explica, fa una activitat guiada o una demostració curta, i l'alumnat treballa pel seu compte en la tasca del projecte «Lliuraments». Les tasques estan pensades per acabar-se a classe.

- Els prompts i els exemples de codi dels apunts es copien literalment: han de funcionar tal com estan escrits.
- Les claus no es desen mai al repositori: van a `.secrets/` o a `keys.env`, tots dos al `.gitignore`.

## Col·laborar

Les regles de contingut, d'estil i d'edició de les diapositives són a [AGENTS.md](AGENTS.md). La principal: un canvi de contingut s'ha de reflectir a totes les peces que el repeteixen (apunts, diapositiva i notes de l'orador, prompts i enunciat).
