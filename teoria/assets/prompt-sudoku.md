# Objectiu

Vull implementar un **joc de Sudoku en HTML, CSS i JavaScript** fent servir un **agent petit, amb poc context i un índex d’intel·ligència baix**.

Per facilitar-ne el desenvolupament, necessito dividir el procés en tres fases i generar **tres prompts independents**:

1. un prompt per configurar l’**arnès de desenvolupament**;
2. un prompt per generar la **planificació de tasques**;
3. un prompt per executar la **implementació completa** seguint aquestes tasques.

Els prompts han de ser clars, directes i especialment pensats perquè un model petit pugui treballar amb poc context.

Genera els següents arxius:

* `prompts/prompt-sudoku-arnes.md`
* `prompts/prompt-sudoku-tasques.md`
* `prompts/prompt-sudoku-implementa.md`

No implementis el Sudoku. Genera només aquests tres prompts.

---

# 1. Prompt de configuració de l’arnès

`prompt-sudoku-arnes.md` ha de preparar l’arnès del projecte abans de començar el desenvolupament.

Abans de crear o modificar res, comprova si el projecte ja disposa d’un arnès de desenvolupament.

Si ja existeix un arnès, revisa si compleix els requisits principals descrits a continuació.

Si els compleix de manera suficient, **no el modifiquis** i conserva’l tal com està.

Només crea o modifica l’arnès si falta algun element essencial o si algun dels requisits principals no es compleix.

No facis canvis només per:
- reorganitzar fitxers;
- canviar noms;
- reformatejar contingut;
- simplificar o ampliar instruccions;
- aplicar preferències d’estil;
- substituir una solució correcta per una alternativa diferent.

L’arnès ha de definir els **agents, subagents i skills** necessaris, sense implementar encara funcionalitats ni generar `PLAN.md` ni les tasques.

L’arnès s’ha de crear a `.agents/`, amb `.opencode` com a enllaç simbòlic a `.agents/`.

L’arnès ha d’estar especialment pensat perquè l’agent orquestrador treballi amb poc context i delegui tasques simples a subagents especialitzats.

Com a mínim, ha d’existir:

- un agent orquestrador;
- un subagent d’implementació;
- un subagent de revisió;
- un subagent de tests o validació.

L’agent orquestrador ha de:

- consultar l’estat del projecte;
- seleccionar una sola tasca cada vegada;
- delegar-ne la implementació;
- delegar-ne la validació;
- evitar que diferents agents modifiquin simultàniament els mateixos fitxers;
- avançar només quan la tasca actual estigui completament validada.

L’agent que implementa una tasca **no ha de ser l’únic encarregat de validar-la**.

Si l’arnès existent compleix aquests punts principals, considera’l vàlid encara que la seva estructura, noms o implementació siguin diferents dels que hauries generat tu.

## Skills

Defineix com a mínim skills per a:

### Gestió de tasques

Ha de permetre:

* seleccionar la següent tasca;
* respectar prioritats i dependències;
* actualitzar-ne l’estat;
* evitar implementar funcionalitats de tasques futures.

### Implementació de tasques petites

Ha de fomentar:

* una única responsabilitat per tasca;
* canvis petits i localitzats;
* evitar refactors innecessaris;
* treballar amb el mínim context possible.

### Tests i prevenció de regressions

Ha de definir que:

* cada funcionalitat nova ha de tenir proves;
* els tests existents no s’han de trencar;
* els tests anteriors formen part de la regressió;
* cap tasca es pot considerar completada si hi ha tests fallant.

### Validació amb navegador (opcional)

Només si hi ha disponible una eina o un MCP de navegador: ha de permetre validar la interfície simulant accions reals d’usuari.

Si no n’hi ha, la interfície es valida amb els tests.

### Disseny gràfic

Defineix una skill específica per mantenir una estètica inspirada en el **disseny tradicional japonès**, però aplicada a una interfície moderna, funcional i clara.

Ha de definir:

* paleta de colors;
* tipografia;
* jerarquia visual;
* tauler del Sudoku;
* botons;
* focus;
* selecció;
* errors;
* estats interactius;
* responsive;
* accessibilitat.

La paleta pot inspirar-se en colors tradicionals japonesos com:

* `sumi`;
* `washi`;
* `ai`;
* `shu` o `aka`.

Evita una estètica excessivament decorativa.

---

# 2. Prompt de definició de tasques

`prompt-sudoku-tasques.md` ha de generar tota la planificació del desenvolupament:

* una tasca per fitxer a `tasks/TXX-nom.md`;
* un `PLAN.md` que llisti les tasques en ordre, amb el seu estat.

No ha d’implementar encara cap funcionalitat.

