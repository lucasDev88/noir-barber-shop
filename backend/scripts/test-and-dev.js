#!/usr/bin/env node

/**
 * test-and-dev.js
 *
 * Runs tests first, then starts the development server only if all tests pass.
 * Usage: npm run dev
 *
 * Options:
 *   npm run dev                    # Run unit tests only, then start server
 *   npm run dev -- --all-tests     # Run all tests (unit + integration), then start server
 *   npm run dev:skip-tests         # Skip tests, start server directly
 *   SKIP_TESTS=true npm run dev    # Skip tests via env var
 *   RUN_ALL_TESTS=true npm run dev # Run all tests via env var
 */

const { spawn } = require('child_process');
const { exit } = require('process');

const COLORS = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[36m',
  bold: '\x1b[1m',
};

function log(message, color = COLORS.reset) {
  console.log(`${color}${message}${COLORS.reset}`);
}

function logStep(step) {
  log(`\n${COLORS.bold}${COLORS.blue}▶ ${step}${COLORS.reset}`);
}

function logSuccess(message) {
  log(`${COLORS.green}✓ ${message}${COLORS.reset}`);
}

function logError(message) {
  log(`${COLORS.red}✗ ${message}${COLORS.reset}`);
}

function logWarning(message) {
  log(`${COLORS.yellow}⚠ ${message}${COLORS.reset}`);
}

async function runCommand(command, args, options = {}) {
  return new Promise((resolve) => {
    const child = spawn(command, args, {
      cwd: options.cwd || process.cwd(),
      env: { ...process.env, ...options.env },
      stdio: ['inherit', 'pipe', 'pipe'],
      shell: process.platform === 'win32',
    });

    let stdout = '';
    let stderr = '';

    child.stdout?.on('data', (data) => {
      stdout += data.toString();
      process.stdout.write(data);
    });

    child.stderr?.on('data', (data) => {
      stderr += data.toString();
      process.stderr.write(data);
    });

    child.on('close', (code) => {
      resolve({ code: code ?? 1, stdout, stderr });
    });

    child.on('error', (error) => {
      resolve({ code: 1, stdout, stderr: error.message });
    });
  });
}

async function main() {
  const startTime = Date.now();

  log(`\n${COLORS.bold}${COLORS.blue}╔══════════════════════════════════════════════════════════╗${COLORS.reset}`);
  log(`${COLORS.bold}${COLORS.blue}║  Noir Barber Shop - Test & Dev Runner                     ║${COLORS.reset}`);
  log(`${COLORS.bold}${COLORS.blue}╚══════════════════════════════════════════════════════════╝${COLORS.reset}\n`);

  // Check if we should skip tests (--skip-tests flag or SKIP_TESTS env)
  const skipTests = process.argv.includes('--skip-tests') || process.env.SKIP_TESTS === 'true';

  // Check if we should run all tests including integration (--all-tests flag or RUN_ALL_TESTS env)
  const runAllTests = process.argv.includes('--all-tests') || process.env.RUN_ALL_TESTS === 'true';

  if (skipTests) {
    logWarning('Skipping tests (--skip-tests flag or SKIP_TESTS=true)');
    await startDevServer();
    return;
  }

  // Step 1: Run tests (unit only by default, all if --all-tests)
  // Use direct vitest paths instead of npm scripts for better reliability
  const testCommand = runAllTests
    ? ['vitest', 'run']
    : ['vitest', 'run', 'tests/unit/'];
  const testType = runAllTests ? 'full test suite (unit + integration)' : 'unit tests';

  logStep(`Running ${testType}...`);

  const testResult = await runCommand('npx', testCommand, {
    env: { ...process.env, NODE_ENV: 'test' },
  });

  const testDuration = ((Date.now() - startTime) / 1000).toFixed(2);

  if (testResult.code !== 0) {
    logError(`\n${testType} failed after ${testDuration}s`);
    logError('══════════════════════════════════════════════════════════');
    logError('  Development server NOT started due to test failures.');
    logError('  Fix the failing tests and try again.');
    logError('══════════════════════════════════════════════════════════\n');
    log(`To skip tests and start server anyway, run:`);
    log(`  ${COLORS.bold}npm run dev:skip-tests${COLORS.reset}`);
    log(`  or`);
    log(`  ${COLORS.bold}SKIP_TESTS=true npm run dev${COLORS.reset}`);
    if (!runAllTests) {
      log(`\nTo run full test suite (including integration):`);
      log(`  ${COLORS.bold}npm run dev -- --all-tests${COLORS.reset}`);
      log(`  or`);
      log(`  ${COLORS.bold}RUN_ALL_TESTS=true npm run dev${COLORS.reset}`);
    }
    log('');
    exit(1);
  }

  logSuccess(`\nAll tests passed in ${testDuration}s!`);

  // Step 2: Start development server
  await startDevServer();
}

async function startDevServer() {
  logStep('Starting development server...');

  const devProcess = spawn('npx', ['tsx', 'watch', 'src/index.ts'], {
    cwd: process.cwd(),
    env: { ...process.env, NODE_ENV: 'development' },
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });

  devProcess.on('close', (code) => {
    log(`\n${COLORS.yellow}Development server exited with code ${code}${COLORS.reset}`);
    exit(code ?? 0);
  });

  devProcess.on('error', (error) => {
    logError(`Failed to start development server: ${error.message}`);
    exit(1);
  });

  // Handle graceful shutdown
  process.on('SIGINT', () => {
    log('\n\nReceived SIGINT, shutting down gracefully...');
    devProcess.kill('SIGINT');
  });

  process.on('SIGTERM', () => {
    log('\n\nReceived SIGTERM, shutting down gracefully...');
    devProcess.kill('SIGTERM');
  });
}

// Run main
main().catch((error) => {
  logError(`Fatal error: ${error.message}`);
  console.error(error);
  exit(1);
});