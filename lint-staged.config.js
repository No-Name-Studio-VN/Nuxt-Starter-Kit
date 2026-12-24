import path from 'node:path';

const generatedMigrationsDirectory = path.resolve(process.cwd(), 'server/db/migrations');

const isGeneratedMigrationPath = (filePath) => {
  const relativePath = path.relative(generatedMigrationsDirectory, path.resolve(filePath));

  return (
    relativePath === '' ||
    (!relativePath.startsWith(`..${path.sep}`) &&
      relativePath !== '..' &&
      !path.isAbsolute(relativePath))
  );
};

const quoteShellArgument = (filePath) => `'${filePath.replaceAll("'", "'\\''")}'`;

export default {
  '*.{js,mjs,cjs,jsx,ts,mts,cts,tsx}': [
    'oxlint --fix --config .oxlintrc.jsonc',
    'eslint --fix --no-warn-ignored',
    'oxfmt --write --no-error-on-unmatched-pattern',
  ],
  '*.vue': [
    'oxlint --fix --config .oxlintrc.jsonc',
    'eslint --fix --no-warn-ignored',
    'stylelint --fix --allow-empty-input --ignore-path .gitignore',
    'oxfmt --write --no-error-on-unmatched-pattern',
  ],
  '*.css': [
    'stylelint --fix --allow-empty-input --ignore-path .gitignore',
    'oxfmt --write --no-error-on-unmatched-pattern',
  ],
  '*.{json,jsonc,html,scss,less,md,toml,yaml,yml}': (files) => {
    const formatableFiles = files.filter((filePath) => !isGeneratedMigrationPath(filePath));

    return formatableFiles.length > 0
      ? `oxfmt --write --no-error-on-unmatched-pattern ${formatableFiles.map(quoteShellArgument).join(' ')}`
      : [];
  },
};
