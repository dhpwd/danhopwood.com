---
title: "The second-opinion skill"
description: "Claude and Codex each form their own view, argue it out, and then Codex checks the write-up against what they agreed. The skill that runs it, free to copy."
pubDatetime: 2026-12-12T15:13:53Z
draft: false
tags: ["claude-code", "agentic-coding", "ai"]
---

`/second-opinion` is a Claude Code skill that has Claude work a task through with Codex (OpenAI's coding agent, which runs in the terminal the same way) before the result reaches me. Each forms its own view, they argue it out, and then Codex checks Claude's write-up against what they agreed.

For a while I did this by hand on important decisions, pasting each model's answer into the other's window. They usually converged quickly, so the pasting became the slowest part. On 23rd November I didn't want to leave the redesign of Fidero's SDK and API to one model so that evening I had Claude turn the routine into a skill. The files are at the end.

## How it works

You call it with a model, an effort level and the task:

```
/second-opinion astra high review the migration plan in docs/plan.md
```

`astra` is the Codex model and `high` the effort. With no arguments it uses whatever Codex is configured with, so the default lives in one place. Before the first turn, Claude states in one line what the task is, what each side will work out on its own and which output the review will check.

Then it runs in two phases, both in one continuing Codex session:

1. **Discussion.** Claude and Codex work the task through turn by turn, until they agree on an approach or state exactly where they disagree
2. **Review.** Claude writes whatever the task calls for (an answer, a spec, a ticket, a findings report) and Codex reviews it. The main check is that the write-up says what they agreed, with nothing softened, dropped or written up as settled when it wasn't. Codex also flags plain errors

The review runs even when the output is only a reply in chat, and the task doesn't have to be code.

## Why the review stays in the same session

The obvious way to get a review is to start a fresh Codex and hand it the draft. But a fresh session doesn't know what was agreed or why. It can't tell whether the draft matches the discussion, and it reopens points that were already settled. The session that did the arguing can check the write-up against the agreement directly.

Between review turns, Claude saves each version of the output as a numbered folder and Codex runs `diff` between the last two. So Codex reviews what changed rather than rereading everything.

## The rules both phases follow

Left alone, two models talking tend to agree quickly, and quick agreement isn't always agreement on the merits. Most of the skill is there to stop that:

- **Blind first.** Each side forms its own view before it sees the other's, because a reviewer who reads the draft first tends to accept its framing. For a spec or another document, Codex outlines its own answers to the main decisions from the same brief instead of reading Claude's draft. That keeps it independent without Codex writing a second full draft
- **Every turn names what moved its position**, so a real change of mind looks different from a polite one
- **Agreement is the aim, not a requirement.** Neither side concedes just to close a point. A disagreement is fine. It just comes to me
- **Two turns without movement means it's unsettled.** If a point hasn't changed across two Codex turns and no one has brought anything new, they stop arguing it. There's also a cap of six Codex turns per phase
- **Concessions without new evidence get logged.** The result lists every one and names the side that gave way, so I can tell which kind of agreement I'm looking at
- **An unsettled point reaches me as one item:** both cases and a recommendation

Claude runs every turn itself, which means an agent can call it as well as a human. My [PM agents](/posts/what-my-ai-agents-decide-without-me) use it, and they run the whole exchange themselves rather than passing turns up to me.

## When to use it

It's slow. One run on a ticket's build plan took nine Codex turns across the two phases and 38 minutes at extra high effort. So I save it for decisions that matter, like a design that's hard to change later, a plan a customer will rely on or a reply with a price in it. Not every ticket.

It also doesn't replace a fresh pair of eyes. Straight after that 38-minute run, a separate Claude agent that saw only the finished ticket found two gaps neither model had raised. The review phase only checks that the write-up matches what Claude and Codex agreed, so it doesn't catch something they both missed. Therefore anything important still gets read afterwards by an agent that never saw the discussion.

## If you build your own

Four things about Codex's command-line tool that I only found by testing:

- **A resumed session forgets its model.** Every turn after the first is a `codex exec resume`, and it runs on your configured default unless you pass the model again. Codex does at least warn you
- **It forgets its sandbox too.** In a repo your config trusts, a resumed turn gets write access, so the 'reviewer' could edit the code it's reviewing. `resume` has no `--sandbox` flag, so the skill passes `-c 'sandbox_mode="read-only"'` on every turn
- **`--last` resumes the newest session, which may not be yours.** If another run starts in the same folder, your next turn resumes that run's session instead of yours. Resume by the session id from the first turn
- **Don't use `codex exec review` for this.** Its resumable session holds only the final review, not what the reviewer read, so a later turn can't build on it

The read-only sandbox also has no network. So Claude writes anything that lives only online (like a ticket in Linear) into a file for Codex to read.

## Take it

The skill is two files: `SKILL.md` holds the protocol and `codex.md` the Codex commands. <a href="https://gist.github.com/dhpwd/f548585f549f27442b59fb02aeeaea80" target="_blank" rel="noopener noreferrer">The gist</a> has both. Click "Download ZIP", unzip it and move them into `~/.claude/skills/second-opinion/`. You'll need Codex CLI installed and signed in, plus `jq` and Python 3. It was written against Codex CLI 0.166.0, and `codex.md` says how to correct a command if a later version changes it.

Both models run on [the same always-on Linux box](/posts/running-ai-agents-on-a-30-euro-linux-box) for me, but nothing in the files depends on that. The skill picks the provider from the model name, using a table in `SKILL.md` that has one row for now. Adding another provider would mean a second row and its own commands file like `codex.md`.
