# Bigleg's Balcony

The homepage at biglegsbalcony.art: a bedroom late one night in 1990. The computer, the corkboard and the things in the room lead to every Bigleg site.

How all the sites fit together, with diagrams: [docs/ECOSYSTEM.md](docs/ECOSYSTEM.md).

The [room reference gallery](docs/room-reference/README.md) shows the desk, decks, artwork and original phone layout.

No build step. Run it with `cd site && python3 -m http.server`, then open http://localhost:8000. It won't work by double-clicking the file.

Choose **Artwork** or press **9** to visit the 1210s, drag anywhere in the room to swivel 360° across all four walls, or use the bottom station bar to jump straight to any object. Pinch (or scroll) to zoom in or out, and tap empty space in the room to briefly highlight clickable objects. In any close-up view, swipe left/right (or use **‹ / ›** or the Left/Right arrow keys) to glide between stations, and swipe down or press **Escape** to return to the room. Tap a sleeve or choose **Browse sleeves** to open the gallery. For a direct preview, open [the decks](http://localhost:8000/?view=decks), [the right wall](http://localhost:8000/?view=walls), [the arcade](http://localhost:8000/?view=arcade), [the map wall](http://localhost:8000/?view=mapwall), [the reel-to-reel](http://localhost:8000/?view=reel), or [the computer](http://localhost:8000/?os=1). The phone layout keeps the computer upright and shows one program at a time in portrait.

The pink TV above the decks opens Danceoff. Its screen, the corkboard and the computer use a still captured in the Danceoff repository at Junk Records. The TV adds no audio. Turn a phone sideways for the wider room view.

## Add, change or remove a site

Edit the list in `site/index.html`. That's the only place. The computer, corkboard, objects, printer and "All the sites" menu all read it, and it's what search engines and devices without 3D see. The comment above the list explains each setting.

- The first six sites get a poster on the corkboard, in list order. The computer pages through any number.
- A site with a link is open. For "coming soon", put its name in `<b>` instead of `<a href>`.
- Objects that can hold links include `board`, `decks`, `disks`, `post`, `printer`, `shelf` and `window`. The first site assigned to `decks` supplies the TV image and link.

## Where things are

| Path | What it is |
|---|---|
| `site/index.html`, `site/room.css` | The page, the list of sites, the buttons and menu |
| `site/src/main.js` | The 3D room, 360° swivel-chair camera, touch/swipe/pinch navigation, `#roomNav`, and wall registration (`registerWall`). Captions are in `CAPTIONS` |
| `site/src/rightwall.js`, `site/src/backwall.js` | Optional dynamically loaded right-wall (graffiti, whiteboard, 1983 arcade cabinet) and back-wall (Sony TC-755 reel-to-reel, collector shelf, map pinboard) modules |
| `site/src/os.js` | The computer and its programs. `apps.sites` is the list |
| `site/src/pocket.js` | Portrait program buttons and site directory |
| `site/src/decks.js`, `site/src/sleeves.js` | Record console, mixer and sleeve illustrations |
| `site/src/turntables.js`, `site/src/gear.js`, `site/src/television.js` | 1210s, fan, headphones and the clickable TV |
| `site/src/bookshelf.js` | Real book spines on the 3D shelf and the verified credentials, badges & skills ex-libris viewer |
| `site/src/decals.js` | Every poster, label and book spine |
| `site/baked/` | The room's shapes and lighting |
| `redirect/` | Sends biglegsbalcony.com and the www addresses to biglegsbalcony.art |

The room comes from Shareware, 1990 in `Agent-Gabriel/craigburton.info`. Its Blender script and full-size lighting images are there. The copies here are compressed from about 33 MB to 6 MB.

```mermaid
flowchart LR
  list["Site list<br/>index.html"] --> sites["sites.js"]
  sites --> main["main.js<br/>room, camera, captions"]
  sites --> os["os.js<br/>computer"]
  sites --> decals["decals.js<br/>posters"]
  baked["baked/<br/>shapes and lighting"] --> main
  os --> main
  decals --> main
  printer["printer.js"] --> main
```

Useful addresses: `?view=board` starts at an object, `?os=1` starts on the computer, `?t=9` freezes time for screenshots. Test the BASIC program with `node tools/basic_test.mjs`.

## Deploy

`npx wrangler deploy` for the site, `npx wrangler deploy -c redirect/wrangler.jsonc` for the forwarding. The Cloudflare account is pinned in both. Merging to `main` doesn't deploy, so deploy after you merge.

When a site opens, moves or changes object, update `docs/ECOSYSTEM.md` too.

## Credits

The TV cabinet in `site/models/televisionVintage.glb` comes from [Kenney's Furniture Kit](https://kenney.nl/assets/furniture-kit) (CC0). The pink finish, controls, aerial, feet and display are applied in the room. The 1210-style turntables, mixer, fan and headphones are built directly in Three.js. The picture on the TV is a [Bigleg's Danceoff](https://github.com/MrBigleg/biglegs-danceoff) gameplay frame from the shop stage.

Built by Craig Burton and the team at [CTB Digital Marketing](https://ctbmarketing.com), the consultancy behind [Rank-in-Maps](https://www.rank-in-maps.com/).

DJ Junk's music and graffiti appear in Danceoff, used with his OK. [three.js](https://threejs.org) is MIT licensed. The fonts are under the SIL Open Font Licence, except Permanent Marker and Special Elite, which are Apache 2.0. The MIT licence doesn't cover the artwork in `site/img`.
