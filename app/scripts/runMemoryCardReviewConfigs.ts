import { execFileSync } from 'node:child_process'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  defaultMemoryCardReviewConfigDir,
  discoverActiveMemoryCardReviewConfigs,
  discoverMemoryCardReviewConfigs,
} from './memoryCardReviewConfigDiscovery'

type Mode = 'check' | 'report'

interface Args {
  configDir: string
  mode: Mode
}

const scriptDir = dirname(fileURLToPath(import.meta.url))
const appRoot = resolve(scriptDir, '..')
const npmCommand = process.platform === 'win32' ? 'cmd.exe' : 'npm'

function usage(): string {
  return `Usage:
  npm run quality:memory-card-review:check:all
  npm run quality:memory-card-review:report:all

Options:
  --mode=check|report      Run check mode or regenerate reports. Default: check.
  --config-dir=<path>      Directory containing *.config.json files.
`
}

function parseArgs(argv: string[]): Args {
  const args: Args = {
    configDir: defaultMemoryCardReviewConfigDir,
    mode: 'check',
  }

  argv.forEach((arg) => {
    if (arg === '--help' || arg === '-h') {
      console.log(usage())
      process.exit(0)
    }
    if (arg === '--mode=check') {
      args.mode = 'check'
      return
    }
    if (arg === '--mode=report') {
      args.mode = 'report'
      return
    }
    if (arg.startsWith('--config-dir=')) {
      args.configDir = arg.slice('--config-dir='.length)
      return
    }
    throw new Error(`Unknown argument: ${arg}`)
  })

  return args
}

function runReview(configPath: string, { mode, configDir }: Args): void {
  const script = mode === 'report'
    ? 'quality:memory-card-review:report'
    : 'quality:memory-card-review:check'
  const args = ['run', script, '--', `--config=${configPath}`]
  // Active reports can live outside docs/qa-ci/status. Compare before the status build rewrites them.
  if (mode === 'check' && configDir === defaultMemoryCardReviewConfigDir) args.push('--check-report')
  execFileSync(npmCommand, process.platform === 'win32' ? ['/d', '/s', '/c', 'npm', ...args] : args, {
    cwd: appRoot,
    stdio: 'inherit',
  })
}

function main(): void {
  const args = parseArgs(process.argv.slice(2))
  const configs = args.configDir === defaultMemoryCardReviewConfigDir
    ? discoverActiveMemoryCardReviewConfigs(args.configDir)
    : discoverMemoryCardReviewConfigs(args.configDir)
  console.log(`Memory-card review configs: ${configs.length}`)
  configs.forEach(({ configPath }) => runReview(configPath, args))
}

main()
