import type { Register } from 'claude-code'

// The scorer ships with the instagram-agent plugin. Find its newest cached copy
// and feed it the hooks on stdin, one per line, so nothing typed is ever parsed
// by the shell.
const SCRIPT = [
  'dir=$(ls -d "${CLAUDE_CONFIG_DIR:-$HOME/.claude}"/plugins/cache/*/instagram-agent/*/skills/ig-reel 2>/dev/null | tail -n 1)',
  '[ -n "$dir" ] || { echo "instagram-agent plugin not found" >&2; exit 3; }',
  'exec python3 -I "$dir/hookscore.py" -',
].join('\n')

const USAGE = [
  'Usage: /hook <hook line>',
  '       /hook <hook one> | <hook two> | <hook three>   (ranks them)',
].join('\n')

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'hook',
      description: 'Score Reel hooks (separate several with |)',
    })

    return next(e)
  })

  on('command.run', { command: 'hook' }, async ($, e) => {
    const hooks = e.args
      .split(/\s*\|\s*|\n+/)
      .map(line => line.trim().replace(/^["“](.*)["”]$/, '$1'))
      .filter(Boolean)
    if (hooks.length === 0) return { text: USAGE }

    const ran = await $.process.run(['sh', '-c', SCRIPT], {
      stdin: hooks.join('\n') + '\n',
      timeoutMs: 15000,
    })
    if (ran.exitCode === 3) {
      return {
        text: 'The instagram-agent plugin is not installed. Run /plugin install instagram-agent first.',
      }
    }
    // hookscore.py exits 0 when a hook scores 70+, 1 when none does (still a
    // ranking), and 2 on bad input.
    if (ran.exitCode !== 0 && ran.exitCode !== 1) {
      return { text: `hookscore.py failed:\n${ran.stderr || ran.stdout}`.trim() }
    }

    return { text: ran.stdout.trimEnd() }
  })
}
