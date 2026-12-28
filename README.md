# Private Camera Connect

A small consent-based WebRTC camera-sharing web app. The camera phone must open the page and explicitly grant camera permission. The camera phone can stop sharing at any time.

## Included
- `index.html` — mobile-friendly page for camera and controller roles
- `server.js` — small WebSocket signaling server (relays connection setup only; does not receive/store video)
- `package.json` — Node.js dependencies

## Deploy to create your own WhatsApp-shareable link
1. Put these files in a new private GitHub repository.
2. Deploy the repository to a Node.js host that supports WebSockets (for example, Render Web Service).
3. Build command: `npm install`
4. Start command: `npm start`
5. Use the HTTPS URL assigned by the host, e.g. `https://your-service.onrender.com`.
6. Open that URL on both phones. Enter the same room code (4–32 letters/numbers), choose the correct role, and connect.
7. To share via WhatsApp, send the deployed HTTPS URL plus the room code to the other phone.

## Important technical notes
- Camera access requires HTTPS (or localhost) and explicit browser permission.
- WebRTC video is peer-to-peer; the signaling server relays only offer/answer/ICE messages.
- This starter uses a public STUN server. Some mobile networks/firewalls require a TURN relay for reliable connections; a TURN service may need to be configured in `index.html`.
- The server does not authenticate room codes. Use a long, random room code and do not post it publicly. Anyone who knows the room code may attempt to join.
- This project does not silently activate a camera. The camera phone must be open, consent, and remain connected.
- This is a starter project, not a hosted service. No public live link exists until you deploy it.
