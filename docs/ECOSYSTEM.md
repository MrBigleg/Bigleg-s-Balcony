# The Bigleg ecosystem

How the sites fit together. Last checked 27 December 2026.

## The big picture

One front door, biglegsbalcony.art. Everything else hangs off the room.

```mermaid
flowchart LR
  com["biglegsbalcony.com<br/>and the www addresses"] -->|forwards| home
  home["biglegsbalcony.art<br/>the 1990 bedroom"]

  home --> tower["Biglegs Tower"]
  home --> opencities["OpenCities"]
  home --> dance["Bigleg's Danceoff"]
  home --> agent["AgentPress"]
  home --> webmcp["Awesome WebMCP"]
  home --> thai["ThaiGuide AI"]
  home --> writer["Thai-English Writer"]
  home --> okf["OKF Builder"]
  home --> cymbal["Cymbal tyre shop, demo"]
  home --> score["Visibility Scorecard"]
  home --> salon["Siam Salon Translator"]
  home --> rim["Rank-in-Maps"]
  home --> plugin["Rank-in-Maps Plugin (Codex/ChatGPT)"]
  home --> hf["Local SEO LLMs (Hugging Face)"]
  home --> mbf["MapsBusinessFinder"]
  home --> ctb["CTB Digital Marketing"]
  home --> oldsite["Craig Burton, old site"]
  home --> blog["The blog"]
  home --> video["The videos"]
  home --> coffee["Buy Me a Coffee"]

  home -.-> chrome["Rank-in-Maps for Chrome (soon)"]
  home -.-> walls["The Walls (GitHub)"]
  home -.-> arcade["The Arcade (GitHub)"]
  home -.-> titan["Project Titan (GitHub)"]
```

Solid lines are live apps/sites. Dotted lines are coming soon or link to public GitHub repos with disclaimers until their live sites are up.

## What's where in the room

```mermaid
flowchart LR
  list["The list in site/index.html"]
  list --> pc["Computer: every site"]
  list --> menu["All the sites button: every site"]
  list --> print["Printer: every site, on paper"]
  list --> board["Corkboard: the first six"]
  list --> disks["Floppy disks: AI apps, plugins, HF LLMs, WebMCP, Titan, Arcade"]
  list --> shelf["Shelf: Bookshelf credentials (30 volumes),<br/>Danceoff, Awesome WebMCP, blog, videos"]
  list --> decks["Pink TV above the 1210s: Danceoff"]
  list --> mug["Desk mug: Buy Me a Coffee"]
  list --> window["Window: Tower, OpenCities"]
  list --> post["Post: The Walls, Rank-in-Maps, plugins, Visibility Scorecard,<br/>MapsBusinessFinder, CTB, Craig Burton old site, Buy Me a Coffee"]
  list --> walls["Right wall: Graffiti frames (The Walls), Whiteboard (Rank-in-Maps)"]
  list --> arcade["Back-right wall: 1983 Arcade Cabinet (The Arcade)"]
  list --> reel["Back wall left: Sony TC-755 Reel-to-Reel &amp; shelf (Danceoff, videos, blog)"]
  list --> mapwall["Back wall right: Map &amp; 3D city pinboard (OpenCities, ThaiGuide AI, CTB)"]
```

Change the list and the whole room follows. The [README](../README.md) says how.

## Every site

