# Practice Quiz

[Open the quiz in a full window](quiz/index.html){ .md-button .md-button--primary target="_blank" }

<iframe src="../quiz/index.html" title="DP-700 practice quiz" style="width:100%;height:80vh;border:1px solid var(--md-default-fg-color--lightest);border-radius:8px"></iframe>

## What it does

- **Practice mode** - choose skill areas and a number of questions; instant feedback, explanation, and a Microsoft Learn search link per topic.
- **Mock exam** - 50 random questions, 100-minute timer, no feedback until the end, 70 % pass mark.
- **Review** - retry the questions you last got wrong, or the ones you flagged.
- **Progress** is stored in your browser (`localStorage`) only. Nothing is sent anywhere.
- Answer options are shuffled on every run. Some questions are "select all that apply".

## Run it offline

The app has no dependencies and no build step. Open `docs/fabric/dp-700/quiz/index.html` directly in a browser,
or serve the knowledge base with `mkdocs serve`.

## Add or edit questions

All questions live in [`quiz/questions.js`](quiz/questions.js):

```js
{ d:2,                       // 1 Implement & manage, 2 Ingest & transform, 3 Monitor & optimize
  t:"Windowing",             // topic = skills-measured sub-heading
  q:"Question text ...",
  o:["Option A","Option B","Option C","Option D"],
  a:[1],                     // indexes of the correct options; more than one = multi-select
  e:"Why this is right (and why the others are not)." }
```

!!! warning "Keep it original"
    Write questions from the official outline and documentation. Do not paste questions from exam dumps -
    it breaks the Microsoft exam policy, and dump answers are unreliable.
