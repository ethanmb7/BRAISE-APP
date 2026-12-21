# La méthode BRAISE — v2

`LA-METHODE.md` (v1) répond à une question : **comment faire passer une idée de maths.** Ses huit
mécanismes restent valables et ce document ne les remplace pas.

Mais v1 ne répond pas à la question que BRAISE traite réellement : **pourquoi quelqu'un ouvre
l'application, et pourquoi quelqu'un qui a décroché recommence.** Elle le reconnaît elle-même, §5 :
« un effet de 0,83 multiplié par zéro séance vaut zéro », puis elle note que le seul levier
d'engagement bien mesuré est refusé et qu'« on doit en trouver un autre » — sans en proposer aucun.

v2 écrit cet étage manquant, et réécrit la méthode autour. Elle ajoute trois choses que v1 n'avait
pas : **ce qui fait décrocher**, **ce que les troubles imposent**, et **ce qu'on emprunte aux
méthodes existantes en le corrigeant**.

> **La règle de v1 tient en v2 : aucun chiffre de ce document ne va dans l'application ni dans une
> présentation** tant que l'article complet correspondant n'a pas été lu. Les chiffres sont ici pour
> décider, pas pour vendre.

---

## 1. Le panel

Chaque métier ci-dessous a été tenu comme un point de vue argumenté, ancré soit sur une source citée
en fin de document, soit sur une règle déjà écrite dans le dépôt. Ce ne sont pas des personnes
réelles consultées : c'est une façon de forcer huit regards différents sur la même méthode, et de ne
pas laisser le regard « concepteur » décider seul.

| Métier                     | Ce qu'il regarde                            | Ce qu'il a changé dans la méthode                                                     |
| -------------------------- | ------------------------------------------- | ------------------------------------------------------------------------------------- |
| Chercheur en apprentissage | les effets mesurés                          | rien : v1 §1 tient. Il a seulement corrigé le bulletin (le tri est à moitié construit) |
| Chercheur en motivation    | pourquoi on continue                        | **le §3 entier** — les cinq besoins deviennent la colonne vertébrale                   |
| Prof de maths de seconde   | ce qui coûte des points en contrôle         | la carte du mot et de la notation reste obligatoire, même quand elle n'est pas drôle  |
| Orthophoniste              | la mémoire de travail, la vitesse de lecture | **§5** — jamais d'étape à retenir dans la tête, jamais de chrono                       |
| Psychologue                | l'anxiété, le sentiment de compétence       | l'anxiété des maths n'est pas un symptôme du niveau — §2                               |
| Concepteur d'app pour ados | pourquoi on rouvre                          | la conversation comme forme, et le groupe qui se tait — §6                            |
| Lycéen qui a décroché      | ce qui sent le cours                        | droit de voir la réponse ; aucun écran ne se gagne                                     |
| Parent                     | ce qu'il voit, lui                          | il ne voit rien par défaut — §7                                                        |

---

## 2. Le diagnostic : ce qui fait décrocher n'est pas l'ignorance

Trois faits, et le troisième retourne la définition de la cible.

**L'anxiété des maths est massive chez les adolescents.** Les estimations vont de 30 % à 59 % selon
les méta-analyses — fourchette large, donc à lire comme un ordre de grandeur. Le lien avec la
performance est réel et négatif, autour de r = −0,34 sur 131 études. Rien de surprenant.

**Mais l'anxiété n'est pas un symptôme du niveau.** C'est le résultat qui compte le plus pour nous :
**77 % des enfants très anxieux en maths ont une performance normale ou élevée.** Les deux choses se
dissocient largement. Autrement dit, « ceux que la façon classique met en échec » ne sont pas
« les mauvais en maths » — ce sont, en bonne partie, des élèves capables à qui le dispositif coûte
trop cher émotionnellement pour qu'ils y retournent.

**Et traiter l'anxiété ne suffit pas, traiter la compétence non plus.** La méta-analyse des
interventions (50 études) trouve g ≈ −0,47 sur l'anxiété et g ≈ 0,50 sur la performance, mais avec
un partage net : les approches thérapeutiques réduisent mieux l'anxiété, les approches par
l'entraînement améliorent mieux les résultats, et c'est **la combinaison** qui fait le mieux sur
l'anxiété. Autre signal à ne pas rater : **seules les interventions longues** ont montré un gain de
performance significatif ; les courtes et moyennes, non.

> **Conclusion du §2.** BRAISE ne doit pas choisir entre « rassurer » et « faire apprendre ». Les
> deux séparément font la moitié du travail. Et une app qui marche trois jours ne peut rien
> produire : l'effet demande de la durée.

---

## 3. Les cinq besoins, et la règle que chacun impose

C'est la colonne vertébrale de la v2. Chaque besoin porte un chiffre, et surtout **une règle de
produit** — si la règle n'est pas vérifiable sur un écran, le besoin n'est pas traité.

### 3.1 Compétence — « je peux »

C'est le besoin le plus prédictif de la motivation autonome, devant l'autonomie et le lien. Dans les
interventions expérimentales, le soutien de la compétence donne g ≈ 0,48.

