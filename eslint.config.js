const js = require('@eslint/js');
const globals = require('globals');

// Le formatage (indentation, guillemets, points-virgules) relève de Prettier,
// lancé par MegaLinter : ESLint ne vérifie que la logique.
module.exports = [
	{ ignores: ['node_modules/', 'data/', 'coverage/'] },
	js.configs.recommended,
	{
		languageOptions: {
			ecmaVersion: 2021,
			sourceType: 'commonjs',
			globals: { ...globals.node },
		},
		rules: {
			'handle-callback-err': 'off',
			'max-nested-callbacks': ['error', { max: 4 }],
			'no-console': 'off',
			'no-empty-function': 'error',
			'no-lonely-if': 'error',
			'no-shadow': ['error', { allow: ['err', 'resolve', 'reject'] }],
			'no-var': 'error',
			'prefer-const': 'error',
			yoda: 'error',
		},
	},
];