| Site | What it is | State | Address |
|---|---|---|---|
| Biglegs Tower | A 3D city where every artist gets a tower | Open (old URL) | [chatgpt.site](https://biglegs-balcony.bigleg.chatgpt.site/), moving to tower.biglegsbalcony.art |
| Bigleg's Danceoff | Breakdancing rhythm game, music by DJ Junk | Open | [danceoff.biglegsbalcony.art](https://danceoff.biglegsbalcony.art/) |
| The Walls | Street art across Thailand | GitHub fallback | [BiglegsBalcony](https://github.com/MrBigleg/BiglegsBalcony) & [planner](https://github.com/MrBigleg/Thailand-graffiti-planner) (planned: walls.biglegsbalcony.art) |
| The Arcade | Small 1983 games about Google Maps | GitHub fallback | [rank-in-maps-seo-arcade](https://github.com/MrBigleg/rank-in-maps-seo-arcade) (planned: arcade.biglegsbalcony.art) |
| ThaiGuide AI | Plan a Thailand trip with an AI guide | Open | [Cloud Run](https://thaiguide-ai-273976412347.us-west1.run.app/) |
| Rank-in-Maps | Getting local businesses found | Open | [rank-in-maps.com](https://www.rank-in-maps.com/) |
| Rank-in-Maps Plugin | Live ChatGPT & Codex plugin for local SEO + Second Brain | Open | [Plugins Directory](https://chatgpt.com/plugins/plugin_asdk_app_6adec0a6be18819192bc2a7f02b81ea9) · [GitHub](https://github.com/MrBigleg/rank-in-maps-plugin) · [connect.md](https://www.rank-in-maps.com/connect.md) |
| Rank-in-Maps for Chrome | Cited local SEO & Mini G browser extension | Coming soon | Chrome Web Store pending |
| Local SEO LLMs (HF) | Open-weight Local SEO models (4B GGUF & 1.7B WebGPU) | Open | [huggingface.co/rank-in-maps](https://huggingface.co/rank-in-maps) |
| OpenCities | Open-source 3D map of real cities, built together | Open | [opencities.dev](https://opencities.dev/) |
| Thai-English Writer | Google Maps descriptions in both languages | Open | [Cloud Run](https://bilingual-map-description-maker-440542662533.asia-southeast1.run.app/) |
| OKF Builder | Turns a business website into a file AI can read | Open | [Cloud Run](https://remix-business-okf-bundle-generator-440542662533.asia-southeast1.run.app/) |
| AgentPress | Lets ChatGPT work inside WordPress (WebMCP hackathon) | Open | [chatgpt.site](https://agentpress-webmcp.bigleg.chatgpt.site/) & [GitHub](https://github.com/MrBigleg/AgentPress) |
| Awesome WebMCP | Curated directory of WebMCP tools and demos | Open (GitHub) | [awesome-webmcp](https://github.com/MrBigleg/awesome-webmcp) |
| Cymbal tyre shop | Demo shop run by AI agents | Open | [Cloud Run](https://cymbal-storefront-r6vqjlotga-uc.a.run.app/) & [GitHub](https://github.com/MrBigleg/cymbal-agentic-suite) |
| Project Titan | Two-agent tyre inventory & concierge prototype | GitHub fallback | [Website A](https://github.com/Agent-Gabriel/Titan-Inventory-Agent-Website-A) & [Website B](https://github.com/MrBigleg/Concierge-Agent-website-B) |
| Visibility Scorecard | Multi-location visibility scorecard for local businesses | Open | [Cloud Run](https://ctb-visibility-scorecard-v4-z2lvugnp7q-uw.a.run.app/) |
| Siam Salon Translator | Real-time English & Thai hair salon translator | Open | [Cloud Run](https://two-way-live-english-thai-salon-translator-xuxanjplxq-uw.a.run.app/) |
| MapsBusinessFinder | A free page for a menu or price list | Open | [mapsbusinessfinder.com](https://mapsbusinessfinder.com) |
| CTB Digital Marketing | The day job | Open | [ctbmarketing.com](https://www.ctbmarketing.com/) |
| Craig Burton (old site) | Older personal local SEO site | Open (old URL) | [craigburton.info](https://craigburton.info/) |
| The blog | AI, Google Maps and local business | Open | [ctbmarketing.com/blog](https://www.ctbmarketing.com/blog) |
| The videos | Demos and how-tos | Open | [YouTube](https://www.youtube.com/@CraigBurton-cTb) |
| Credentials & badges | Verified Google Cloud, Credly, Accredible & g.dev badges (on the 3D bookshelf) | Open | [Credly](https://www.credly.com/users/craig-t-burton) · [Badges](https://www.credly.com/users/craig-t-burton/badges/credly) · [Skills](https://www.credly.com/users/craig-t-burton/skills) · [g.dev](https://g.dev/ctb-digital-marketing) · [Accredible](https://www.credential.net/profile/craig-terence-burton/wallet) |
| Buy Me a Coffee | Keep the desk lamp on | Open | [buymeacoffee.com/craigtburton](https://buymeacoffee.com/craigtburton) |

## Next

- Move Tower from its old chatgpt.site URL to tower.biglegsbalcony.art.
- The Walls: replace stand-in photos and deploy to walls.biglegsbalcony.art.
- The Arcade: deploy to arcade.biglegsbalcony.art.
- Project Titan: swap GitHub fallback to the live Cloud Run URL once retrieved from `gen-lang-client-0360231069`.
- Clean up duplicate Cloud Run deploys (`thaiguide-ai-itinerary-planner`, second `business-okf-bundle-generator`) and fix the default `<title>` (`My Google AI Studio App`) on Thai-English Writer.
- Check Gemini spending limits on the live Cloud Run apps.
- Go through the room object by object and decide what each one should do.