> **Règle.** Le premier geste d'une séance est **réussissable sans rien connaître**. C01 est déjà
> écrit comme ça. v2 l'étend : **aucun écran de BRAISE ne commence par ce que l'élève ne sait pas
> encore faire.** Ni la carte Pioche, ni Réviser, ni le tri.

### 3.2 Autonomie — « je choisis »

Les interventions qui soutiennent l'autonomie donnent le plus gros effet du lot (g ≈ 1,14 en
expérimental — chiffre à traiter avec méfiance, il est très grand pour de l'éducation, et le même
travail trouve g ≈ 0,19 en pré/post). En observationnel, sur 144 études et plus de 79 000 élèves, le
soutien à l'autonomie corrèle à r ≈ 0,50 avec le sentiment d'autonomie.

> **Règle.** À chaque moment, l'élève a **au moins deux sorties, dont une sans effort**. Reprendre,
> passer, voir la réponse, revoir. **Voir la réponse n'est jamais puni ni commenté.** Un chemin
> unique, même doux, est un chemin subi.

Et sa conséquence dure : **rien ne se débloque.** Pas de carte verrouillée, pas de « finis d'abord ».
C'est déjà la règle du dépôt (« le blocage de la progression est abandonné : ce serait une
punition ») — v2 lui donne sa raison.

### 3.3 Lien — « je ne suis pas seul avec ça »

C'est le besoin le moins bien soutenu par les chiffres : l'effet des interventions sur le lien n'est
pas significatif dans la méta-analyse, et il arrive dernier comme prédicteur. **On ne le traite donc
pas comme un levier d'apprentissage.** On le traite comme un levier de *retour* — et c'est là qu'il
paie la dette ouverte de v1 §5.

> **Règle.** Braise n'est pas un assistant, c'est **quelqu'un qui était là**. Et la scène d'un
> Déclic n'est jamais une adresse de prof à élève : c'est une situation entre pairs, où l'élève
> tranche. Jamais de comparaison, jamais de score d'autrui.

La substitution proposée au classement est celle-ci : **une conversation qui a bougé est une raison
de revenir qui ne compare personne.** C'est une hypothèse, pas un résultat ; elle est à mesurer (§8).

### 3.4 Sécurité — « ça ne peut pas mal tourner »

Découle directement du §2 : si l'anxiété est le frein principal et qu'elle ne dit rien du niveau,
alors tout ce qui ressemble à une évaluation coûte plus qu'il ne rapporte.

> **Règle.** **Pas de chrono, pas de vies, pas de série à ne pas casser, pas de rouge.** Une erreur
> produit une explication, jamais un verdict. Et rien n'est irréversible : on peut rejouer tout, tout
> le temps.

La série (« streak ») mérite d'être nommée explicitement, parce que c'est la mécanique que toutes
les apps copient : **une série est une punition différée.** Le jour où elle casse, elle donne une
raison de ne pas revenir. BRAISE n'en aura pas.

### 3.5 Sens — « ça sert à quelque chose »

Le seul mécanisme de « mindset » qui tient à l'épreuve d'un essai national est petit (d ≈ 0,11 sur
65 lycées, +0,10 point de moyenne) **mais concentré sur les élèves en difficulté** — exactement
notre cible — et il a aussi augmenté de 3 points l'inscription en maths avancées. La méta-analyse
large donne d ≈ 0,08.

> **Règle.** Le mindset de croissance est **un ton, jamais un discours.** On ne dit pas « le cerveau
> est un muscle » : on montre, à la fin, **ce qui a changé** — « tu viens d'attraper ça ». La carte
> de fin existe pour ça, et elle est la seule trace de progression.

---

## 4. Les méthodes qu'on emprunte, et ce qu'on corrige à chacune

BRAISE n'invente pas une méthode. Elle en assemble huit, et **corrige chacune sur le point précis où
la littérature dit qu'elle ne tient pas** dans notre cas : des lycéens, en maths, sur un téléphone,
cinq minutes.

| Méthode                            | Ce qu'on prend                                | Ce qui ne marche pas tel quel                                                           | Ce que BRAISE en fait                                                   |
| ---------------------------------- | --------------------------------------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| **Pédagogie de maîtrise** (Bloom)  | ne pas avancer sur du sable                   | le « 2 σ » est très optimiste ; l'effet réel tourne autour de 0,59, et Slavin note qu'à temps égal elle perd | **maîtrise à 2 sur 3, qui ne ferme aucune porte** — on marque, on ne bloque pas |
| **Répétition espacée** (Leitner)   | revenir au bon moment                         | en maths l'effet est modeste (g ≈ 0,28)                                                   | SM-2 reste, mais ce n'est **pas** le moteur de la méthode                |
| **Rappel actif**                   | la plus célèbre, et la plus mal employée      | g ≈ 0,18 en maths, intervalle traversant zéro ; g ≈ 0,53 sur le **factuel** seulement     | cantonné au **mot, à la notation, au vrai/faux** — jamais au savoir-faire |
| **Exemple entièrement résolu**     | montrer toutes les étapes                     | un paragraphe qui énonce la règle n'est pas un exemple résolu                             | la révélation **déroule un cas**, la règle vient après comme résumé      |
| **Échec productif** (Kapur)        | chercher avant qu'on explique (g ≈ 0,36)      | demande un dispositif fidèle, sinon l'effet s'effondre                                    | C01, et le droit d'être difficile à résoudre                             |
| **Entremêlement** (Rohrer)         | le plus grand effet du dossier                | c'est un **ordre**, pas un contenu ; et il rend l'entraînement moins confortable          | **le tri** — « c'est lequel ? », jamais deux fois la même notion de suite |
| **Technique Feynman / s'expliquer**| « explique-le pour vérifier que tu as compris »| en maths, les invites d'auto-explication sur un exemple résolu sont un **modérateur négatif** | **remplacée** : on n'explique pas à soi-même, on **tranche entre deux avis** |
| **Ludification par classement**    | le levier d'engagement le mieux mesuré        | il rebâtit la pression que l'app existe pour retirer                                      | **refusé**, et remplacé par la conversation (§3.3), à mesurer            |

