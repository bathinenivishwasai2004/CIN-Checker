export default {
 testDir:'./tests', testMatch:'**/*.spec.js',
 webServer:{command:'npm run dev -- --port 5173 --strictPort',url:'http://localhost:5173',reuseExistingServer:true},
 use:{baseURL:'http://localhost:5173'}
}
