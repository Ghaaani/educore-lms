# EduCore LMS

[**Ouvrir la démo**](https://ghaaani.github.io/educore-lms/) · [English](README.md) · [Code](docs/app.js) · [Test](tests/smoke.py)

Un cours de design visuel à explorer sous deux angles. Les apprenants parcourent des leçons illustrées et répondent à un quiz. Le formateur suit leur progression et ajoute des lectures au module publié.

![EduCore LMS — aperçu sur ordinateur](docs/preview.webp)

## Réalisé avec

- **Langages :** HTML, CSS et JavaScript pour l’application, Python pour le test navigateur
- **Dans le navigateur :** modules ES, SVG, Canvas pour l’export d’image, Web Audio, `localStorage` et export JSON
- **Tests et hébergement :** Playwright et GitHub Pages
- **Compétences :** illustration interactive, animation, modélisation d’un cours et de la progression, mise en page adaptative

Sans framework ni compilation.

## Prise en main rapide

1. Avec **Learner A**, déplacez le curseur et touchez les points pour changer le point focal, puis sélectionnez **Mark complete**. La progression passe de 20 % à 40 %. Les mêmes points voyagent d’une leçon à l’autre. **Hear the rhythm** fait entendre la leçon sur le rythme et **Save as a picture** enregistre l’illustration en PNG.
2. Ouvrez **Knowledge check**. Une mauvaise réponse déclenche un indice. Répondez correctement aux deux questions pour valider le quiz.
3. Dans l’onglet **Instructor**, saisissez le titre et le texte d’une nouvelle lecture. Choisissez **Publish in this demo** puis observez le changement de pourcentage dans le tableau de la classe.
4. Choisissez **Learner B** pour vérifier que le suivi est indépendant. **Download progress report** exporte les deux affectations en JSON.

## Fonctionnement

### Modèle pédagogique

Un module regroupe des chapitres ordonnés. Chaque ressource est directement rattachée à un chapitre. L’affectation conserve, pour chaque apprenant, la ressource courante, les indices des éléments terminés, les réponses justes et le nombre de tentatives. Le sommaire regroupe les contenus sans modifier l’ordre du tableau enregistré.

L’ajout se fait en fin de liste. La nouvelle lecture apparaît immédiatement pour les deux apprenants. La progression correspond au pourcentage arrondi des ressources terminées. Ajouter une sixième ressource fait passer le résultat de 3/5 à 3/6 sans perdre les acquis. Il faut deux réponses correctes pour valider le quiz. Les tentatives restent comptabilisées.

### Stockage et restauration

La clé `educore.course.1` du stockage local contient l’état du cours. **Reset demo** restaure les leçons et les affectations initiales. Le rapport JSON indique le titre et le statut de chaque ressource.

## Exécution locale

Clonez le dépôt et servez les fichiers statiques avec Python 3. L’application web ne nécessite ni compilation ni clé API.

```sh
git clone https://github.com/Ghaaani/educore-lms.git
cd educore-lms
python -m http.server 8080 --bind 127.0.0.1 --directory docs
```

Ouvrez [localhost:8080](http://127.0.0.1:8080/). GitHub Pages utilise `main` → `/docs`.

## Vérification

Le test vérifie les tentatives et les validations, ajoute une lecture, contrôle le nouveau pourcentage, change d’apprenant, recharge la page puis exporte le rapport.

Depuis la racine du dépôt, lancez le test dans un second terminal en laissant le serveur actif.

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/smoke.py
```

## Périmètre et limites

Cette démo autonome reprend la structure pédagogique sans données scolaires, identifiants ni dossiers réels. Les vues simulent les rôles. Cette édition ne gère ni authentification, ni examen sécurisé, ni envoi de fichiers, ni synchronisation. Utilisez uniquement des exemples fictifs. Effacer le stockage du site supprime les modifications.

## Référence de conception

[Moodle · Activity completion](https://docs.moodle.org/503/en/Using_Activity_completion) — une référence pour afficher la progression par activité. EduCore distingue la lecture déclarée du quiz évalué.
