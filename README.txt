ROCKET SOCCER ONLINE SERVER - BETA

The game page (HTML) is the PC/laptop version. Do not use the mobile HTML for this.

HOST SERVER (separate from Netlify)
1. Create a Node.js hosting service that supports WebSockets (for example Render or Railway).
2. Upload the RocketSoccerOnlineServer folder/repository.
3. Build/install command: npm install
4. Start command: npm start
5. Copy the service's public HTTPS URL.

CONNECT IN GAME
1. Open RocketSoccerUltimate_PC_ONLINE.html in your browser.
2. Click ONLINE, RANKED, or PARTY.
3. Paste your server URL (HTTPS) in the server field and click CONNECT.
4. Online: FIND ONLINE MATCH. Ranked: FIND RANKED MATCH.
5. Party: one player CREATE PRIVATE ROOM and share the displayed room code. The other player enters it and JOIN PRIVATE ROOM.

BETA LIMITATIONS
- Requires a hosted Node server; a static Netlify HTML site alone cannot run multiplayer.
- 1v1 players are relayed; the game still includes its local AI cars.
- Ranked ratings are basic Elo and currently held in server memory (they reset when the server restarts). Queue matching is not yet skill-balanced.
- Multiplayer is an early prototype; live browser testing, anti-cheat, robust server-authoritative physics, reconnects and persistent ranks are not complete.
