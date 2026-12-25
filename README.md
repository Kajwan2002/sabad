# Sabad سبد

A grocery list that learns which store each thing comes from. English, Persian and German.
No accounts, no server and no dependencies: your list stays on your phone.

- `npm start` opens it at http://localhost:5173
- `npm test` checks the smart part

## Where things are

| File | What it does |
| --- | --- |
| `js/catalog.js` | The dictionary of groceries. Add a line to teach it a product. |
| `js/brain.js` | Understanding text, learning stores, restock reminders, aisle order, closing days |
| `js/app.js` | Screens and taps |
| `sw.js` | Offline use. **Change `VERSION` every time you publish an update.** |

## Putting it on a phone

The folder needs to be on an `https://` address (GitHub Pages, Netlify and so on).
Then open the address on the phone:

- iPhone: Safari, Share, Add to Home Screen
- Android: Chrome, menu, Add to Home screen / Install app
