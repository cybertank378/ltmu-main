module.exports = {
  apps: [
    {
      name: "ltmnu-portal",
      script: ".next/standalone/server.js",
      instances: "max",
      exec_mode: "cluster",
      watch: false,
      max_memory_restart: "512M",
      env_production: {
        NODE_ENV: "production",
        PORT: 4000,
        HOSTNAME: "127.0.0.1",
      },
      error_file: "./logs/pm2-error.log",
      out_file: "./logs/pm2-out.log",
      merge_logs: true,
      time: true,
    },
  ],
};
