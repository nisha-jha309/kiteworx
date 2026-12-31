module.exports = {
  apps: [
    {
      name: 'kiteworx-api',
      cwd: './server',
      script: 'server.js',
      instances: 1,
      autorestart: true,
      max_memory_restart: '512M',
      env: {
        NODE_ENV: 'production',
        PORT: 5000,
      },
    },
  ],
};
