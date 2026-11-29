import * as migration_20261129_045852_initial from './20261129_045852_initial';

export const migrations = [
  {
    up: migration_20261129_045852_initial.up,
    down: migration_20261129_045852_initial.down,
    name: '20261129_045852_initial'
  },
];
