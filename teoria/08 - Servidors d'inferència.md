# 08 · Servidors d'inferència

> **Objectius de la sessió**
> - **Memòria i context:** entendre què ocupa memòria en un servidor (pesos, KV cache, context) i on es pot posar cada peça.
> - **Triar el model:** comparar models, llegir-ne la fitxa i saber si una quantització hi cap.
> - **Servidors i equipaments:** conèixer les tres tècniques que fan anar ràpid un servidor i què es pot esperar d'un PC petit, d'un PC gaming i d'un equip de memòria unificada.
> - **Desplegar conversant:** desplegar un model a la teva màquina o en un servidor conversant amb l'agent, amb Docker (al Mac, directament al sistema), i connectar-hi OpenCode.
>
> Cal haver fet la [sessió 02](02%20-%20Harness%20Engineering.md) (`AGENTS.md` i `/next-task`) i la [sessió 04](04%20-%20Function%20calling%20i%20models%20locals.md) (format OpenAI i Ollama). La tasca T8 fa servir l'eina `cli/` de la T4.

> 📋 Tots els prompts d'aquesta sessió, en ordre, són a [`assets/prompts-08-inferencia.md`](assets/prompts-08-inferencia.md).

Aquesta sessió amplia la part de models locals de la sessió 04. És l'única del curs que parla de models i servidors concrets: els noms i les xifres són del **desembre de 2026** i canviaran.