La ligne Feynman est la correction la plus intéressante du tableau, et elle mérite d'être dite en
clair. Tout le monde recommande « explique avec tes mots ». Sur notre registre exact — maths,
exemple résolu — le signe est contre. **Mais ce que la technique cherche est juste** : vérifier
qu'on a compris et pas deviné. v2 garde l'objectif et change le geste : **juger l'explication de
quelqu'un d'autre**. C'est ce que fait la scène du groupe, et c'est ce que font déjà C05, C09 et
C10.

---

## 5. Ce que les troubles imposent — et pourquoi c'est la méthode, pas une option

L'état de la littérature est ici **nettement plus faible** que dans les §1 à 4 : beaucoup de sources
praticiennes, peu d'essais contrôlés, presque rien de spécifique au lycée. On écrit donc ce qui est
soutenu, on refuse d'inventer le reste, et on choisit les règles qui **ne coûtent rien à personne**.

**Ce qui est soutenu.** Le goulot est la **mémoire de travail** et la **vitesse de dénomination**.
Une étude descriptive néerlandaise sur 84 élèves de 8 à 18 ans place la vitesse de dénomination en
première explication des difficultés en maths, puis la mémoire à court terme et de travail, puis la
planification. Dyscalculie, dyslexie et troubles de l'attention se chevauchent souvent. Et la
synchronisation **audio + surlignage** aide à suivre un texte.

**Ce qui n'est pas soutenu, et qu'on n'utilisera pas.** Les polices « spéciales dyslexie » : les
résultats sont contestés, et une étude sur des élèves de la 4ᵉ à la terminale trouve **aucune
différence** entre une police classique et une police dédiée, avec une police neutre (Roboto) la
plus efficace des trois. Les filtres colorés, pareil. On ne mettra pas de fonctionnalité qui a l'air
sérieuse et ne l'est pas.

> **Les quatre règles, applicables tout de suite, et bonnes pour tout le monde :**
>
> 1. **Aucune étape ne se retient dans la tête.** Ce qui a été établi reste visible à l'écran quand
>    l'étape suivante en dépend. C10 est le cas à vérifier en premier.
> 2. **Aucun chrono, nulle part.** La vitesse de lecture n'est pas la compréhension, et le temps
>    limité est le format qui pénalise le plus ces profils.
> 3. **Tout texte peut être écouté**, avec le mot en cours surligné. C'est la seule aide
>    technologique du lot qui soit soutenue par des données.
> 4. **L'espacement et la taille se règlent**, et le réglage est **dans le produit, pas dans un menu
>    « accessibilité »** — parce qu'un menu séparé est un menu que personne n'ouvre.

Et la règle de fond : **une app qui se lit confortablement quand on a un trouble se lit
confortablement dans le bus.** On ne construit pas une version adaptée ; on construit une seule
version, correcte.

---

## 6. La méthode réécrite

### Ce qui ne change pas

Les trois propriétés du Déclic tiennent, et v2 les confirme plutôt qu'elle ne les corrige :

1. **L'élève agit avant qu'on lui dise** — soutenu par le pré-test et l'échec productif.
2. **L'aide se retire, elle ne s'ajoute pas** — c'est le besoin de compétence qui se construit.
3. **Se tromper produit de l'information, jamais un jugement** — c'est le besoin de sécurité.

### Les deux propriétés que v2 ajoute

4. **On entre toujours par un choix.** Pas seulement dans un Déclic : à l'ouverture de l'app. Deux
   portes au minimum, et aucune n'est « la bonne ». (§3.2)
5. **On sort toujours avec quelque chose.** Un Déclic ne se termine pas par un résultat mais par un
   objet qu'on garde. C'est la seule forme de progression visible, et elle n'est comparable à
   personne. (§3.5)

### La forme : onze cartes dans une conversation

Le Déclic garde ses onze cartes et leur ordre. Ce qui change est **le registre** : la conversation
n'est pas un format court, c'est la peau du Déclic entier. Et elle rend visible la propriété 2 :

| Cartes  | Ce qui se passe dans la conversation                                  |
| ------- | ---------------------------------------------------------------------- |
| C01–C05 | le groupe parle beaucoup ; la situation et le piège viennent des autres |
| C06     | le groupe répond encore, mais moins                                   |
| C07–C09 | **le groupe s'est tu.** Il n'y a plus que l'élève et la question       |
| C10     | personne. La validation se joue sans filet                            |
| C11     | ce qu'on garde est **épinglé dans la conversation**                    |

