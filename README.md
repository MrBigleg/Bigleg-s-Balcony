# Bigleg's Balcony

The front door at biglegsbalcony.art. One page that leads to every Bigleg app.

Plain HTML and CSS in `site/`. No build step and nothing to install.

- **Look at it:** open `site/index.html`, or run `npx wrangler dev`
- **Change an app's address:** edit its links in `site/index.html` (Tower and Danceoff each appear more than once)
- **Open a "Coming soon" app:** swap its `<p class="soon">` for `<a class="btn" href="…">`
- **Deploy:** `npx wrangler deploy`. The Cloudflare account is pinned in `wrangler.jsonc`
- **Other addresses:** `redirect/` sends biglegsbalcony.com and both www addresses to biglegsbalcony.art. Deploy it with `npx wrangler deploy -c redirect/wrangler.jsonc`

| App | Repository | Address now | Planned address |
|---|---|---|---|
| Tower | biglegs-tower | biglegs-balcony.bigleg.chatgpt.site | tower.biglegsbalcony.art |
| Danceoff | biglegs-danceoff | biglegs-danceoff.craig-9e8.workers.dev | danceoff.biglegsbalcony.art |
| Walls | BiglegsBalcony | not online yet | walls.biglegsbalcony.art |
| Arcade | rank-in-maps-seo-arcade | not online yet | arcade.biglegsbalcony.art |

The React page that used to live here is in the git history, up to commit `d8f181b`.

## Credits

Built by Craig Burton and the team at [CTB Digital Marketing](https://ctbmarketing.com), the consultancy behind [Rank-in-Maps](https://www.rank-in-maps.com/).

DJ Junk's music and graffiti appear in Danceoff, used with his OK. The MIT licence covers the code, not the artwork in `site/img`. Fonts are Bowlby One and Barlow, both under the SIL Open Font Licence.
