module.exports = {
  apps: [
    {
      name: "creators",
      cwd: __dirname,
      script: "npm",
      args: "start",
      env: {
        NODE_ENV: "production",
        PORT: 3030,
      },
      max_memory_restart: "512M",
      kill_timeout: 15000,
    },
  ],
};
