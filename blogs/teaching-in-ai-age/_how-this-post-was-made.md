I wrote this post the same way I built the course: in conversation with Claude Code, with rules I set at the start and corrections along the way. Here are the prompts and the rules.

### The first prompt

::: {.prompt data-tool="Claude Code"}
Now I want to write a blog to share how I use AI in teaching. For contents, check \@QuartoSlides-Claude for the details about how I used AI to generate course syllabus, lecture slides, in-class activities, quizzes, labs, exam questions and review tools, final report for each student etc. The contents could be organized as:

- Background: the course (PSY 221 cognitive psychology) description, tools used, outcome/expectation
- Syllabus and textbook selection
- Lecture preparation:
  - Outline and time management for each lecture
  - Lecture slides with quarto + revealjs, link to my course page
  - in-class activities: motivation, benefits compared to classic methods and even Poll Everywhere; show examples (defuse the bomb, rock-scissor-paper game …)
  - quizzes
- labs: check \@PsychopyLabs for contents and examples
- exam questions and review tools […]
- final report […]

For blog format, check \@[Homepage blog section redesign]

Before write files, propose everything first and ask for my approval
:::

Claude read the course projects and my earlier sessions, then proposed an outline, the embeds, the images and a list of open questions. Nothing was written until I approved it.

### What I changed in the proposal

::: {.prompt data-tool="Claude Code"}
- For tags, add something related to vibe coding
- For tools, include gemini and notebookLLM
- For lecture outline, I also asked gemini to read the book chapter and generate an outline […]
- For in-class activities, I plan to put my students feedback (very positive) as quote here. leave some placeholder for them.
- For labs: include how I used AI to analyze their data and generate plots.
- Assure that, for most of the sections, include the key prompt text I used in real projects

[…]

- Embeds: embed the live demos, add caption/description below it with a link to click and open a new page. Same for study maps.
- Exam content: no real question, just show the prompts and rules I used to generate the questions.
- Mock report: yes, a fake one, with a fake student name (easy to be distinguished as a fake name, for example Claude AI)

Add a reading navigation bar (section heads) on the right side for convenience
:::

### Rules for the writing

- **My voice.** First person. The plan was about 2,500 to 3,500 words; the post ended up near 4,300 words of text, plus the prompts, the tables and this appendix. Where only I could say it, Claude left a marked placeholder instead of inventing it.
- **Real prompts.** Prompts are copied from my project history, trimmed only where marked with […].
- **Rephrase and simplify.** I wrote several sections in my own words first, then asked Claude to rephrase and simplify them without changing what I meant.
- **Bold for heads, underline for key words.** Bold is kept for headings and the lead-in of a bullet or paragraph. Key words inside sentences are underlined.
- **No instructions to the reader.** Captions describe; they don't say "hover" or "click".
- **Every embed has a caption** and a link that opens it in a new page.

### Rules for privacy and accuracy

- **No real exam questions.** Only the prompts and the rules used to write them.
- **No hints at exam content.** A bonus-question topic that appeared in a report and a prompt was removed.
- **A fake student.** The sample report belongs to "Claude AI". Its class statistics come from the real class with every name and ID removed, so they look like the real ones.
- **No student names, IDs or scores** anywhere in the post.
- **Checked against the source.** Facts come from the course files, not from memory. For example, the Lecture 21 timing table was first taken from an early outline; I pointed out it wasn't the final lecture, and it was rebuilt from the slides as taught.

### Rules for the page

- **A Quarto post** in its own folder, rendered with my site's template, and kept as a draft until it's ready.
- **A contents rail** on the right on wide screens.
- **Prompt and reply boxes** for prompts and AI answers, labeled with the tool.
- **Side-by-side columns** for a picture next to its text.
- **A comparison table** instead of a paragraph of pros and cons.

### Follow-up prompts

Most of the work after the first draft was short requests like these:

::: {.prompt data-tool="Claude Code"}
- for the student report and final exam first page, the row "bayesian inference" leaks the question content, hide it for me in this blog
- for the example of student report, for the class final exam grades distribution, mean, median, each parts, just use those similar to the real one.
- some contents "What I expected, and what I got" and "Textbook and syllabus" were updated. Help me rephrase and simplify them
- add underlines to some keywords/contents, such as mosaic style, concept map. replace the bold key words with underlines because the section heads or bulletin heads are bold
- the example of timing table of Lecture 21 is not good because in the real lecture, that's not the final outlines.
- for why using quarto + reveal.js instead of PowerPoint or latex/overleaf, show the pros and cons in comparison in a table
- shorter the Gemini row, and add a subsection in lecture preparation to talk about how I use Gemini to improve pedagogy methods and brainstorm ideas
- summarize the rules and prompts used to generate this blog file. Format it as `.md` and append it to end of this blog. Default hide, Click to show it.
:::