**Le soutien qui disparaît devient visible**, au lieu d'être une règle écrite dans un document.
C'est la trouvaille de cette version.

Et le Déclic n'est qu'une des quatre formes dont un chapitre a besoin : voir §11.

### Ce qu'il manque encore au catalogue

- **La carte du tri** — « c'est lequel ? ». L'ordre de tirage existe (`entrelacer.ts`,
  `themeSession.ts`), le type de carte non. Il lui faut le champ `notion` : **7 Déclics sur 28
  l'ont**, les quatorze d'Arithmétique non. C'est de l'écriture, pas du moteur.
- **La preuve à remettre dans l'ordre** — bloque 10 exigences dans 7 chapitres.
- **Le repère du plan** — ouvre à lui seul près de 40 % du programme.

---

## 7. Les autres : prof, parent, copains

**Le professeur.** Rien ne remplace sa relecture, et aucun mécanisme du §1 ne détecte une idée
fausse. Décision inchangée : rien ne se publie sans relecture par quelqu'un dont c'est le métier.

**Le parent.** La demande naturelle est un tableau de bord. **La réponse de v2 est non, par
défaut.** Un parent qui voit les résultats transforme l'app en bulletin, c'est-à-dire exactement en
ce qu'on retire. Ce qu'on peut offrir, si l'élève le déclenche lui-même : **montrer une carte
gardée**, jamais un suivi.

**Les copains.** Ils existent dans la scène, pas dans le produit. Pas de comptes liés, pas de défi
envoyé, pas de vu/lu réel. Le groupe du Déclic est une **fiction assumée** — et ça doit être lisible
par l'élève, sinon c'est un mensonge.

---

## 8. Ce qu'on mesure avec les premiers testeurs

Les trois mesures de v1 tiennent. v2 en ajoute deux, qui portent sur ce que v2 a ajouté.

| Question                                | Comment                                                     | Ce qui compterait                                        |
| --------------------------------------- | ----------------------------------------------------------- | --------------------------------------------------------- |
| Est-ce qu'elle revient ? _(v1)_         | ouverture au jour 1 et au jour 3, sans relance              | la seule mesure qui invalide tout le reste               |
| Est-ce que l'idée tient ? _(v1)_        | C09 reposé à J+3 sans aide                                  | réussi sans avoir rouvert C04                            |
| Est-ce que le tri discrimine ? _(v1)_   | mélangé vs groupé, deux notions comparables                 | l'écart à J+0 va dans le sens du groupé — c'est **attendu** |
| **Est-ce que ça fait moins peur ?**     | une question avant / après, sur l'appréhension des maths    | une baisse, même petite ; **et surtout pas de hausse**   |
| **Est-ce qu'elle se sent libre ?**      | « tu avais l'impression de choisir ? » + usage réel de « voir la réponse » | qu'elle l'utilise sans culpabilité — si personne n'ose, la règle 3.2 est fausse |

Deux pièges à connaître d'avance. Le premier vient de v1 : **mesurer le tri à J+0 conclurait
l'inverse de la vérité.** Le second vient du §2 : **le gain de performance lié à la baisse d'anxiété
n'est pas immédiat**, et seules les interventions longues en ont montré un. Sur huit à douze élèves
et quelques semaines, on lit des tendances et des signaux de rejet, pas des effets.

---

## 9. Ce qu'on refuse, avec la raison

| Refusé                        | Raison                                                                       |
| ----------------------------- | ----------------------------------------------------------------------------- |
| Classement entre élèves       | rebâtit la pression que l'app retire ; dette d'engagement assumée (§3.3)      |
| Série à ne pas casser         | une punition différée (§3.4)                                                  |
| Chrono                        | pénalise la lecture lente, pas la compréhension (§5)                          |
| Verrouiller la suite          | supprime l'autonomie, le besoin au plus gros effet mesuré (§3.2)              |
| « Faux » seul                 | un feedback nomme l'idée avant de corriger ; vérifié par `course:check`       |
| Taper au clavier              | lourd sur un téléphone — et en maths, s'auto-expliquer est contre-productif   |
| Police « spéciale dyslexie »  | effet contesté, non retrouvé chez les adolescents (§5)                        |
| Tableau de bord pour parents  | transforme l'app en bulletin (§7)                                             |
| Pourcentage de progression    | une note déguisée ; « il en reste 60 » est une raison de fermer (§12)         |
| Enchaîner la brique suivante  | ce qui pousse à continuer fabrique le jour où l'on n'a pas continué (§12)     |

---

## 10. Ce qui reste inconnu, et qu'on n'inventera pas

- **La substitution du classement par la conversation est une hypothèse.** Rien ne la mesure encore.
  C'est le pari central de la v2, et il peut être faux.
- **Les chiffres de motivation sont instables.** L'effet de l'autonomie (g ≈ 1,14) est trop grand
  pour être pris au pied de la lettre, et deux analyses du même champ se contredisent sur la
  motivation intrinsèque (g ≈ 0,58 contre g ≈ 0,02). On s'appuie sur le **sens**, pas sur la taille.
