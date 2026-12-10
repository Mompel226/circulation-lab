<div align="center">

<h1>🫀 &nbsp;Circulation Lab</h1>

**Cambridge IGCSE Biology 0610 · Topic 9, Transport in animals**

[![Open the lab](https://img.shields.io/badge/▶_Open_the_lab-0969DA?style=for-the-badge&logoColor=white)](https://nlcsbiology.com/circulation-lab/)

![12 stations](https://img.shields.io/badge/12-stations-A3213A)
![122 questions](https://img.shields.io/badge/122-questions-8A5A0E)
![Marks itself](https://img.shields.io/badge/questions-mark_themselves-0B6A8C)
![No sign-up](https://img.shields.io/badge/students-no_sign--up_needed-6FA287)

by **Dr Daniel Mompel Riera**

</div>

![The Circulation Lab: the body on the left with its circulation, a station open on the right](docs/img/screen.jpg)

---

## What a student does

Click a part of the body and work through what it does: the theory in the wording the exam wants,
the pictures from the lessons, animations that stop at every step until the reader is ready, and
questions that say right or wrong — never the answer.

|  |  |
|---|---|
| 🫀 **12 stations** | the circulatory system · single and double circulation · the heart · one heartbeat · monitoring the heart · exercise and heart rate · your gym investigation · coronary heart disease · arteries, veins and capillaries · the main blood vessels · what blood is made of · clotting |
| ✍️ **122 questions** | fill the gaps · multiple choice · put in order · match up · sort into groups · **tick a grid** · **click the heart** |
| 🩸 **The body is the map** | a real anatomical drawing of the whole circulation (public domain, from Gray's Anatomy and Sobotta): blood flows along every vessel, away from the heart in the arteries and back in the veins, surging with each beat; each station lights and flies to the part it teaches, the heart stations open a magnified heart that beats, and you can zoom, drag and pull back to the whole body |
| ▶️ **Animations that wait** | one heartbeat, valve by valve, with the two heart sounds; a journey from artery to vein; a real heart in 3D; blood after a meal, from the gut through the liver; why the heart rate rises in exercise; a blocked coronary artery; a phagocyte at work; a cut clotting — every step holds until **Next step** |
| 🧭 **Trace the route** | the same body again: click the vessels, chambers and organs in the order the blood passes through them, from a kidney to the lungs or from the small intestine to the heart |
| 📝 **The gym investigation, not done for them** | the station says what the task is (the four steps, the A4 notes page written in the gym, the 60-minute write-up from memory), the six parts of the report in order, and how each is marked: press a part to see its criterion, what the mark scheme asks of it and where to learn it. It gives the rules for a perfect results table (and, as practice, a graph), links every part to the Write-Up Lab, and its questions ask where to find each thing — but it writes no research question, method, table or graph for them, because those are the assessment |
| 📖 **A shared glossary** | one wording per term, the same in every lab; press 한국어, 中文 or 日本語 to see each word's name in Korean, Chinese or Japanese (the definitions stay in English) |
| 🗣 **Command phrases** | a button beside the glossary: what the words after the command word ask for (*State why* wants a reason, *Describe the results* none), one line a phrase, each with a real exam question |
| 🎓 **IB and beyond, your choice** | a switch at the top of every station's Learn tab, *Show IB and beyond the syllabus*: on the first time a pupil opens the lab; turned off, it hides the IB lines and the ideas beyond the IGCSE syllabus, and the lab remembers the choice |
| ✏️ **Typed answers** | hyphens and spaces do not count (*semi-permeable* = *semipermeable*); the right word with another ending or a small spelling slip counts as right, shown in amber with a short note so the pupil puts it right; a word that could be another term is never accepted by its sound |

> [!NOTE]
> **The right answers are stored only as scrambled fingerprints.** The lab can tell a student they
> are wrong, but its questions cannot show what *right* is. The explanations of the multiple-choice
> options are published with the lab, scrambled, for the pupils whose teacher gives them the Accommodation:
> each sees an explanation after a second wrong try. Someone who unscrambles them could learn an
> answer. How that works is explained below.

## Where it sits

Behind the [Human Body Hub](https://nlcsbiology.com/human-body-hub/), one shelf of the
[Biology Hub](https://nlcsbiology.com/biology-hub/) — the front door to every Biology app here.
The **← The body** button goes back up.

<details>
<summary><b>Behind the scenes</b> — how this lab works, in plain English</summary>

<br>

**The body is a real anatomical drawing.** Mariana Ruiz Villarreal's *Circulatory System*
(LadyofHats, public domain), drawn from Gray's Anatomy and the Sobotta atlas — the same artist as
the Digestion Lab's body. Nothing on it is placed by hand: the blood flows along the centre line of
every vessel she drew, traced from the drawing itself, and the vessels are named from the arrow tips
of her own labelled version. Red is oxygenated blood and blue is deoxygenated blood, as on every
diagram, and the lab says that real blood is never blue.

**Why the right answers are not in the page.** Each question carries a *scrambled fingerprint* of
its answer. When a student answers, the page scrambles what they did in the same way and compares
the two. Scrambling only works one way, so no fingerprint can say what the right answer is — only
*not that one*. The real answers live in one file that is never published.

**The one exception: the explanations (since 8 October 2026).** For a pupil whose teacher has
switched on the Accommodation, the page fetches `js/data/whys.js` and, after a second, different
wrong try at a multiple-choice question, shows the explanation of each option they chose. That file
is public like every file here and scrambled with a key the page itself carries, so it is not a
secret: no other pupil's page fetches it, but someone who unscrambles it by hand could learn which
options are right.

**The answers for teachers (since 18 November 2026).** `js/data/answers.lock.json` holds this lab's answers and
explanations, **locked** (AES-256 encryption). The lab's pages never load it. Only the Biology Hub's teacher page opens it,
when a teacher presses **Show the answers** on Homework analysis, with a key kept in the labs script's settings and on the
author's computer, never in this repository. Without that key the file cannot be read. How it works, and what it means for a
school running its own copy: the Biology Hub's README, *Teacher mode, and the teacher page*.

**What is shared with the other labs.** The question engine, the marking, the saving, the sign-in,
the widgets and the glossary are kept in one place and copied in whenever a lab is rebuilt, so a fix
reaches every lab at once. What belongs to this lab alone is its content and its drawings.

**Rebuilding it** (only needed if you change the content). One command reads the master file with
the answers in it and writes out the published version with only the fingerprints. It refuses to
finish unless every answer still marks correctly.

The `tools/` named here stay on Daniel's computer: they are not in this repository (since 18 Oct 2026).

```
node tools/build.mjs
```

Picture, video and sound credits: [`assets/photos/CREDITS.md`](assets/photos/CREDITS.md).

Pronunciation: the 🔊 UK and 🔊 US buttons beside the hard words play the Cambridge Dictionary's own recordings from its website (© Cambridge University Press & Assessment; nothing of theirs is stored here), with Wikimedia Commons recordings as the backup: [`assets/say/CREDITS.md`](assets/say/CREDITS.md).

</details>

Made by **Dr Daniel Mompel Riera** ·
[dmompelriera@nlcsjeju.kr](mailto:dmompelriera@nlcsjeju.kr)

## Licence

| What | Licence |
|---|---|
| **The software** — everything that runs: JavaScript, HTML structure, CSS, build tools | [AGPL-3.0](LICENSE) |
| **The teaching material** — question text, explanations, diagrams and images I made, wherever they are stored | [CC BY-NC-SA 4.0](LICENSE-CONTENT) |

**In plain English.** Use it, change it, run it for your students — free, and you never need to ask.
If you change the software and let anyone else use it, *including over a network*, you have to publish
your source under the same licence. You may not sell the teaching material or use it commercially, and
the credit has to stay.

**Not covered:** third-party images and media keep their own licences — see the picture credits.

© 2026 Dr Daniel Mompel Riera. I hold the copyright, so I can grant other terms: if you want to use any of
this commercially, ask me at <dmompelriera@nlcsjeju.kr>.
