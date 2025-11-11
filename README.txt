F90 Store - Ready package
Files:
- index.html   (frontend, ready & protected - calls /api/... on same host)
- server.js    (Node.js proxy + static server that hides API token)

Quick setup (on your VPS or local machine):
1) Place both files in one folder on the server.
2) (Optional) Edit server.js to change the embedded fallback token or set an environment variable instead:
   export API_TOKEN="your_real_token_here"

3) Install and run:
   npm init -y
   npm install express node-fetch@2 cors
   node server.js

4) Open in browser:
   http://your-server-ip:3000/

Notes:
- The frontend calls /api/... endpoints which the proxy forwards to https://api.bashastore.app with the API token added server-side.
- Do NOT expose the API token in client-side code. Keep server.js on your server.
- If using a production environment, set API_TOKEN environment variable and remove the fallback token in server.js.