- **La littérature sur les troubles est faible pour notre cas.** Peu d'essais contrôlés, presque
  rien au lycée, beaucoup de sources praticiennes. Les quatre règles du §5 ont été choisies parce
  qu'elles ne coûtent rien si elles ne servent à rien.
- **Aucun chiffre pour notre cible exacte.** « Ceux que la façon classique met en échec » ne sont
  isolés dans aucune de ces méta-analyses. Le §2 est ce qui s'en approche le plus, et c'est indirect.
- **Tout ça reste mesuré ailleurs.** Essais en classe, sur quatre mois, avec un professeur. Pas sur
  une app, pas cinq minutes dans le bus, pas sur BRAISE. Le pari du transport est raisonné ; c'est un
  pari.

---

## 11. Le chapitre : quatre formes, une fiche, une fin

Un Déclic porte une idée. Un chapitre en porte plusieurs — **plus des techniques, plus des
démonstrations.** Et la méthode n'avait de forme que pour les idées.

Le compte du programme de seconde le dit sans appel. Sur environ 143 exigences : 54 sont des
contenus, **54 sont des capacités** — développer, factoriser, résoudre, calculer — et 10 sont des
démonstrations. **Presque la moitié du programme n'est pas une idée à faire naître : c'est un geste
à installer.** Ce n'est pas le même travail, et ça ne peut pas être la même forme.

### Les quatre formes

**1. Le Déclic — une idée.** Onze cartes, cinq à sept minutes, inchangé. Il s'ouvre sur une question
que l'élève peut attraper sans rien connaître du cours.

**2. L'atelier — un geste.** Trois à cinq passages, deux à trois minutes. Et il s'ouvre **à l'inverse
du Déclic : la solution est déjà là, entière.** Puis une étape disparaît. Puis deux. Puis tout.

C'est l'exemple entièrement résolu (g ≈ 0,48), le mécanisme le mieux mesuré pour une procédure, et
c'est littéralement « l'aide se retire » — appliqué à l'intérieur d'une seule brique.

> **On ne découvre pas une technique, on l'absorbe.** Un atelier qui commence par un exercice vide
> n'est pas un atelier, c'est un exercice.

L'étape manquante se **choisit** parmi des candidates, jamais ne se tape. Et les candidates ne sont
pas du remplissage : ce sont les étapes fausses que l'erreur produit vraiment, écrites avec le même
soin que les mauvaises réponses d'un Déclic. Une étape candidate qui ne tente personne ne sert à
rien.

**3. La preuve — un ordre.** Les étapes d'une démonstration, mélangées, à remettre dans l'ordre.

La raison du format tient en une phrase : en démonstration, l'erreur n'est presque jamais une
affirmation fausse, c'est **une étape qui ne suit pas.** D'où la règle d'écriture, qui fait tout le
travail de la carte : **parmi les étapes proposées, l'une est vraie et n'a pas sa place.**

**4. Le tri — une reconnaissance.** Six à dix énoncés, quatre-vingt-dix secondes, une seule
question : « c'est lequel ? ». On ne calcule pas, on nomme. Deux énoncés d'affilée ne portent jamais
la même notion — c'est la seule règle qui produit l'effet. Il n'existe qu'à l'échelle du chapitre :
un tri sur une notion unique n'est pas un tri.

### L'ordre : le geste suit son idée

Un Déclic, puis **l'atelier de sa technique**, puis l'idée suivante. Jamais toutes les idées d'abord
et tous les ateliers ensuite : une technique détachée de l'idée qui la justifie redevient une
recette à appliquer sans comprendre, c'est-à-dire exactement ce que BRAISE existe pour ne pas faire.

Le tri n'apparaît qu'à partir de la deuxième idée. La preuve, quand le chapitre en porte une.

### La fiche du chapitre

`courseSlides` sait déjà relire **un** Déclic comme un cours — explication, exemple résolu, piège,
résumé — sans qu'aucun texte soit écrit deux fois. La fiche du chapitre est la même idée au cran
au-dessus : **un écran par idée**, chacun étant le « ce qu'on garde » de son Déclic, avec l'écriture
attendue en contrôle et le piège.

Trois règles, et la troisième est la plus importante :

- Elle est **atteignable à tout moment**, y compris au milieu d'une carte. C'est la règle « rien ne
  se retient dans la tête » (§5), appliquée à l'échelle du chapitre.
- Elle **ne s'écrit jamais à la main.** Elle se dérive du contenu — sinon elle s'en écarte.
- **La consulter ne coûte rien et ne se commente pas.** Pas de « tu es sûr ? », pas de marque, pas de
  compteur. Une fiche qui fait perdre quelque chose est une fiche qu'on n'ouvre pas le jour où on en
  a besoin.

### Quand un chapitre est fini

Il faut un mot, et deux sont exclus : « validé » appartient au professeur, lui seul signe ; un
pourcentage est une note déguisée.

> **« Tu as fait le tour. »** Chaque idée rencontrée une fois, et le tri passé.

