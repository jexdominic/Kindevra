import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './browser',
  workers: 1,
  use: {
    baseURL: 'http://127.0.0.1:4189',
    channel: process.env.BROWSER_CHANNEL || undefined
  },
  projects: [
    {name:'desktop', use:{viewport:{width:1280,height:800}}},
    {name:'phone', use:{viewport:{width:390,height:844},isMobile:true,hasTouch:true}}
  ],
  webServer: {
    command:'node server.mjs', env:{PORT:'4189'},
    url:'http://127.0.0.1:4189', reuseExistingServer:false
  }
});
