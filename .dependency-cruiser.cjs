/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: 'no-client-to-server',
      severity: 'error',
      comment: 'Tầng src/client không được import trực tiếp từ src/server',
      from: { path: '^src/client' },
      to: { path: '^src/server' }
    },
    {
      name: 'no-shared-to-app-or-server',
      severity: 'error',
      comment: 'Tầng src/shared phải thuần khiết, không phụ thuộc src/server hay src/client',
      from: { path: '^src/shared' },
      to: { path: '^src/(server|client|app)' }
    }
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    tsConfig: { fileName: 'tsconfig.json' }
  }
};