Ça ne ferme rien — et ça n'ouvre rien non plus, puisque rien n'était fermé. Les cartes reviennent
quand l'espacement les rappelle. **Faire le tour n'est pas en avoir fini**, et la formule doit le
laisser entendre.

---

## 12. Comment le cours arrive à l'élève

### Les trois portes

La méthode v0.1 en avait deux. Il en manquait une, et c'est celle de la personne qu'on cherche
précisément à récupérer : **quelqu'un qui ouvre l'app en se disant « je comprends rien » n'a nulle
part où aller dans une méthode qui commence par « agis ».**

| Porte              | Ce qu'elle fait                            | Pourquoi elle existe                                                                                                           |
| ------------------ | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| **« Montre-moi »** | la fiche, en lecture. Aucune question posée | la porte de celui qui est perdu et le sait. **Zéro engagement demandé** — et c'est la seule porte qui ne demande rien            |
| **« Teste-moi »**  | le tri, tout de suite, 90 secondes          | ce n'est pas qu'une navigation : **une question posée avant l'enseignement fait mieux recevoir l'enseignement** (g ≈ 0,34–0,54). Cette porte apprend |
| **« On y va »**    | la brique suivante                          | la porte par défaut — jamais la porte obligatoire                                                                               |

Les trois sont présentes à chaque ouverture, et **aucune n'est désignée comme la bonne.** C'est le
besoin d'autonomie (§3.2) rendu visible en un seul écran : au moins deux sorties, dont une sans
effort.

### Ce que l'écran d'un chapitre montre

Les idées du chapitre, en liste, chacune avec **un mot d'état**. Jamais un pourcentage, jamais une
barre qui se remplit, jamais un compteur. Une barre à 40 % dit surtout qu'il en reste 60 : c'est une
dette affichée, et une dette affichée est une raison de fermer.

Et rien n'est verrouillé. On peut ouvrir la quatrième idée en premier ; ce sera moins confortable, et
c'est le seul coût.

### Ce qu'est une séance

**Une brique.** Un Déclic, ou un atelier, ou une preuve, ou un tri. Pas deux.

La fin d'une brique est **la fin de la séance, par défaut.** L'app ne propose pas la suivante, ne
demande pas « encore une ? », n'affiche pas ce qui reste. Si l'élève enchaîne, c'est lui qui le
décide, et rien ne l'y a poussé.

C'est délibéré, et ça coûte de l'engagement à court terme. La raison est au §3.4 : **tout ce qui
pousse à continuer fabrique, à terme, le jour où l'on n'a pas continué.**

### Et la conversation, dans tout ça

La peau conversationnelle (§6) ne s'arrête pas au Déclic : elle donne au chapitre sa continuité.
**Le fil ne redémarre pas à chaque brique.** Ce qui a été épinglé reste épinglé — et la fiche du
chapitre n'est rien d'autre que l'ensemble de ce qui est épinglé.

C'est ce qui fait tenir le pari du §3.3. On ne revient pas pour un score. On revient parce qu'il y a
une conversation, et qu'elle a avancé.

### Ce que ça demande de construire

| À construire                                           | Ce que ça débloque                     |
| ------------------------------------------------------ | --------------------------------------- |
| **L'atelier** (exemple résolu dégressif)                | **54 capacités** — le plus gros manque  |
| **Le repère du plan**                                  | ~65 exigences, sur 4 chapitres          |
| **La preuve à remettre dans l'ordre**                   | 10 démonstrations, dans 7 chapitres     |
| **Le tri** (+ le champ `notion` sur 21 Déclics)         | le mécanisme le mieux mesuré du dossier |
| **La fiche de chapitre**                                | la règle §5, et la porte « montre-moi » |
| Diagrammes statistiques, tableau, barre de proportion   | ~30 exigences                           |

Et le contenu, qu'aucun composant ne raccourcit : **neuf chapitres sur onze sont vides**, soit de
l'ordre de soixante Déclics et autant d'ateliers. Sur les 143 exigences du programme, **121 ne sont
couvertes par rien à ce jour.** C'est là qu'est le travail.

---

## 13. Combien de temps prend un chapitre

### Le calcul, à partir des fichiers

Les Déclics portent déjà leur durée visée (`targetDurationSec`) : **240 à 420 secondes**, soit quatre
à sept minutes, et c'est la même valeur sur douze des quatorze Déclics écrits.

Le chapitre médian du programme de seconde porte 5 contenus, 6 capacités et 1 démonstration. À la
densité observée dans les deux chapitres écrits — environ deux exigences par Déclic — ça donne :

| Brique      | Nombre | Durée l'unité | Total           |
| ----------- | ------ | ------------- | --------------- |
| Déclic      | 6      | 4–7 min       | 24–42 min       |
| Atelier     | 4      | 2–3 min       | 8–12 min        |
| Preuve      | 1      | 3–4 min       | 3–4 min         |
| Tri         | 4      | 1,5–2 min     | 6–8 min         |
| **Première traversée** | **15 briques** | | **41 à 66 min** |
| Révision espacée | ~13 séances | 2,5 min | ~32 min    |
| **Total**   | **~28 séances** | | **1 h 15 à 1 h 40** |

(42 cartes de révision pour six Déclics, vues environ trois fois chacune le long de l'échelle SM-2,
dix cartes par séance.)

