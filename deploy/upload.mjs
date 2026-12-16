import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, readdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createHash } from 'node:crypto'

const ip = '178.104.169.169'
const ssh = ['-o', 'StrictHostKeyChecking=yes', '-o', 'ConnectTimeout=12', 'root@' + ip]
const script = readFileSync(new URL('./install.sh', import.meta.url), 'utf8').replaceAll('\r\n', '\n')
const files = readdirSync('dist', { recursive: true, withFileTypes: true })
if (files.some(file => file.isSymbolicLink() || file.name.startsWith('.'))) {
  throw new Error('Unexpected hidden file or symlink in dist')
}
function run(command, args, input) {
  const result = spawnSync(command, args, { input, stdio: [input ? 'pipe' : 'inherit', 'inherit', 'inherit'] })
  if (result.error) throw result.error
  if (result.status !== 0) throw new Error(command + ' failed')
}

const dir = mkdtempSync(join(tmpdir(), 'esnobart-'))
try {
  const archive = join(dir, 'site.tar.gz')
  run('tar', ['-czf', archive, '-C', 'dist', '.'])
  run('tar', ['-tzf', archive, './index.html'])
  const payload = readFileSync(archive)
  const hash = createHash('sha256').update(payload).digest('hex')
  console.log('Portfolio archive verified locally:', payload.length, 'bytes')
  if (!process.argv.includes('--check')) {
    const remote = '/opt/esnobart/' + hash + '.tar.gz'
    run('ssh', [...ssh, 'bash -s -- check'], script)
    run('ssh', [...ssh, 'umask 077 && cat > ' + remote], payload)
    run('ssh', [...ssh, 'bash -s -- ' + hash], script)
  }
} catch (error) {
  console.error('Deployment stopped:', error.message)
  process.exitCode = 1
} finally {
  rmSync(dir, { recursive: true, force: true })
}
