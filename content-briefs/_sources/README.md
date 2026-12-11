# Les sources officielles

Ce dossier contient les textes qui font foi. **On ne les modifie jamais.** Tout le reste du dépôt
— la carte du programme, les relevés dans les `chapter.json`, les Déclics — en dérive et peut se
tromper ; eux non.

## Programme de mathématiques, seconde générale et technologique

| Fichier                                | Reçu             | SHA-256 (12 premiers) | Rôle                                                                      |
| -------------------------------------- | ---------------- | --------------------- | ------------------------------------------------------------------------- |
| `BO26-maths-seconde-annexe-515402.pdf` | 11 décembre 2026 | `89768b0bc683`        | **La source des extraits officiels** collés dans les `chapter.json`.      |
| `BO26-maths-seconde.pdf`               | 23 novembre 2026 | `05c5403d45bf`        | Téléchargé plus tôt ; source de la transcription `00-carte-programme.md`. |

Les deux PDF font 13 pages et portent le même programme, mais **ce ne sont pas le même fichier**
(341 137 et 334 862 octets). Rien ici ne permet de dire lequel est la version la plus récente.
C'est celui du 11 décembre qui sert de référence, parce que c'est de lui que viennent les extraits
mot pour mot.

### ⚠ Identification à confirmer

Le texte du PDF **ne contient ni le numéro NOR ni la date de l'arrêté**. L'identification suivante
vient d'ailleurs et **reste à confirmer par Ethan** :

- Bulletin officiel n° 14 du 2 avril 2026
- Arrêté du 26 février 2026
- NOR MENE2602914A
- Programme applicable à la rentrée 2026-2027

Tant que ce n'est pas confirmé, ces références ne vont nulle part en dehors du dépôt : pas dans
l'application, pas dans un dossier, pas dans une présentation.

### Où lire quoi

| Section du programme               | Page |
| ---------------------------------- | ---- |
| Vocabulaire ensembliste et logique | 4    |
| Arithmétique                       | 7    |
| Nombres réels                      | 7    |

## Comment ces textes entrent dans le dépôt

Ils ne sont jamais recopiés par un modèle. Ethan les colle à la main dans le fichier à trous d'un
chapitre, puis l'import les range :

```bash
npm run extraits:creer -- M2-REE        # fabrique content-briefs/extraits/M2-REE.txt
npm run extraits:importer -- M2-REE     # le range dans le chapter.json
```

Un Déclic ne peut pas passer à `valide` tant qu'une exigence qu'il couvre n'a pas son texte
officiel. Voir `LE-DECLIC.md` et `LA-METHODE.md`.