### Les deux réponses, et il ne faut jamais les confondre

> **Temps actif : environ 1 h 20.**
> **Temps calendaire : quatre à sept semaines.**

Le second n'est pas un défaut d'efficacité, c'est le mécanisme. L'espacement **est** l'effet : un
chapitre fait en un week-end n'est pas le même chapitre fait plus vite, c'est un autre chapitre, qui
ne tient pas.

| Rythme             | Un chapitre en |
| ------------------ | -------------- |
| tous les jours     | 4 semaines     |
| 4 fois par semaine | 7 semaines     |
| 2 fois par semaine | 14 semaines    |

### Les trois tensions que ça ouvre

**1. Le calendrier de la méthode n'est pas celui du contrôle.** Un lycéen qui a une évaluation dans
dix jours ne peut pas faire un chapitre. C'est la contradiction la plus dure du produit, et elle n'a
pas de solution élégante — seulement une position honnête :

> **BRAISE ne peut pas enseigner un chapitre en trois jours, et ne doit pas prétendre le faire.**
> Trois jours avant un contrôle, elle ne peut que faire revenir ce qui a déjà été rencontré. Il n'y
> aura donc pas de « mode révision express » qui enseigne : il y a une révision, qui révise.

La conséquence positive : quatre à sept semaines, **c'est le rythme d'un chapitre en classe.** BRAISE
est faite pour accompagner le chapitre qu'on est en train de voir, pas pour le précéder ni pour le
remplacer. C'est aussi la raison pour laquelle la carte des matières reste libre : **c'est la classe
qui donne l'ordre, pas nous.**

**2. Presque personne ne finira un chapitre.** Vingt-huit séances, contre une rétention connue
d'environ 19 % à douze semaines dans les applications d'éducation. Il faut l'écrire au lieu de
l'espérer autrement. Deux conséquences :

- **Le premier chapitre de l'app doit être le plus court du programme.** Proportions et évolutions
  (7 exigences) ou Croiser deux variables (6) — pas Arithmétique, pas Vecteurs (22). L'ordre déjà
  choisi dans la carte-programme commence par Proportions : la décision était bonne, elle a
  maintenant une raison.
- **La valeur se délivre à la brique, jamais au chapitre.** Une carte gardée à la fin de chaque
  Déclic, c'est déjà ça. Si la seule récompense arrivait au bout des vingt-huit séances, le produit
  ne récompenserait presque personne.

**3. Ce qu'on montre n'est pas ce qu'on compte.** L'élève ne doit jamais lire « chapitre : 1 h 20 »
ni « il reste 22 séances ». Les deux sont vrais et les deux sont décourageants. L'unité qu'on
présente est **la brique** — deux à sept minutes, finissable maintenant. Le chapitre est une carte,
pas un objectif affiché.

### Ce qu'on mesure plutôt que l'achèvement

« Chapitre terminé » serait un indicateur proche de zéro, et optimiser dessus conduirait à raccourcir
la méthode — donc à la casser. Les indicateurs sont donc : **une brique faite**, et **une idée qui
tient à J+3**.

### À partir de quand c'est chiant — et ce n'est pas une question de minutes

La question « combien de temps sans être chiant » a l'air d'une question de durée. Elle n'en est pas
une, et la littérature sur l'ennui le dit assez nettement pour changer une décision.

**L'ennui a deux causes opposées, et une condition.** Dans la théorie contrôle-valeur, l'ennui naît
du **sous-défi** (on maîtrise trop par rapport à ce qu'on demande) *et* du **sur-défi** (on ne
maîtrise pas assez) — mais ni l'un ni l'autre ne suffit seul : il faut en plus que **la tâche n'ait
pas de valeur**. Contrôle élevé + valeur élevée produit l'état agréable, pas l'ennui.

Et les deux causes ne pèsent pas pareil. En méta-analyse, le **sous-défi corrèle plus fort avec
l'ennui (r ≈ 0,35) que le sur-défi (r ≈ 0,23)**.

> **Conséquence directe, et inconfortable pour BRAISE : « trop facile » ennuie plus que « trop
> dur ».** Toute la méthode est construite pour rassurer — porte sans effort, pas de chrono, pas de
> rouge, première carte réussissable. C'est juste pour l'anxiété. **C'est exactement le réglage qui
> produit l'ennui si on le pousse d'un cran de trop.** Les deux besoins tirent en sens inverse, et il
> faut le tenir, pas le trancher.

Un résultat d'observation en classe précise où agir : l'ennui de sur-défi semble tenir à des
différences individuelles stables, alors que **l'ennui de sous-défi naît de la compréhension du
moment**. Autrement dit, c'est celui-là que le produit fabrique, carte après carte, et c'est celui-là
qu'on peut corriger sur un écran.

### La durée, puisqu'il en faut une

Les données disponibles pointent toutes dans la même bande, et aucune ne va dans le sens « plus
court, moins chiant » :

