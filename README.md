# EduCore LMS

[**Open live demo**](https://ghaaani.github.io/educore-lms/) · [Français](README.fr.md) · [Code](docs/app.js) · [Test](tests/smoke.py)

A short visual design course with two perspectives. Learners read illustrated lessons and answer questions. Instructors see progress and can add readings to a published module.

![EduCore LMS — desktop preview](docs/preview.webp)

## Built with

- **Languages:** HTML, CSS and JavaScript for the app, Python for the browser test
- **In the browser:** ES modules, SVG, Canvas for the picture export, Web Audio, `localStorage` and JSON export
- **Testing and hosting:** Playwright and GitHub Pages
- **Skills shown:** interactive illustration, motion design, course and progress modelling, responsive layout

No framework and no build step.

## Try it in a minute

1. As **Learner A**, move the slider and press the dots to see the focal point change, then select **Mark complete**. Completion rises from 20% to 40%. The same dots travel from lesson to lesson. **Hear the rhythm** plays the pattern lesson, and **Save as a picture** keeps any illustration as a PNG.
2. Open **Knowledge check** and try a wrong answer to see a hint. Answer both questions correctly to receive credit.
3. In the **Instructor** tab, give a practice reading a title and body, then choose **Publish in this demo**. Check the new denominator in the class table.
4. Switch to **Learner B** to see independent progress. **Download progress report** saves a JSON snapshot of both assignments.

## How it works

### Course model

A module contains ordered chapters. Each resource points directly to its chapter. An assignment keeps the current resource, completed indices, correct answers and total attempts for one learner. The outline groups the resources without reordering the stored array.

The course is append-only. Each added resource is immediately available to both learners. Completion is the rounded percentage of current resources completed. Adding a sixth item changes 3/5 to 3/6 without losing earned credit. Both questions must be answered correctly for the assessment to count. Retries affect the attempt count.

### Storage and recovery

State is stored under `educore.course.1` in localStorage. **Reset demo** restores the illustrated lesson set and both example assignments. The JSON report contains completion status and titles for each resource.

## Run locally

Clone the repository and serve the static files with Python 3. No build step or API key is required for the web app.

```sh
git clone https://github.com/Ghaaani/educore-lms.git
cd educore-lms
python -m http.server 8080 --bind 127.0.0.1 --directory docs
```

Open [localhost:8080](http://127.0.0.1:8080/). GitHub Pages serves `main` → `/docs`.

## Verification

The test checks completion and retries, appends a reading, checks the revised percentage, changes learner and reloads before exporting.

In a second terminal at the repository root, run the browser test against the local site.

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/smoke.py
```

## Scope and limitations

This standalone teaching demo recreates the course structure without school databases, credentials or student records. Views are simulations. This edition has no authentication, protected exams, file uploads or multi-user synchronization. Only enter fictional content. Clearing site storage removes edits.

## Design reference

[Moodle · Activity completion](https://docs.moodle.org/503/en/Using_Activity_completion) — a reference for visible per-activity completion. EduCore separates self-marked readings from scored questions.
