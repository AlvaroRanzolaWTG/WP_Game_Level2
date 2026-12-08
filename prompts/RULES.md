# Rules for every step of Don Kids Gone

Every prompt file for this work starts by naming this file. Follow these rules in every step, except where a step's prompt names a rule and says otherwise. No prompt can lift "Do not commit and do not stage anything".

## Scope

- Change only the files the prompt names. If you believe another file must change, do not change it: say so in the report.
- Write nothing outside `C:\Users\alvaro.ranzola\source\repos\WP_Game_Level2`, except your report and its reports folder.
- If the contract or the prompt is ambiguous or seems wrong, do not guess: write the question in the report and pick nothing.
- Do not commit and do not stage anything.

## Writing files

- After writing each file, read the whole file back from disk and check every line, including the lines you did not change. If the read-back shows no change, wait a few seconds and read it again before deciding the write failed.
- If a write fails, write the file with `[IO.File]::WriteAllText` from the terminal, with the file closed in the editor, and say so in the report.
- Copy a code block or a grid from a spec with a PowerShell script and check the copy with `Compare-Object`, rather than retyping it.
- Delete every temporary file you create, and check by its full path that it is gone, since `git status` does not show ignored files.

## Running code

You can run the test suite on this machine. From `C:\Users\alvaro.ranzola\source\repos\WP_Game_Level2`, run exactly:

```text
cscript //Nologo tests\run-tests.js
```

Run it exactly as written, and paste its full output in the report. There is no Node, no Python, no npm and no test framework on this machine, and nothing may be installed, so do not reach for any other runner.

You cannot judge anything visual. Do not open a browser, do not claim the page renders, and do not claim any result you did not get from the command above.

## The report

Create the reports folder if it does not exist, then write the report to `C:\Users\alvaro.ranzola\source\repos\WP_Game_Level2\reports\<step>.md` with `[IO.File]::WriteAllText` and read it back. Run each command exactly as named, and never substitute another; if one cannot run, say so under What I ran. Use exactly the headings below, in this order. Every heading gets content: write "None" where there is nothing. Under What I ran and Git status, paste every output, however short, in a code block exactly as printed; a summary or a sentence about an output does not count. The one exception is a secret: replace any password, token, key or connection-string credential in an output with `[REDACTED]`, and say under What I ran that you did.

```markdown
# Report for step <step>

## Files changed
Each file, with what changed in it.

## Changes the prompt did not name
Each change, however small, with its reason.

## What I ran
Each command, with its output exactly as printed.

## What I reasoned
What you predicted or worked out without running it.

## Step items
Each item the prompt's "Also include in the report", or a block in these rules, asks for, under its own label.

## Questions
Every question about the contract or the prompt.

## Git status
The output of git status and git diff --stat, exactly as printed, then an account of every file they list. List `.vs/` without explaining it; it is Visual Studio's own folder.

END OF REPORT
```

## In chat

Reply with a plain-text summary of at most 5 lines, with no Markdown: whether the step is done, the report's full path and its number of lines, how many changes the prompt did not name, and whether you have questions.