| Source                                     | Ce qu'elle dit                                                       |
| ------------------------------------------ | -------------------------------------------------------------------- |
| Méta-analyse microlearning (supérieur)      | optimal **5 à 10 min**, 3 à 5 fois par semaine — et **en dessous de 5 min, l'efficacité baisse** |
| Autre revue                                 | 8 à 12 min                                                            |
| Données de visionnage MOOC                  | 6 à 9 min ; **au-delà de 9 min, on commence à sauter des passages**   |
| Usage mobile observé                        | une séance dure 30 s à 5 min **avant une interruption extérieure**    |

> **La décision : 4 à 7 minutes par brique, plafond dur à 9, et surtout pas moins de 4 pour un
> Déclic.** C'est exactement ce que `targetDurationSec` porte déjà (240–420 s). Le réflexe « on
> raccourcit pour que ce soit moins chiant » est la seule chose que ces données contredisent
> franchement. L'atelier à 2–3 minutes reste l'exception justifiée : c'est de la répétition, pas une
> découverte.

### Les quatre règles anti-ennui, qui ne parlent pas de durée

1. **Aucune carte ne doit pouvoir être réussie par quelqu'un qui n'a pas lu la précédente.** C'est le
   test du sous-défi, et il est vérifiable : si on répond sans le contexte, la carte est du
   remplissage. C'est la règle la plus utile de ce document.
2. **C01 est courte à lire, pas facile à résoudre.** La règle existait déjà (§3 de `LE-DECLIC.md`) ;
   elle a maintenant sa raison — une entrée qu'on réussit sans réfléchir ennuie plus qu'elle ne
   rassure.
3. **Les variantes ne s'arrêtent pas à C09.** Au deuxième passage, une carte identique est du
   sous-défi garanti : on ne la résout pas, on s'en souvient.
4. **La valeur se montre dans la carte, pas dans un discours.** Le besoin de sens (§3.5) est la
   troisième condition de l'ennui : une carte juste, bien calibrée, dont on ne voit pas à quoi elle
   sert, ennuie quand même.

Et le sur-défi, l'autre bout, est déjà mesuré chez nous : **C01 est la carte la plus chargée dans
cinq Déclics sur sept.** C'est l'ennui dont les conséquences scolaires sont les pires. Les deux bouts
sont présents dans le contenu actuel, et ils se corrigent à l'opposé l'un de l'autre.

### L'honnêteté du chiffre

Ces durées sont des **cibles écrites dans les fichiers, jamais mesurées sur un lycéen.** Personne n'a
encore joué un Déclic en entier avec un vrai élève. L'ordre de grandeur est probablement bon — quatre
à sept minutes pour onze cartes se tient — mais la première chose que les testeurs corrigeront, c'est
ce tableau.

Même chose pour l'ennui : les travaux sur la théorie contrôle-valeur sont surtout corrélationnels et
viennent en bonne partie de la même équipe, et les chiffres de durée sortent pour l'essentiel de
sources commerciales, sauf la méta-analyse — faite sur des étudiants du supérieur, pas sur des
lycéens. **Le sens de ces résultats est utilisable, pas leur précision.**

---

## Sources ajoutées par la v2

Les sources 1 à 10 de `LA-METHODE.md` restent valables et ne sont pas répétées.

11. Wang et al. — méta-analyse des interventions fondées sur la théorie de l'autodétermination en éducation (2024), 36 études, 137 effets · <https://selfdeterminationtheory.org/wp-content/uploads/2024/06/2024_WangWangEtAl_MetaEdu.pdf>
12. Howard, Slemp & Wang — soutien et contrariété des besoins, méta-analyse (2025), 144 études, 79 000 élèves · <https://journals.sagepub.com/doi/10.1177/01461672231225364>
13. Méta-analyse des antécédents des motivations autonome et contrôlée · <https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8935530/>
14. Sammallahti, Finell, Jonsson & Korhonen — méta-analyse des interventions sur l'anxiété des maths, 50 études · <https://files.eric.ed.gov/fulltext/EJ1400784.pdf>
15. Barroso et al. — relation anxiété / performance en maths, méta-analyse · <https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6692457/>
16. Méta-analyse des interventions scolaires sur l'anxiété académique au secondaire (2025) · <https://pmc.ncbi.nlm.nih.gov/articles/PMC12163233/>
17. Yeager et al. — essai national du mindset de croissance (2019), 65 lycées · <https://www.nature.com/articles/s41586-019-1466-y>
18. von Hippel — réexamen du « deux sigma » de Bloom, _Education Next_ · <https://www.educationnext.org/two-sigma-tutoring-separating-science-fiction-from-science-fact/>
19. Facteurs cognitifs associés aux difficultés en maths, 84 élèves de 8 à 18 ans · <https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6189395/>
20. Mémoire de travail et compréhension chez l'enfant dyslexique et dyscalculique · <https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10389090/>
21. Efficacité d'une police dédiée à la dyslexie chez des adolescents (étude en russe, 4ᵉ–terminale) · <https://link.springer.com/chapter/10.1007/978-3-031-96177-9_20>

**Les quatre sources à lire en entier avant toute diffusion**, parce qu'elles portent une décision
de ce document : la méta-analyse SDT (11), la méta-analyse anxiété (14), l'essai national mindset
(17), et le réexamen de Bloom (18) — en plus des quatre déjà listées dans `LA-METHODE.md` §8.
