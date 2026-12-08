import config from '@kubosho/configs/stylelint';

export default {
  ...config,
  ignoreFiles: ['**/dist/**/*.css', '**/node_modules/**/*.css'],

  rules: {
    'selector-pseudo-class-no-unknown': [
      true,
      {
        ignorePseudoClasses: ['global'],
      },
    ],
  },
};
