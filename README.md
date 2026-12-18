# hook-score

A Claude Code mod that adds a `/hook` slash command. It scores the opening line
of an Instagram Reel (the "hook") with `hookscore.py` from the
[instagram-agent](https://github.com/Jakeschincariol/instagram-agent-skill)
plugin, and ranks several hooks against each other.

## Usage

```
/hook Proposals used to take me five hours. Twenty minutes now.
/hook first hook | second hook | third hook
```

Separate several hooks with `|`. Needs the instagram-agent plugin and `python3`.

## Install

At the prompt of a terminal session:

```
/plugin install hook-score --marketplace Ahla45pato-debug/hook-scoree
```

Answer `y` to add the marketplace, then pick a scope. From a shell:

```
claude plugin install hook-score --marketplace Ahla45pato-debug/hook-scoree
```