| Bloc | Temps |
|---|---|
| Explicació · memòria i context (veure d'[On som](#1-on-som) a [On posar el model segons la màquina](#8-on-posar-el-model-segons-la-màquina)) | 13 min |
| Explicació · triar el model (veure de [De triar el model a servir-lo](#9-de-triar-el-model-a-servir-lo) a [Llegir el nom d'una quantització](#16-llegir-el-nom-duna-quantització)) | 12 min |
| Explicació · servidors d'inferència (veure d'[Especulació](#17-especulació-esborrany-de-tokens) a [Quin servidor d'inferència escollir](#21-quin-servidor-dinferència-escollir)) | 10 min |
| Explicació · equipaments (veure d'[Equipament sense gràfica](#22-equipament-sense-gràfica) a [Per què la memòria unificada?](#27-per-què-la-memòria-unificada)) | 8 min |
| Explicació · desplegar conversant (veure de [Recordatori: serveis remots](#recordatori-serveis-remots) a [Per què contenidors](#per-què-contenidors)) | 5 min |
| Activitat guiada · desplegar un model, passos 0–6 (veure [Activitat guiada](#activitat-guiada--desplegar-un-model)) | 1 h |
| Activitat · tasca T8 | 42 min |
| Activitat · presentació del projecte final | 20 min |
| **Total a classe** | **2 h 50 min** (48 min d'explicació i 2 h 2 min d'activitat) |
| Fora de classe | Redactar el projecte final (PDF). Opcional: l'ampliació «El laboratori de models» |

> Les proves d'aquesta sessió marcades com a **mesures pròpies** les hem fet a l'IETI el desembre de 2026. La resta són proves publicades per altres persones, amb equips i versions diferents: serveixen per fer-se'n una idea, no per comparar decimals.

---

# Part 1 · Memòria i context

## 1. On som

```mermaid
flowchart LR
  U["Usuaris<br/>fan peticions"] --> A["Aplicació<br/>OpenCode, app pròpia"]
  A --> S["Servidor d'inferència<br/>Ollama, vLLM, llama.cpp"]
  S --> M["Model carregat<br/>Qwen, Gemma, DeepSeek"]
```

Un **servidor d'inferència** té el model carregat a la memòria i respon **diverses peticions alhora**. L'aplicació no parla mai amb el model directament: crida l'API del servidor.

Tot això s'executa sobre la **infraestructura**: la màquina amb la GPU, Docker i la xarxa. Com que el servidor ha d'atendre moltes peticions, el problema principal és la memòria.

## 2. Memòria clàssica i memòria unificada

| Tipus | Com funciona | Exemples |
|---|---|---|
| **Clàssica** | La GPU té la seva **VRAM**, petita i ràpida. La CPU té la **RAM**, més gran i més lenta. Es comuniquen pel bus PCIe, molt més lent que la VRAM | PCs amb gràfica dedicada, NVIDIA o AMD |
| **Unificada** | CPU i GPU comparteixen la mateixa RAM, gran i de velocitat mitjana. No hi ha VRAM separada | Apple Silicon, DGX Spark, AMD Strix Halo |

- **L'ample de banda** de la memòria (GB/s) limita la velocitat del model.
- **A la memòria clàssica**, quan el model no cap sencer a la VRAM i una part queda a la RAM, la velocitat baixa.
- **A la memòria unificada** hi caben models més grans, però la velocitat sol quedar per sota de la d'una VRAM dedicada.
- **El disc SSD**, a sota de tot en tots dos casos, és molt gran i molt lent. Normalment només guarda els fitxers del model, que es copien a la memòria en arrencar. Si la RAM no arriba, el servidor llegeix del disc mentre treballa i tot s'alenteix.

## 3. Què són els pesos

Un **pes** és un número que diu quanta importància té una connexió. Per continuar «El cel és…», la paraula «cel» pesa molt i «El» gairebé gens, i per això surt «blau». És una simplificació: en un model real els pesos connecten milers de valors interns, en moltes capes.

- Un model és, bàsicament, una llista molt llarga d'aquests números. **Pesos** i **paràmetres** volen dir el mateix a la pràctica.
- La **B** del nom ve de *billion*, mil milions: un 8B té 8.000 milions de pesos.
- **S'aprenen a l'entrenament** i després queden fixos. Quan fem servir el model només es llegeixen: no aprèn de les nostres converses. Per això n'hi ha prou amb una còpia a la memòria per a tots els usuaris.

La mida surt de multiplicar:

```text
memòria dels pesos ≈ nombre de pesos × bytes per pes
8.000 milions × 1 byte = 8 GB      (amb 2 bytes, 16 GB; amb mig byte, 4 GB)
```

Guardar cada pes amb menys bytes és **quantitzar** ([apartat 14](#14-quantització-menys-bits-per-pes)). És una aproximació: alguns models porten peces a més dels pesos principals i ocupen més del que diu el nom.

## 4. Dens, MoE i n-grames

Un model és **dens** o és **MoE**, segons quins pesos treballen per escriure cada token.

| Tipus | Quins pesos treballen | Exemple | Conseqüència |
|---|---|---|---|
| **Dens** | Tots, a cada token | Qwen3.8-27B: 27B de 27B | Llegeix més: més lent |
| **MoE** (*mixture of experts*) | Només uns grups, els **experts**, que tria una peça petita, l'encaminador | Qwen4-35B-A3B: 3B de 35B | Llegeix menys: més ràpid |

- **A3B** vol dir 3B actius. Un MoE escriu més ràpid, però **tots** els pesos han de ser a la memòria.
- Els experts no són per temes: el repartiment surt sol de l'entrenament.

A més, un model pot portar una **taula de n-grames**. Un n-grama és una seqüència curta de tokens seguits, com «Sagrada Família». En lloc de deduir capa a capa què vol dir, el model busca la combinació a la taula i obté directament el que n'ha après. És com saber-se la taula de multiplicar en lloc de sumar cada vegada.

- La taula no tria els experts: són dues peces independents.
- Qwen4-35B-A3B en porta una de 20.000 milions de paràmetres, a més dels 35.000 milions.
- **Per què ens importa:** com que només se'n llegeixen unes files per token, la taula pot quedar fora de la GPU, fins i tot al disc. I els experts poc usats poden anar a la RAM.

> No ho confonguis amb l'especulació per n-grames d'alguns servidors, que endevina tokens repetits i no forma part del model.

## 5. Prefill i decode: llegir i escriure

Preguntem «Què fa el gat?» i el model respon «El gat dorm…». Ho fa en dues fases:

| Fase | Què fa | Com es nota | Límit |
|---|---|---|---|
| **Prefill** | Llegeix tot el prompt de cop | L'espera fins a la primera paraula | El càlcul de la GPU |
| **Decode** | Escriu un token a cada volta | La velocitat, en tokens per segon (tok/s) | L'ample de banda de la memòria |

```mermaid
flowchart LR
  P["Prompt"] --> PF["Prefill:<br/>llegeix"]
  PF -->|l'omple| KV[("KV cache")]
  KV -->|consulta| D["Decode:<br/>escriu un token"]
  D -->|hi afegeix el nou| KV
  D -->|fi| R["Resposta"]
```

La **KV cache** uneix les dues fases: guarda tot el que el model ja ha llegit i escrit. Cada token nou consulta tots els anteriors, però no els torna a processar.

- Amb un prompt llarg, com el d'un agent amb moltes eines i fitxers, l'espera del prefill es nota molt.
- Una conversa llarga va una mica més lenta, perquè cada token nou ha de consultar més coses.

## 6. Dues caches: prefix i KV

| | KV cache | Cache de prefix |
|---|---|---|
| Quan actua | Dins d'una resposta | Entre consultes |
| Què fa | Guarda els tokens ja llegits | L'inici repetit no es torna a llegir |
| Efecte | Sense ella, cada token obligaria a reprocessar tot el text | La resposta comença abans |
| Cost | Creix amb el context i amb cada usuari | Ocupa memòria; quan en falta, s'esborra el més antic |

En realitat no són dues memòries diferents: la cache de prefix és la KV cache d'una consulta anterior, que es torna a fer servir.

**Per què va tan bé als agents.** El model no recorda res entre consultes. A cada consulta, OpenCode torna a enviar el prompt del sistema, la descripció de totes les eines, l'`AGENTS.md` i l'historial: milers de tokens gairebé idèntics.

- **Condició:** el text ha de coincidir des del principi. Si canvia una cosa a l'inici (una hora, la llista d'eines), tot el que ve després es torna a llegir. Per això primer va el que és fix i al final el que canvia.
- **Mesura pròpia:** al DGX Spark, 16 usuaris amb 74k tokens cadascun van trigar 356 segons la primera vegada i entre 159 i 181 en tornar-hi.

**Quant ocupa la KV cache.** Depèn molt de l'arquitectura del model:

| Model | Context | KV cache |
|---|---|---|
| Dens de 8B | 32k tokens | ≈ 4 GB per usuari (quatre usuaris, 16 GB) |
| Qwen4-35B | 128k tokens | ≈ 1,3 GB per usuari |

## 7. El context s'omple

El **context** és tot el que el model processa en una consulta, i té un límit.

| Moment | Què hi ha |
|---|---|
| En començar | La part fixa: prompt del sistema, descripció de les eines i `AGENTS.md` |
| Treballant | A més: l'historial, els fitxers llegits, els resultats de les eines |
| Gairebé ple | A més: els errors de terminal. La resposta també hi ha de cabre |

- Quan s'omple, l'agent **compacta**: resumeix la conversa per fer lloc, i en el resum es perden detalls. Recorda la regla de la sessió 01: `/compact` abans del 50 %.
- **Per a agents es recomanen 32k tokens o més.**
- Un context més gran evita compactar tan sovint, però cada token de cada usuari ocupa memòria a la KV cache.
- El límit el posen dues coses: el màxim que admet el model i la memòria del servidor.

### La memòria limita context i usuaris

A la memòria hi ha dues peces grans, i no es comporten igual.

| Peça | Quant ocupa | Com es canvia |
|---|---|---|
| **Pesos** | Sempre el mateix, hi hagi un usuari o vint, amb el context curt o llarg | Només canviant de model o de quantització (veure [Quantització](#14-quantització-menys-bits-per-pes)) |
| **KV cache** | Depèn de com s'arrenca el servidor | Amb el context, els usuaris alhora i els bits amb què es guarda cada valor |

- **El model es tria un cop; la KV cache es decideix en arrencar el servidor.**
- **El límit és la memòria de la màquina**, per exemple 64 GB. Els pesos n'ocupen sempre el mateix tros; amb el que queda es tria més context o més usuaris.
- Passar de 32k a 75k de context fa la KV cache més del doble de gran. Quatre usuaris alhora en necessiten quatre.
- Si la suma passa del límit, no hi cap: en una màquina on caben quatre usuaris amb 32k, potser no en caben dos amb 75k.
- Quan un model no cap, el primer que es pot tocar sense canviar de model és el context o el nombre d'usuaris. Però per sota de 32k, un agent compacta massa sovint.

## 8. On posar el model segons la màquina

![Què ocupa la memòria d'un servidor](assets/images/diagrames/vram.svg)

Tres coses ocupen memòria: els **pesos**, que es carreguen un cop; la **KV cache**, una per usuari; i el que gasta el **servidor** mateix. La pregunta no és només si hi caben, sinó **on** va cada peça.

| Manera | On va cada peça | Qui ho fa | Resultat |
|---|---|---|---|
| **Tot a la VRAM** | Pesos i KV cache a la gràfica | vLLM | El més ràpid, si hi cap |
| **Memòria unificada** | Pesos i KV cache a la RAM compartida | TensorFold al Spark, un Mac | Models grans, més a poc a poc |
| **Repartit** | VRAM: KV cache i experts més usats. RAM: tots els experts. SSD: taula de n-grames | Strata, Basalt, llama.cpp | Models grans en un PC |

> Com més lluny de la GPU, més hi cap i més lent va.

Repartir funciona bé perquè el model és un MoE: a cada token només treballen uns quants experts. Amb un model dens surt molt més car, perquè tots els pesos treballen sempre. A la [part 4](#part-4--equipaments) hi ha exemples amb xifres.

---

# Part 2 · Triar el model

## 9. De triar el model a servir-lo

Quatre preguntes, en aquest ordre:

```mermaid
flowchart LR
  A["Artificial Analysis<br/>quin model?"] --> H["Hugging Face<br/>on és i de qui?"]
  H --> Q["Quantització<br/>hi cap?"]
  Q --> D["Docker<br/>com el serveixo?"]
```

## 10. Artificial Analysis

[artificialanalysis.ai](https://artificialanalysis.ai/models/open-source) compara models per tres coses:

| Què | Com ho mesura |
|---|---|
| Intel·ligència | Un índex que combina nou avaluacions |
| Velocitat | Tokens per segon de les API |
| Preu | Per milió de tokens, a les API |

Té una pàgina de **models oberts** classificats per mida i un índex d'**agents de programació**.

- **La velocitat i el preu són els de les API comercials**, no els de la teva màquina.
- **No hi consta amb quina precisió s'avaluen els models.** La nota del model complet pot no valer per a una versió de 4 o 2 bits.
- Les condicions d'ús no permeten redistribuir-ne el contingut: ensenya la web, no en copiïs gràfics.

## 11. Hugging Face

[Hugging Face](https://huggingface.co/models) és el «GitHub» dels models:

| Secció | Contingut |
|---|---|
| Models | LLMs, visió, àudio… |
| Datasets | Dades per entrenar i provar |
| Spaces | Petites apps per provar models |

D'aquí descarreguen els models vLLM, llama.cpp, TensorFold, Strata i Basalt.

La majoria es baixen sense compte, però alguns estan restringits (*gated*):

1. Cal un compte, iniciar sessió i **acceptar un formulari** a la pàgina del model. Hi ha unes condicions d'ús i, normalment, l'autor rep el teu nom d'usuari i el teu correu.
2. De vegades l'accés és immediat i de vegades l'autor l'ha d'aprovar.
3. Després, el servidor els descarrega amb un **token** d'accés (*Settings › Access Tokens*), amb permís de lectura.

> El token és una clau: va a `keys.env` o a `.secrets/`, mai al repositori. Llegeix les condicions abans d'acceptar, sobretot si el model és per a l'alumnat.

## 12. Llegir una fitxa

Exemple: la fitxa de [Qwen4-35B-A3B](https://huggingface.co/Qwen/Qwen4-35B-A3B).

| Mira | Per què |
|---|---|
| **Paràmetres recomanats** | Temperatura, `top_p`, `top_k`: posa'ls al servidor. És el més important |
| Llicència | Què en pots fer, i si cal acceptar condicions |
| Qui la publica | El fabricant, NVIDIA, Unsloth… o un desconegut |
| Model base | De quin model surt la versió quantitzada |
| Format | GGUF, Safetensors, MLX o `.basalt`: depèn del servidor |
| *Files and versions* | La mida real dels fitxers |
| *Hardware compatibility* | Si hi cap a la teva màquina (GGUF i MLX) |

- Cada model s'ha entrenat per treballar amb uns valors concrets. Amb uns altres pot repetir-se o respondre pitjor.
- Entre les quantitzacions més descarregades n'hi ha d'«uncensored»: són models modificats, no l'original.
- El maquinari que indiques al panell *Hardware compatibility* surt al teu perfil públic si no ho desactives.

## 13. Paràmetres dels models

Per escriure cada token, el model dona una probabilitat a tots els possibles i en tria un. Els tres primers paràmetres diuen com el tria.

| Paràmetre | Què fa | Qwen4-35B-A3B |
|---|---|---|
| `temperature` | Baixa: més previsible. Alta: més variat | 1,0 |
| `top_p` | Descarta les paraules poc probables | 0,95 |
| `top_k` | Tria només entre les *k* més probables | 20 |
| *reasoning* | Si pensa abans de respondre, i quant | Sí, nivell alt |
| *tools* | Com escriu les crides a eines | Format `qwen4` |
| multimodal | Què entén, a més de text | Imatges i vídeo |

> Cada model té els seus: copia'ls de la fitxa, no d'un altre model.

- **Exemple.** Després de «El cel és», *blau* té molta probabilitat, *gris* una mica i *quadrat* gairebé cap. `top_p` i `top_k` eviten que surti *quadrat*.
- **Dos jocs de valors.** Aquest model en recomana uns amb raonament (els de la taula) i uns altres sense: temperatura 0,7, `top_p` 0,80, `top_k` 20 i `presence_penalty` 1,5.
- ***Reasoning*:** més raonament, més lent. Aquest model té quatre nivells: `off`, `low`, `high` i `xhigh`.
- ***Tools*:** cada família escriu les crides a eines d'una manera, i el servidor l'ha de saber llegir. Si no coincideix, l'agent no pot fer servir les eines.
- **Dos noms més.** *Instruct* vol dir entrenat per conversar, i no garanteix que sàpiga fer servir eines. **MTP** ([apartat 17](#17-especulació-esborrany-de-tokens)) només accelera si el servidor l'activa.

## 14. Quantització: menys bits per pes

Quantitzar és guardar cada pes amb menys bits.

| Bits | Mida | Cada pes | Qualitat | Noms que veuràs |
|---|---|---|---|---|
| 16 | Molt gran | 2 bytes | La del model original | BF16, FP16 |
| 8 | Gran | 1 byte | Gairebé igual | FP8 (vLLM), Q8 (llama.cpp) |
| 4 | Mitjana | ½ byte | Baixa una mica | NVFP4 (NVIDIA), Q4, AWQ, GPTQ |
| 2–3 | Petita | Menys de ½ byte | Depèn molt del model | Q2, Q3, IQ2, IQ3 (llama.cpp, Strata) |

- **Menys bits: menys memòria i, sovint, més velocitat.** Per a cada token cal llegir menys dades i, en un PC, hi caben més experts a la VRAM.
- **Amb 2 o 3 bits**, els MoE grans ho aguanten millor que els models petits.
- **També compta com es fa.** AWQ i GPTQ són mètodes calibrats: proven el model amb textos d'exemple per saber quins pesos cal protegir. La quantització més simple, sense calibrar, és la que perd més.
- **NVFP4** és el format de 4 bits de NVIDIA; el càlcul natiu només és a les gràfiques Blackwell.

Exemple amb Qwen4-35B-A3B:

| Bits | 16 (original) | 8 | 4 | 2 |
|---|---|---|---|---|
| Mida dels fitxers | 113 GB | 60 GB | 35 GB | 23 GB |

### Qui quantitza bé?

Dos noms que surten sovint quan es busca un model quantitzat a Hugging Face:

| Qui | Què és | Què publica |
|---|---|---|
| [ISTA-DASLab](https://huggingface.co/ISTA-DASLab) | Laboratori de l'IST Austria | Quantitzacions GSQ + RCO, en GGUF |
| [Unsloth](https://huggingface.co/unsloth) | Empresa | Quantitzacions dinàmiques (`UD`), sobretot en GGUF |

- **Models molt populars**, perquè quantitzen amb qualitat. Tots dos publiquen versions quantitzades de models d'altres autors.
- **Unsloth, a més, ofereix eines per fer fine-tuning**, és a dir, per acabar d'entrenar un model amb dades pròpies.

## 15. Formats de fitxer

La quantització diu amb quants bits es guarden els pesos. El **format** diu com és el fitxer i, per tant, quin servidor el pot obrir. Són dues coses diferents.

| Format | Què és | Qui el llegeix |
|---|---|---|
| `.gguf` | Tot el model en un fitxer, o en pocs | llama.cpp, Ollama, LM Studio, Strata |
| `.safetensors` | Una carpeta amb els pesos i la configuració | vLLM, SGLang, TensorFold |
| MLX | Una carpeta `.safetensors` per a Mac | LM Studio, TensorFold |
| `.basalt` | Format propi d'un servidor | Basalt |

- El mateix model es publica en diversos formats: descarrega el del teu servidor.
- En un GGUF, la visió sol anar en un fitxer a part, l'`mmproj`.
- **Evita els `.bin` i `.pt` antics:** poden executar codi en obrir-los. Safetensors es va crear justament per evitar-ho.

> Abans de descarregar, mira la mida dels fitxers a *Files and versions*, no només els «B» del nom. Un 35B en 4 bits hauria de fer 17,5 GB, però el de Qwen4-35B-A3B en fa 35: també porta 20B de taula de n-grames i 2B de MTP, i barreja pesos de més de 4 bits.

## 16. Llegir el nom d'una quantització

`Qwen4-35B-A3B-UD-Q4_K_M.gguf`

| Tros | Vol dir |
|---|---|
| `35B-A3B` | 35B de pesos en total, 3B actius |
| `UD` | Variant d'Unsloth: més bits a les capes més sensibles |
| `Q4` | Uns 4 bits per pes; també hi ha Q2, Q3, Q5, Q6 i Q8 |
| `K` | Família del mètode de llama.cpp; una altra és IQ, per a pocs bits |
| `M` | Mida dins de la família: S, M, L o XL |
| `gguf` | Format: llama.cpp, Ollama, LM Studio i Strata |

### Bucles: repetir capes

Una altra etiqueta que surt als noms: `Looped` o `Loop`.

Un model és una pila de capes, i el text les travessa una darrere l'altra. Un model **amb bucle** fa passar el text dues vegades per unes quantes capes del mig.

```text
capes 0–7 (un cop)  →  capes 8–11 (dues vegades)  →  capes 12–23 (un cop)
```

Exemple: el LFM3-1.7B té 24 capes; la variant `LFM3-1.7B-Looped` repeteix les capes 8 a 11 i fa 28 passos.

- **Per què es fa:** dona al model més passos de càlcul sense entrenar un model més gran. No cal entrenament ni dades.
- **En què millora, segons els autors:** preguntes de raonament tipus test (entre 4 i 8 punts més en preguntes de ciència).
- **Què costa:** va un 10 % més lent i el fitxer creix un 14 %, perquè les capes repetides s'hi guarden dues vegades.
- **No és segur que millori:** a les nostres proves de programació, cap variant amb bucle ha superat el model original.

És el contrari de quantitzar: quantitzar treu bits per guanyar memòria; el bucle afegeix passos per guanyar qualitat, i ho paga en velocitat.

> Són experiments de la comunitat, no versions del fabricant. Una etiqueta nova al nom no garanteix res: cal provar el model amb la feina que ha de fer.

---

# Part 3 · Servidors d'inferència

Per escriure cada token, el servidor ha de **llegir de la memòria tots els pesos actius**. D'aquí surt un sostre de velocitat:

```text
tokens per segon màxims ≈ ample de banda de la memòria ÷ bytes de pesos actius per token
```

Exemple: un model dens de 27B en 4 bits són uns 14 GB. Un DGX Spark llegeix 273 GB per segon: com a màxim, uns 19 tokens per segon. Un MoE amb 3B actius llegeix molt menys i va molt més ràpid.

Les tres tècniques que venen ara fan el mateix: **aprofitar més cada lectura** o **llegir de més a prop**.

## 17. Especulació: esborrany de tokens

Comprovar uns quants tokens costa gairebé el mateix que escriure'n un, perquè els pesos només es llegeixen un cop.

1. **Un ajudant ràpid proposa** quatre tokens: «el», «model», «és», «lent».
2. **El model gran els comprova** tots amb una sola lectura: accepta els tres primers, rebutja «lent» i hi posa el seu, «ràpid».
3. **Resultat:** quatre tokens amb una sola lectura.

- **La qualitat és la mateixa**, perquè sempre decideix el model gran. Si l'ajudant falla de seguida, es perd poc.
- **Qui és l'ajudant?** Un model petit (*drafter*) o els caps **MTP**, una part del mateix model entrenada per endevinar els tokens següents. Qwen4-35B els porta.
- **Només funciona si el servidor l'activa**, i un ajudant només serveix per al model per al qual s'ha entrenat.
- **En codi va molt bé**, perquè és previsible. En text creatiu o amb temperatura alta, s'encerta menys.

Els ajudants nous, com **DFlash 2** o **DSpark**, proposen tot el bloc de cop en lloc de fer-ho token a token. Els noms canviaran; la idea és la mateixa: un proposa i el gran comprova.

## 18. Batching: compartir lectures de pesos

Una lectura dels pesos pot servir per a diverses respostes a la vegada.

| | Per torns | *Batching* continu |
|---|---|---|
| Com funciona | Cada resposta espera que acabi l'anterior | A cada lectura s'escriu un token de cada resposta |
| Qui arriba l'últim | Espera totes les respostes anteriors senceres | Entra quan una resposta acaba i deixa el lloc |
| El conjunt | Acaba tard | Acaba molt abans |

**Mesura pròpia**, TensorFold en un DGX Spark amb Qwen4-35B:

| | Velocitat |
|---|---|
| Una resposta sola | 106 tok/s |
| 16 alhora, en total | 432 tok/s |
| 16 alhora, cadascuna | 27 tok/s |

- **No es multiplica per setze:** cal calcular més i llegir la KV cache de cadascú.
- **El cost és la memòria:** cada usuari té la seva KV cache. Per això vLLM la reparteix en pàgines, a mesura que cal (*paged attention*).
- **Qui ho fa:** vLLM, SGLang i TensorFold. En una prova publicada amb un altre model, Ollama fa 59 tok/s amb un usuari i 60 amb vuit: no hi guanya res.
- **Important per als agents:** un agent que llança subagents envia diverses peticions alhora, encara que només hi hagi una persona.

## 19. Repartició: experts a VRAM i RAM

En un MoE, cada token només fa servir uns quants experts. No cal tenir-los tots a la gràfica.

Exemple: un token necessita els experts 3, 7 i 9.

| On és l'expert | Qui el calcula |
|---|---|
| El 3 i el 7, a la **VRAM** (els més usats) | La GPU, ràpid |
| El 9, a la **RAM** (la resta) | La CPU, més a poc a poc |

- No cal moure l'expert a la gràfica: el que viatja són dades petites, no els pesos.
- El truc és triar bé què va a la VRAM. Com més VRAM, més experts hi caben i més ràpid va.
- **Amb un model dens no surt a compte:** tots els pesos treballen a cada token, i la part que és a la RAM els frena tots.
- **Qui ho fa:** Strata, Basalt i llama.cpp. En un DGX Spark no cal, perquè la memòria és compartida.

Exemple publicat: Qwen4-35B amb el 25 % dels experts en una gràfica de 8 GB, uns 100 tok/s.

## 20. Principals motors d'inferència

| | Portàtil o Mac (provar models) | PC amb gràfica (una persona o poques) | Servidor (un grup o una classe) |
|---|---|---|---|
| **Consolidats** (2023–2025) | Ollama, LM Studio | llama.cpp, Lemonade | vLLM, SGLang |
| **Emergents** (recents) | TensorFold | Strata, Basalt | TensorFold (DGX Spark), Halogen (Strix Halo) |

- **Consolidats:** més estables i compatibles.
- **Emergents:** sovint més ràpids, però canvien molt.
- **Tots parlen l'API d'OpenAI:** OpenCode s'hi connecta igual.

| Motor | En una frase |
|---|---|
| Ollama, LM Studio | La manera fàcil de començar en un portàtil |
| llama.cpp | Funciona gairebé a tot arreu i reparteix el model entre la gràfica i la RAM |
| Lemonade | Codi obert; instal·la i tria el motor per tu. Funciona en qualsevol PC, amb optimitzacions per a AMD |
| vLLM, SGLang | Pensats per servir moltes peticions alhora |
| Strata, Basalt | Fan cabre models MoE grans en un PC amb una gràfica de joc. Basalt només funciona amb RTX 50 |
| TensorFold | Molt ràpid en un Mac i en un DGX Spark servint un grup. És el del servidor del curs |
| Halogen | Fet només per al Strix Halo. El més ràpid en aquesta màquina, però de codi tancat i amb format de model propi |

El mapa diu on destaca cada motor, no l'únic lloc on funciona.

## 21. Quin servidor d'inferència escollir

| Situació | Opció | Per què |
|---|---|---|
| Començar, models petits en un portàtil | Ollama, LM Studio | Fàcil |
| PC modest, qualsevol GGUF, CPU + GPU | llama.cpp, Lemonade | Flexible |
| Gràfica de joc + 64 GB de RAM, MoE de 100B o més | Strata, Basalt | Hi cap |
| Mac, o DGX Spark per a un grup | TensorFold | Velocitat |
| Més usuaris, més GPU o contextos molt llargs | vLLM + proxy | Concurrència |

- **Basalt** només funciona amb RTX 50, DGX Spark i RTX Spark.
- **Lemonade** està optimitzat per a AMD.

> Per a un servei que no pot fallar, un motor consolidat. Per treure més rendiment d'una màquina petita, val la pena provar-ne un d'emergent, **fixant-ne la versió**.

---

# Part 4 · Equipaments

Quatre equips, de menys a més, amb el que hi cap i a quina velocitat va.

## 22. Equipament sense gràfica

Amb eines, però sense programació.

**Un portàtil amb 8 GB de RAM, sense gràfica.** Aquí canviem de mida de model: **LFM3-1.7B** en 4 bits, de Liquid AI, que ocupa 1,1 GB i funciona només amb la CPU. Context de 32k.

| | |
|---|---|
| VRAM | No en cal: tot el model corre a la CPU |
| RAM (8 GB) | 2,6 GB de model i servidor, 5 GB de sistema i escriptori, 0,4 GB lliures: hi va just |
| SSD | 1,1 GB, el fitxer del model |

- **Velocitat mesurada:** uns 40 tok/s amb la CPU d'un PC de sobretaula (i5-12400F), dins de Docker, i uns 63 en un Mac amb M2, que fa servir la gràfica integrada. Amb quatre nuclis del DGX Spark, 53. En un portàtil antic serà menys.
- **El context no és el problema:** el model accepta 262k tokens. La part fixa d'OpenCode són uns 4.700.
- **Hi ha marge de memòria:** passar de 8k a 32k de context només hi afegeix 0,3 GB, i el sistema pot ocupar menys de 5 GB amb poques aplicacions obertes. El que limita el context és el temps que triga la CPU a llegir-lo.
- **Crida bé les eines:** 20 de 20, i 15 de 16 en seguir un format.
- **No programa:** 91 encerts de 116, i 6 de 24 als problemes difícils. Amb OpenCode va fer un Snake sense cap crida fallada, i la pàgina no funciona.
- **El mateix fabricant no el recomana per programar amb agents.**
- **Poques eines:** Liquid AI recomana donar-li'n de 3 a 8, ben descrites.

Aquestes proves són amb el raonament desactivat, com la resta de models.

> Per a què serveix: tasques tancades i petites (classificar, extreure dades, omplir un format) i practicar desplegaments. Que l'agent cridi bé les eines no vol dir que la feina estigui ben feta.

## 23. Equipament mínim

**8 GB de RAM i una gràfica de 8 GB.** Amb una gràfica ja es pot programar amb un agent. Qwen4-35B no hi cap, i fem servir **Qwen3.5-4B** en 4 bits, un model dens que cap sencer a la gràfica. Context de 75k, sense visió, en un Linux amb escriptori.

![Equipament mínim](assets/images/diagrames/equipament-minim.svg)

- **Memòria:** 4,5 GB de VRAM i 1,2 GB de RAM, mesurats al DGX Spark. Que càpiga en un PC amb 8 GB de RAM i una gràfica de 8 és un càlcul: no l'hem provat en un equip així, ni en tenim la velocitat.
- **Amb visió** puja a 5,4 GB de VRAM: també hi cap.
- **El raonament, desactivat.** Si raona, triga prop d'un minut per pregunta.

**Mesures pròpies** amb les mateixes proves que a Qwen4-35B:

| | Qwen3.5-4B, 4 bits | Qwen4-35B, 3 bits |
|---|---|---|
| 116 preguntes (programació, eines i format) | 110 encerts | 111 encerts |
| Problemes difícils | 19 de 24 | 23 de 24 |
| Snake amb OpenCode (un fitxer) | Bé | Bé |
| Kanban amb OpenCode (tres fitxers, tres torns) | **No funciona**: no deixa afegir targetes, i l'agent diu que tot està bé | Bé |

És una sola passada de les preguntes: un punt de diferència no vol dir res. On es nota la diferència és en els problemes difícils i en la feina de diversos fitxers.

> La lliçó: prova sempre el que fa l'agent i, amb un model petit, demana canvis petits.

**I amb una mica més de màquina?**

- **La mateixa gràfica i 12 GB de RAM:** hi cap Qwen3.5-9B, amb 6,6 GB de VRAM. A les nostres proves fa el mateix: 108 de 116 i el Kanban també trencat.
- **16 GB de RAM:** ja hi cap Qwen4-35B en 3 bits, repartit entre la gràfica i la RAM, i aquest sí que fa bé el Kanban.

## 24. Equipament gaming/domèstic

**Una gràfica de 16 GB i 32 GB de RAM.** Qwen4-35B en 4 bits (36 GB de fitxers), context de 75k, amb visió, en un Linux amb escriptori. El model no cap a la gràfica: es reparteix.

![Equipament gaming](assets/images/diagrames/equipament-gaming.svg)

- **VRAM:** el que fa falta a cada token (atenció, MTP i KV cache) i el 40 % dels experts, els més usats.
- **RAM:** els experts que no caben a la gràfica.
- **SSD:** la taula de n-grames; només se'n llegeixen unes files per token.
- **Velocitat:** uns 108 tok/s amb una RTX 5060 Ti, per a un usuari (prova publicada, amb 64 GB de RAM i Windows).

> El repartiment és un càlcul nostre, a partir de proves publicades i de la documentació de Strata. No és una mesura.

## 25. Equipament de laboratori

**Un DGX Spark, amb 128 GB de memòria unificada.** Qwen4-35B en 4 bits, context de 75k, amb visió, per a 16 usuaris, amb TensorFold. És el servidor del curs.

![Equipament de laboratori](assets/images/diagrames/equipament-laboratori.svg)

Una sola memòria per a tot: el model hi cap sencer, sense repartir.

| | Velocitat (mesura pròpia) |
|---|---|
| Un usuari sol | ≈ 106 tok/s |
| 16 alhora | ≈ 27 tok/s cadascun, 432 en total |

Compara-ho amb l'equip gaming: per a una sola persona va igual de ràpid, 108 contra 106. La diferència és que aquest serveix una classe sencera.

## 26. Memòria unificada o PC gaming?

Dues famílies d'equips: els de **memòria unificada** (DGX Spark, Strix Halo), amb una sola memòria gran, i els **PC gaming**, amb una gràfica dedicada de poca memòria però molt ràpida. Ordenats per preu:

| | DGX Spark | Strix Halo | RX 9070 XT | RTX 5060 Ti | RX 6700 XT | RTX 3060 |
|---|---|---|---|---|---|---|
| Fabricant | NVIDIA | AMD | AMD | NVIDIA | AMD | NVIDIA |
| Motor | TensorFold | Halogen | Strata | Strata | Strata | Strata |
| Memòria | 128 GB | 128 GB | 16 GB + RAM | 16 GB + RAM | 12 GB + RAM | 12 GB + RAM |
| Ample de banda | 273 GB/s | 256 GB/s | 640 GB/s | 448 GB/s | 384 GB/s | 360 GB/s |
| Qwen4-35B, 4 bits | ≈ 106 tok/s | ≈ 100 tok/s | ≈ 113 tok/s | ≈ 108 tok/s | sense dades | ≈ 40 tok/s |
| Qwen4-35B, 3 bits | no li cal | no li cal | ≈ 122 tok/s | ≈ 107 tok/s | ≈ 99 tok/s | ≈ 104 tok/s |
| Usuaris alhora | 16 | 14 | 2, per torns | 2, per torns | 1 | 1 |
| Context per usuari | 75k | 75k | 75k | 75k | no consta | no consta |
| Preu (Espanya) | ≈ 9.000 € | ≈ 3.450 € | ≈ 1.100 € | ≈ 880 € | ≈ 645 € | ≈ 460 € |

> ⚠️ Mesures aproximades, a partir de dades pròpies i d'internet. Totes les velocitats són amb **un sol usuari**.

Com llegir-la:

- **Per a una persona, tots van igual de ràpid.** Un PC amb una gràfica de 16 GB escriu tan de pressa com un Spark.
- **Amb 12 GB, la quantització decideix.** En 4 bits van més experts a la RAM i la RTX 3060 es queda en 40 tok/s; en 3 bits hi caben més experts i puja a 104.
- **3 bits o 4?** Amb aquest model la diferència de qualitat sembla petita: 77 de 80 en programació amb 3 bits i 75 de 80 amb 4, a les nostres proves. No ho hem provat en sessions llargues.
- **La diferència gran és la fila d'usuaris.** Amb el model repartit, el servidor fa torns: les peticions s'esperen. Amb memòria unificada, n'atén catorze o setze de debò alhora.

Avisos sobre les columnes:

- **RTX 5060 Ti:** la velocitat en 3 bits, els usuaris i el context els hem mesurat amb una **RTX 4060 Ti de 16 GB**, la generació anterior, que a Espanya està esgotada. Amb dos agents d'OpenCode alhora, tots dos acaben la feina i cadascun triga aproximadament el doble.
- **Strix Halo:** els 100 tok/s i els 14 usuaris són estimacions nostres, una mica per sota del Spark, amb el mateix model. La prova publicada en dona uns 120 tok/s, però amb un model més comprimit, i n'atén setze alhora, però amb 16k de context per cap, no amb 75k.
- **RX 6700 XT:** el suport a Strata és experimental i depèn molt de la versió.
- **Usuaris de les gràfiques de 12 GB:** hi posem un sol usuari perquè no ho hem provat.
- **La RAM del PC** no surt a la taula perquè no l'hem mesurada amb Strata. Com a referència, 32 GB.

## 27. Per què la memòria unificada?

Si un PC amb una gràfica de 880 € escriu igual de ràpid, per què gastar-ne 3.450 o 9.000?

> La memòria unificada no dona més velocitat: dona espai.

Tres maneres de fer servir els mateixos 128 GB:

![Tres usos de la memòria unificada](assets/images/diagrames/usos-memoria-unificada.svg)

| Ús | Què hi cap |
|---|---|
| **Una classe** | El model sencer i les converses de 16 alumnes alhora, i encara en queden 29 GB lliures |
| **Diversos models d'investigació** | Un model de text, un de visió i un de veu carregats alhora, amb les dades a la mateixa memòria |
| **Fine-tuning** | Ajustar un model amb dades pròpies necessita molta més memòria que fer-lo servir, i les dades no surten del centre |

Només la primera barra és mesurada; les altres dues són orientatives.

**Conclusió.** Per a una sola persona que programa amb un model que hi cap, un PC gaming surt molt més a compte. La memòria unificada es justifica quan cal servir un grup o fer coses que no caben en una gràfica.

---

# Part 5 · Desplegar conversant

En lloc d'aprendre els paràmetres de cada motor, que canvien cada pocs dies, demanem a l'agent que inspeccioni la màquina, comprovi que la configuració que volem hi cap i la desplegui. Nosaltres decidim què necessitem i revisem el que fa.

## Recordatori: serveis remots

Per desplegar conversant, l'agent treballa al servidor per SSH. Amb un parell de claus, els agents poden fer SSH sense conèixer la contrasenya: tot el que s'escriu al xat arriba al model.

| On | Què hi ha |
|---|---|
| El teu ordinador, a `~/.ssh/` | La **clau privada** (`id_ed25519`), que no surt mai d'aquí, i la **clau pública** (`id_ed25519.pub`), que es pot copiar |
| El servidor, a `~/.ssh/authorized_keys` | La llista de claus públiques que poden entrar com aquest usuari |

Canvia `usuari@IP` pel teu usuari i el nom o la IP del servidor, i `2225` pel port (si és el 22, no cal posar `-p`):

```bash
ssh-keygen -t ed25519
ssh-copy-id -i ~/.ssh/id_ed25519.pub -p 2225 usuari@IP
ssh usuari@IP -p 2225
```

- `ssh-keygen` crea les dues claus. Si acceptes el nom que proposa (tecla Retorn), sempre es diuen `id_ed25519` i `id_ed25519.pub`. Es fa una sola vegada: si ja tens `~/.ssh/id_ed25519`, salta aquest pas.
- `ssh-copy-id` afegeix la clau pública a `authorized_keys` del servidor. Demana la contrasenya per última vegada.
- **`-i` diu quina clau es copia.** Si tens més d'una clau i no ho indiques, en pot copiar una altra que `ssh` després no ofereix, i continuarà demanant la contrasenya.
- **El port va abans de l'adreça** a `ssh-copy-id`. Si el poses al final, com a `ssh`, dona l'error «Too many arguments».
- L'últim `ssh` ja ha d'entrar sense demanar res.

A Windows no hi ha `ssh-copy-id`. Des del PowerShell:

```powershell
type $env:USERPROFILE\.ssh\id_ed25519.pub | ssh usuari@IP -p 2225 "mkdir -p ~/.ssh && cat >> ~/.ssh/authorized_keys"
```

> La clau privada no es posa mai en un repositori ni s'enganxa en un prompt. I `authorized_keys` dona accés: revisa de tant en tant quines claus hi ha.

## Per què contenidors

Hi ha dos motius per servir els models amb Docker.

| Motiu | Què vol dir |
|---|---|
| **Diversos models alhora** | Cada model va al seu contenidor i escolta al seu port: un model de llenguatge per als agents, un de generació de vídeo i un classificador, tots a la mateixa màquina |
| **Motors a mida, sistema intacte** | Cada contenidor porta el seu motor, amb les seves versions, les seves llibreries i, si cal, un pedaç propi. Al sistema només hi ha Docker i el driver de la gràfica |

- **Els motors canvien cada pocs dies.** Si s'instal·len directament a la màquina, actualitzar-ne un en pot trencar un altre.
- **Provar una versió nova és engegar un altre contenidor;** tornar enrere és aturar-lo.
- **El límit és la memòria:** tots els models engegats alhora hi han de cabre junts.

> **Mac: sense contenidors.** Al Mac, Docker no pot fer servir la GPU; el motor s'hi instal·la directament al sistema.

## Activitat guiada · Desplegar un model

Es fa a classe amb el docent, en un repositori nou, `ia-08-inferencia`. Els prompts són a [`assets/prompts-08-inferencia.md`](assets/prompts-08-inferencia.md), amb el mateix número de pas.

| Pas | Què es fa | Què en surt |
|---|---|---|
| 0 | Repositori nou a GitHub, clonat, amb OpenCode obert | El repositori buit |
| 1 | El `.gitignore` | `.gitignore` i el primer commit |
| 2 | Dir a l'agent en quina màquina treballarem: el teu ordinador o un servidor per SSH | `MACHINE.md` |
| 3 | L'agent inspecciona la màquina. Després li dius què hi vols desplegar, amb el prompt del teu cas, i ell comprova que hi cap | L'inventari i la proposta a `MACHINE.md`, amb el compte de memòria |
| 4 | Docker i les condicions (al Mac, les condicions sense Docker) | `AGENTS.md` amb les regles, i la memòria que veuen els contenidors |
| 5 | L'agent prepara la configuració i, amb el teu sí, l'engega i fa una petició de prova | `compose.yml` (o un script d'arrencada, al Mac), el servidor en marxa i els tokens per segon a `MACHINE.md` |
| 6 | Connectar OpenCode amb el servidor | Un proveïdor a la configuració global: `local-machine` o `ssh-remote` |

- **`MACHINE.md`** diu on s'executa el model, què té la màquina i què s'hi ha desplegat. Els prompts següents parlen sempre de «la màquina de `MACHINE.md`».
- **La proposta** no la tria l'agent: la tries tu, segons la màquina, amb un dels tres prompts del pas 3. L'agent en busca les mides reals i fa el compte de memòria. Ha de cabre a la memòria disponible, no a la total; si no hi cap, ho diu i s'atura.
- **Memòria disponible, no memòria lliure.** El sistema fa servir la memòria que sobra per guardar fitxers llegits fa poc, i la torna quan un programa la demana. Per això la «lliure» sempre és poca, sobretot al Mac, i enganya. La que compta és la disponible: la que el sistema pot donar ara a un programa nou.

| La teva màquina | Què s'hi desplega |
|---|---|
| Sense gràfica, o amb menys de 16 GB de VRAM | LFM3-1.7B en 4 bits, amb llama.cpp, només amb la CPU (al Mac, amb la gràfica integrada) |
| Una gràfica de 16 GB de VRAM o més | Qwen4-35B, repartit entre la gràfica i la RAM, amb Strata |
| Memòria unificada de 64 GB o més | Qwen4-35B en 4 bits, sencer a la memòria |

- **Per què un model petit per a gairebé tothom.** Sense una gràfica gran, cap model que programi bé va prou ràpid. El LFM3 ocupa 1,1 GB, funciona a qualsevol ordinador i serveix per aprendre a desplegar i per a feines acotades, com classificar o extreure dades. Els resums de textos curts li surten, però cal revisar-los.
- **Per què el límit és a 16 GB de VRAM.** Strata també fa anar el Qwen4-35B amb gràfiques de 8 o 12 GB, com hem vist als equipaments, però amb poc marge, i en aquesta activitat no ho hem provat. A classe fem el camí segur. Amb una gràfica de 12 GB pots provar el prompt B després; si l'agent diu que no hi cap, torna a l'A.
- **Les condicions de Docker** queden a `AGENTS.md`: versió de la imatge fixada, port només a `127.0.0.1`, pesos en un volum, cap clau als fitxers, i demanar permís abans d'aturar, baixar o esborrar.
- **Docker pot veure menys memòria que la màquina.** Amb Docker Desktop, com a Windows, els contenidors corren dins d'una màquina virtual que només té una part de la RAM. L'agent ho mira amb `docker info`; si la proposta no hi cap, o li dones més memòria a Docker o tornes al pas 3 amb el prompt del model petit.
- **La configuració s'ensenya abans d'engegar-la.** L'agent l'escriu, l'explica i espera el sí abans de baixar o engegar res. Després fa una petició de prova i anota els tokens per segon a `MACHINE.md`.
- **Si el port és ocupat o hi ha un altre servidor de models, l'agent no l'atura:** t'ho diu i espera.
- **La clau d'API del servidor.** Com que només escolta a `127.0.0.1`, el servidor no en demana si el motor ho permet. Hi ha motors que n'exigeixen una, com Strata: llavors la genera el motor mateix, l'agent no l'escriu mai al repositori ni la mostra, i al pas 6 la posa només a la configuració global d'OpenCode.
- **El proveïdor** va a la configuració global d'OpenCode (`~/.config/opencode/`), no a l'`opencode.json` del projecte: així el model es pot triar des de qualsevol projecte. Es diu sempre igual, perquè sigui fàcil de trobar: `local-machine` si el model és al teu ordinador i `ssh-remote` si és en un servidor. El model hi surt amb el seu nom real. Si repeteixes el procés, el proveïdor se substitueix. Després s'escriu `/reload` i es tria a `/models`. El servidor escolta sempre al port 8000, a tots els desplegaments. Amb un servidor remot cal deixar obert un túnel SSH cap a aquest port (`ssh -N -L 8000:127.0.0.1:8000 usuari@IP -p 2225`). L'agent mira si ja n'hi ha un d'obert i el fa servir; si no, tria el port 8000 del teu ordinador, o un altre si està ocupat, i et dona l'ordre; si OpenCode diu `ECONNREFUSED`, és que falta el túnel o el servidor està aturat. La tasca T8 fa servir aquest proveïdor.

> **Mac: sense contenidors.** Al Mac, Docker no pot fer servir la GPU. El motor s'hi instal·la directament al sistema, encara que hi hagi Docker. El pas 4 hi té un prompt propi: les mateixes condicions, amb un script `start.sh` que engega el servidor i un `stop.sh` que l'atura, en lloc del `compose.yml`.

## Ampliació · El laboratori de models

No es fa a classe. Serveix per comparar configuracions (una altra quantització, un altre model o un altre motor) mesurant-les sempre igual. Es fa al mateix repositori, `ia-08-inferencia`, i els prompts són a l'apartat «Ampliació» de [`assets/prompts-08-inferencia.md`](assets/prompts-08-inferencia.md).

**A1 · L'estructura del laboratori**

```text
ia-08-inferencia/
  models/       # un fitxer per configuració
  tests/        # la prova ràpida: un sol script
  results/      # una carpeta per prova, amb la data
  HISTORY.md    # una fila per prova: què, quan i veredicte
```

- **Una configuració és un fitxer; una prova, una fila.**
- Tot al git: es pot tornar a qualsevol configuració anterior.
- Ni els pesos ni les claus: van en un volum i a `tokens.env`, fora del git.

**A2 · La prova ràpida**

| Mesura | Què és |
|---|---|
| Prefill | Tokens per segon d'entrada, amb un prompt de 3.000 tokens |
| Generació | Tokens per segon de sortida |
| Intel·ligència | 10 preguntes amb resposta comprovable: càlcul, dades, format i eines |

- Sempre el mateix script, `tests/quick-test.mjs`: així les configuracions es poden comparar.
- Cada prova deixa una carpeta a `results/` i una fila a `HISTORY.md`.
- Mira quines preguntes falla: diu més que la nota.

**A3 · Una segona configuració**

```mermaid
flowchart LR
  A["Demanar<br/>dius què necessites"] --> B["Desplegar<br/>l'agent escriu el compose"]
  B --> C["Provar<br/>el mateix script"]
  C --> D["Anotar<br/>una fila a l'historial"]
  D --> E["Decidir<br/>adoptada o descartada"]
```

> La conversa canvia; la prova i l'historial, no.

- Els paràmetres els busca l'agent a la documentació del dia.
- Tu decideixes què necessites, què és acceptable i què et quedes.

## 28. Arquitectura recomanada: proxy

![Arquitectura amb proxy](assets/images/diagrames/arquitectura-proxy.svg)

El proxy protegeix, valida i distribueix les crides:

- **No exposis mai vLLM (ni llama.cpp, TensorFold o Strata) a internet.**
- Un sol punt d'entrada HTTPS.
- El proxy decideix com s'exposen els models, encara que canviïn.
- Amaga la configuració real.
- Reparteix la càrrega entre servidors.

### Administració del proxy

Es pot entrar com a usuari (amb correu electrònic) o com a `admin`. La contrasenya d'admin es defineix a `settings.env` (`ADMIN_PASSWORD`), que mai no s'ha de pujar al repositori.

![Admin del proxy](assets/images/captures/08-proxy-admin.png)

**Proveïdors**

| Camp | Significat |
|---|---|
| Provider slug | Nom intern del proveïdor |
| Name | Nom visible |
| Base URL | URL de les crides tipus OpenAI |
| Public alias | Nom exposat: el que els clients posen a `opencode.json` |
| Provider model | Nom del model al proveïdor |
| Context limit | Context disponible per als usuaris (cal posar-lo a `opencode.json`) |
| Output limit | Límit de sortida (cal posar-lo a `opencode.json`) |

![Proveïdors](assets/images/captures/08-proxy-proveidors.png)

**Grups**: cada grup d'usuaris té assignats els proveïdors on van les seves peticions. Si n'hi ha diversos, les crides es balancegen segons el rendiment recent de cada proveïdor.

![Grups](assets/images/captures/08-proxy-grups.png)

## Tasca de la sessió · Projecte «Lliuraments» (T8)

L'enunciat de la T8 és a [enunciats/08 - Tasca T8.md](../enunciats/08%20-%20Tasca%20T8.md).

L'agent escriu un banc de proves petit, amb Node.js: un programa que fa les mateixes peticions a cada model i n'apunta els tokens per segon i els encerts en tres preguntes. Es passa als dos models del servidor del curs, `active-model` i `deepseek-flash`. El lliurable és `docs/models.md`, amb la taula i una conclusió teva.

- **No cal cap ordinador potent:** la prova només necessita Node.js i el servidor del curs.
- **El model local és opcional.** Qui tingui en marxa el de l'[activitat guiada](#activitat-guiada--desplegar-un-model) l'afegeix com a tercera fila.
- **Tres preguntes són poques.** Diuen si un model respon bé coses senzilles, no si sap programar: per a això, recorda el que hem vist a [Equipament sense gràfica](#22-equipament-sense-gràfica).

## Resum

- **Memòria:** pesos + una KV cache per usuari + el servidor. El context i la concurrència la fan créixer.
- **Model:** Artificial Analysis per comparar, Hugging Face per trobar-lo i la mida dels fitxers per saber si hi cap.
- **Servidor:** vLLM per a molta gent; TensorFold en un Mac o un DGX Spark; Strata per a models grans en un PC gaming.
- **Desplegar:** conversant amb l'agent, i llegint la configuració abans d'engegar-la. Per comparar configuracions, una prova fixa i un historial.
- **OpenCode:** un proveïdor per servidor; quan el servidor és per a un grup, sempre un proxy HTTPS davant.