El projecte ha de ser una aplicació web senzilla basada principalment en:

* HTML;
* CSS;
* JavaScript.

Prioritza una arquitectura fàcil d’entendre, amb poques dependències i adequada perquè un agent petit pugui modificar-la sense necessitat de carregar gaire context.

La planificació ha de separar, quan sigui possible:

* estructura del projecte;
* estat del joc;
* lògica del Sudoku;
* validació;
* interfície;
* interacció;
* tests;
* accessibilitat;
* disseny visual.

## Tasques

Divideix el projecte en **tasques petites i ordenades per prioritat i dependències**.

Evita tasques grans que impliquin diverses funcionalitats independents.

Cada fitxer de tasca ha d’indicar com a mínim:

* identificador;
* objectiu;
* dependències;
* criteris d’acceptació;
* tests necessaris.

L’estat i la prioritat només es guarden a `PLAN.md`, amb una línia per tasca: els fitxers de tasca no els repeteixen.

Utilitza aquests estats, tots amb el número de prioritat davant:

* `N:[backlog]`
* `N:[ready]`
* `N:[in progress]`
* `N:[in review]`
* `N:[done]`

On `N` és la prioritat i els números més petits indiquen tasques que s’han de desenvolupar abans.

Només les tasques sense dependències pendents poden quedar `[ready]`.

Si la validació d’una tasca falla, torna a `N:[ready]` amb el motiu escrit a la línia de sota.

## Funcionalitats a planificar

La planificació ha de cobrir progressivament, com a mínim:

* tauler de Sudoku 9×9;
* diferenciació visual dels blocs 3×3;
* càrrega d’una partida;
* cel·les inicials no editables;
* introducció i eliminació de números;
* navegació amb ratolí i teclat;
* validació de files;
* validació de columnes;
* validació de blocs;
* detecció de conflictes;
* comprovació de cada número amb la solució;
* encerts fixats i errors marcats;
* ressaltat de la selecció i del número seleccionat;
* teclat numèric amb el recompte de cada número;
* comptador d’errors;
* detecció de partida completada;
* reinici de partida;
* diferents Sudokus o nivells;
* disseny responsive;
* accessibilitat;
* aplicació de la skill gràfica japonesa.

Funcionalitats més complexes com generació automàtica de Sudokus, notes de candidats, undo/redo, cronòmetre o persistència poden deixar-se com a millores posteriors si compliquen massa la primera versió.

## Jugabilitat

Aquestes regles defineixen com s’ha de jugar. Són requisits, no suggeriments: cada regla ha d’aparèixer com a criteri d’acceptació d’alguna tasca i ha de tenir tests.

`prompt-sudoku-tasques.md` ha d’incloure **totes** aquestes regles, traduïdes a l’anglès i sense resumir-les ni ometre’n cap.

### Partida i solució

* Cada Sudoku es desa amb la seva **solució completa**. La solució ha de ser vàlida i única, i ha de coincidir amb les cel·les inicials.
* Una cel·la pot estar en quatre estats: **inicial**, **buida**, **encertada** o **errònia**.
* Les cel·les inicials no es poden modificar mai.

### Introduir números

* Quan el jugador posa un número, es compara amb la solució.
* Si és correcte, la cel·la passa a **encertada**: es mostra amb un estil propi, diferent del de les cel·les inicials, i queda **fixada**. Ja no es pot canviar ni esborrar.
* Si és incorrecte, la cel·la passa a **errònia**: es marca clarament com a error, el comptador d’errors augmenta en un i la cel·la es pot corregir o esborrar.
* Mentre hi hagi un número erroni, es marquen també les cel·les de la mateixa fila, columna o bloc que tenen aquell mateix número.
* Només es poden esborrar les cel·les errònies.

### Selecció i ressaltat

* Sempre hi ha com a màxim una cel·la seleccionada, amb un estil clarament visible.
* Es ressalten amb un to suau **tota la fila, tota la columna i tot el bloc 3×3** de la cel·la seleccionada.
* El **número seleccionat** és el de la cel·la seleccionada, si en té, o el del botó del teclat numèric que s’ha premut.
* Es ressalten amb un to fort **totes les cel·les del tauler que contenen el número seleccionat**, siguin inicials o encertades.
* Es ressalten amb un to suau **totes les files i columnes on ja hi ha el número seleccionat**, senceres: així es veu on ja no pot anar.
* Els ressaltats es recalculen cada vegada que canvia la selecció o el contingut d’una cel·la.

### Teclat numèric i recompte

