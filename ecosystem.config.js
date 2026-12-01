// pm2 실행 설정 (EC2 에서 `pm2 start ecosystem.config.js`)
module.exports = {
  apps: [
    {
      name: 'geniehi',
      script: 'dist/main.js',
      cwd: __dirname,
      instances: 1,
      exec_mode: 'fork',
      watch: false,
      max_memory_restart: '700M',
      env: {
        NODE_ENV: 'prod',
        // 실제 설정 파일. 저장소 밖에 두어 git pull 로 덮어쓰이지 않게 한다.
        ENV_FILE: '/home/ubuntu/geniehi.env',
      },
    },
  ],
};
