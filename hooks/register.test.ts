import { expect, test } from 'claude-code/testing'

// What the person typing /hook in the composer sends.
const typed = (args: string) => ({
  command: 'hook',
  args,
  origin: { kind: 'composer' } as const,
  presentation: { isFullscreen: false, columns: 100 },
})

const OUT = 'HOOK RANKING\n  54.8 OK  one\n  36.6 WEAK  two\n'

test('several hooks go to the scorer one per line, and its ranking is shown', async ($, on) => {
  const seen: { argv: readonly string[]; stdin?: string }[] = []
  on('process.run', (_, e) => {
    seen.push({ argv: e.argv, stdin: e.init?.stdin })

    return { value: { exitCode: 0, stdout: OUT, stderr: '', isStdoutTruncated: false, isStderrTruncated: false } }
  })

  const ran = await $.command.run(typed('"one" | two'))

  expect(seen.length).toBe(1)
  expect(seen[0]?.argv[0]).toBe('sh')
  expect(seen[0]?.stdin).toBe('one\ntwo\n')
  expect(ran.text).toBe(OUT.trimEnd())
})

test('no hook given prints the usage and runs nothing', async ($, on) => {
  let runs = 0
  on('process.run', () => {
    runs += 1

    return { value: { exitCode: 0, stdout: '', stderr: '', isStdoutTruncated: false, isStderrTruncated: false } }
  })

  const ran = await $.command.run(typed('   '))

  expect(runs).toBe(0)
  expect(ran.text).toContain('Usage: /hook')
})

test('a missing instagram-agent plugin is named', async ($, on) => {
  on('process.run', () => ({
    value: { exitCode: 3, stdout: '', stderr: 'not found', isStdoutTruncated: false, isStderrTruncated: false },
  }))

  const ran = await $.command.run(typed('anything'))

  expect(ran.text).toContain('/plugin install instagram-agent')
})

test('a ranking with no hook at 70 or more is still shown, not called a failure', async ($, on) => {
  on('process.run', () => ({
    value: { exitCode: 1, stdout: OUT, stderr: '', isStdoutTruncated: false, isStderrTruncated: false },
  }))

  const ran = await $.command.run(typed('one'))

  expect(ran.text).toBe(OUT.trimEnd())
})
