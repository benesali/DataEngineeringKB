# Practice Quiz

**[Open the quiz](quiz/index.html)** - a static web page (HTML + JavaScript, no server needed).

- Live version: <https://benesali.github.io/DataEngineeringKB/fabric/dp-700/quiz/index.html>
- On github.com itself, HTML files are shown as source code, so use the live link above. Download or clone the repository and open `docs/fabric/dp-700/quiz/index.html` in a browser, or use `mkdocs serve`.

## What it does

- **Practice mode** - choose skill areas and a number of questions; instant feedback, explanation, and a Microsoft Learn search link per topic.
- **Mock exam** - 50 questions (about 45 stand-alone + one complete case study of 4-5 questions), 100-minute timer, no feedback until the end. Readiness target: 80 % (see the note on scoring below).
- **Exam-style formats** (207 questions) - single choice, **"which N actions should you perform"** multiple select (41), **drag and drop** (11: drag a choice onto each target, or click a choice and then a target), **drop-down lists** (8), ordering, yes/no statement tables, code completion and case studies with a shared scenario.
- **Hint** (practice mode) - opens the Microsoft documentation for the topic before you answer.
- **Explanations** - after you check an answer you get the reason for **every** option (why it is right or wrong) and links to the docs.
- **Review** - retry the questions you last got wrong, or the ones you flagged.
- **Progress** is stored in your browser (`localStorage`) only. Nothing is sent anywhere.
- Answer options are shuffled on every run. Some questions are "select all that apply".

## About the pass mark

The real exam is scored on a scale of 1-1000 and **700 is the passing score**. According to the
[official scoring page](https://learn.microsoft.com/en-us/credentials/certifications/exam-scoring-reports), a scaled score
"may not equal 70% of the points" and depends on the difficulty of the questions, so a fixed percentage is only a rule of thumb.
The quiz therefore shows an 80 % **readiness target** for the mock exam, not a pass/fail prediction.

Two more facts from the same page: there is **no penalty for guessing** (answer every question), and some questions are
not scored (you won't know which).

## Run it offline

The app has no dependencies and no build step. Open `docs/fabric/dp-700/quiz/index.html` directly in a browser,
or serve the knowledge base with `mkdocs serve`.

## Add or edit questions

Questions live in [`quiz/questions.js`](quiz/questions.js) (core set) and [`quiz/questions-extra.js`](quiz/questions-extra.js) (ordering, yes/no, code completion, case studies):

```js
{ d:2,                       // 1 Implement & manage, 2 Ingest & transform, 3 Monitor & optimize
  t:"Windowing",             // topic = skills-measured sub-heading
  q:"Question text ...",
  o:["Option A","Option B","Option C","Option D"],
  a:[1],                     // indexes of the correct options; more than one = multi-select
  e:"Why this is right (and why the others are not)." }
```

Other formats in `questions-extra.js`:

```js
{ d:2, t:"Incremental load", type:"order",   // o[] is written in the CORRECT order; the app shuffles it
  q:"Put the steps in order.", o:["step 1","step 2","step 3"], e:"..." }

{ d:2, t:"Shortcuts", type:"yesno",
  q:"For each statement choose Yes or No.",
  s:[{t:"A shortcut copies data.", a:false}, {t:"A shortcut can point to S3.", a:true}], e:"..." }

{ d:3, t:"Case: slow reports", c:"contoso", /* scenario text lives in window.CASES.contoso */ q:"...", o:[...], a:[0], e:"..." }
```

!!! warning "Keep it original"
    Write questions from the official outline and documentation. Do not paste questions from exam dumps -
    it breaks the Microsoft exam policy, and dump answers are unreliable.
