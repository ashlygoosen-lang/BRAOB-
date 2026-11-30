import * as migration_20261129_045852_initial from './20261129_045852_initial';
import * as migration_20261130_074420_payfast_and_terms from './20261130_074420_payfast_and_terms';

export const migrations = [
  {
    up: migration_20261129_045852_initial.up,
    down: migration_20261129_045852_initial.down,
    name: '20261129_045852_initial',
  },
  {
    up: migration_20261130_074420_payfast_and_terms.up,
    down: migration_20261130_074420_payfast_and_terms.down,
    name: '20261130_074420_payfast_and_terms'
  },
];