* Sota el tauler hi ha un teclat amb els números de l’1 al 9 i un botó d’esborrar.
* Cada botó mostra **quantes vegades falta posar aquell número** amb un estil visual menys destacat que el valor numèric del botó: 9 menys les cel·les inicials i encertades que el contenen. Les cel·les errònies no compten.
* Quan a un número no li’n falta cap, el seu botó queda **desactivat** i amb un estil apagat. Aquell número tampoc es pot introduir amb el teclat físic.
* El recompte s’actualitza després de cada jugada.

### Controls

* Amb el ratolí o el dit: seleccionar una cel·la i prémer un número del teclat numèric.
* Amb el teclat: fletxes per moure la selecció, tecles de l’1 al 9 per posar un número, i Retrocés o Suprimir per esborrar una cel·la errònia.
* Prémer un número sobre una cel·la inicial o encertada no canvia la cel·la: només selecciona aquell número per ressaltar-lo.

### Final de partida

* La partida s’acaba quan les 81 cel·les són inicials o encertades.
* En acabar, es mostra un missatge amb el nombre d’errors i el tauler deixa d’acceptar jugades.
* Reiniciar torna el mateix Sudoku a l’estat inicial i posa el comptador d’errors a zero.
* Triar un altre Sudoku o nivell comença una partida nova.

### Estats visuals

* Els estats inicial, encertada, errònia, seleccionada i ressaltada s’han de distingir entre si a primera vista.
* Cap estat pot dependre només del color: cal un segon senyal, com el gruix de la lletra, una vora o una icona.

### Com planificar-ho

* La lògica de la jugabilitat ha de ser en funcions pures, separades de la interfície, perquè es puguin provar amb tests de JavaScript sense navegador. Com a mínim: comprovar un número amb la solució, calcular el recompte de cada número, calcular les cel·les que s’han de ressaltar i detectar el final de partida.
* La interfície només pinta el que retornen aquestes funcions.
* Fes una tasca per regla o per grup petit de regles, no una sola tasca de «jugabilitat».

## Tests i regressions

Les proves han de formar part de la planificació des del principi.

Prioritza tests de JavaScript per a la lògica i, si hi ha una eina de navegador disponible, tests de navegador per a la interacció i la UI.

Els tests han de ser **acumulatius**:

* cada nova funcionalitat ha de tenir els seus tests;
* una nova tasca també ha de continuar passant tots els tests implementats anteriorment;
* qualsevol regressió impedeix completar la tasca.

Agrupa les tasques en fases si això ajuda a mantenir una seqüència clara de desenvolupament.

---

# 3. Prompt d’implementació

`prompt-sudoku-implementa.md` ha de desenvolupar el projecte a partir de `PLAN.md` i dels fitxers de `tasks/`.

Ha de seguir un **bucle de desenvolupament simple i repetible**, adequat per a agents petits.

Per cada iteració:

1. llegir `PLAN.md`;
2. seleccionar la tasca `[ready]` amb més prioritat;
3. comprovar-ne les dependències;
4. marcar-la `[in progress]` a `PLAN.md` i llegir només el seu fitxer de `tasks/`;
5. delegar la implementació a un subagent;
6. limitar els canvis exclusivament a la tasca actual;
7. crear o actualitzar els tests necessaris;
8. executar els tests de la funcionalitat;
9. executar tots els tests de regressió;
10. marcar la tasca `[in review]`;
11. fer-la revisar per un agent diferent de l’implementador;
12. validar-ne els criteris d’acceptació;
13. si afecta la UI i hi ha una eina de navegador disponible, validar-la també amb navegador;
14. corregir qualsevol error detectat;
15. repetir els tests;
16. marcar-la `[done]` només quan totes les validacions siguin correctes;
17. actualitzar les tasques que ara puguin passar a `[ready]`;
18. continuar amb la següent tasca.

No s’han d’implementar funcionalitats de tasques futures.

No s’han de fer refactors generals si no són necessaris per completar la tasca actual.

No s’ha de marcar una tasca `[done]` simplement perquè la implementació sembli correcta.

Una tasca només està completada si:

* compleix els criteris d’acceptació;
* passen els seus tests;
* passen tots els tests previs;
* no introdueix regressions;
* ha estat revisada per un agent diferent de l’implementador.

---

# Criteris generals

Els tres prompts han d’estar optimitzats per treballar amb **models petits i poc context**.

Prioritza sempre:

* instruccions simples;
* tasques atòmiques;
* poca informació necessària per cada execució;
* una sola tasca activa;
* canvis petits;
* responsabilitats clares entre agents;
* tests freqüents;
* regressions acumulatives;
* validació abans d’avançar.

Evita prompts excessivament llargs, explicacions teòriques i instruccions redundants.

Els tres prompts, `PLAN.md` i les tasques s’han d’escriure en anglès.

El resultat final d’aquesta execució han de ser exclusivament els tres prompts indicats.
