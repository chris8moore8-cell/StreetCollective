// Builds the app on Expo's computers and sends it to TestFlight: npm run testflight
// Works without git and without a Mac. It asks you to sign in to Expo and Apple.
import { spawnSync } from 'node:child_process';

const eas = (command) =>
  spawnSync(`npx --yes eas-cli@latest ${command}`, {
    stdio: 'inherit',
    shell: true,
    env: { ...process.env, EAS_NO_VCS: '1' },
  }).status ?? 1;

if (eas('whoami') !== 0 && eas('login') !== 0) process.exit(1);
process.exit(eas('build --platform ios --profile production --auto-submit'));
