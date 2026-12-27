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
  home --> thai["ThaiGuide AI"]
  home --> writer["Thai-English Writer"]
  home --> okf["OKF Builder"]
  home --> cymbal["Cymbal tyre shop, demo"]
  home --> score["Visibility Scorecard"]
  home --> salon["Siam Salon Translator"]
  home --> rim["Rank-in-Maps"]
  home --> mbf["MapsBusinessFinder"]
  home --> ctb["CTB Digital Marketing"]
  home --> blog["The blog"]
  home --> video["The videos"]

  home -.-> walls["The Walls"]
  home -.-> arcade["The Arcade"]
```

Solid lines are open. Dotted lines say "coming soon".

## What's where in the room

```mermaid
flowchart LR
  list["The list in site/index.html"]
  list --> pc["Computer: every site"]
  list --> menu["All the sites button: every site"]
  list --> print["Printer: every site, on paper"]
  list --> board["Corkboard: the first six"]
  list --> disks["Floppy disks: AI apps and The Arcade"]
  list --> shelf["Shelf: Danceoff, blog, videos"]
  list --> decks["Pink TV above the 1210s: Danceoff"]
  list --> window["Window: Tower, OpenCities"]
  list --> post["Post: The Walls, Rank-in-Maps,<br/>Visibility Scorecard, MapsBusinessFinder, CTB"]
```

Change the list and the whole room follows. The [README](../README.md) says how.

## Every site

| Site | What it is | State | Address |
|---|---|---|---|
| Biglegs Tower | A 3D city where every artist gets a tower | Open | [chatgpt.site](https://biglegs-balcony.bigleg.chatgpt.site/), moving to tower.biglegsbalcony.art |
| Bigleg's Danceoff | Breakdancing rhythm game, music by DJ Junk | Open | [danceoff.biglegsbalcony.art](https://danceoff.biglegsbalcony.art/) |
| The Walls | Street art across Thailand | Coming soon | Planned: walls.biglegsbalcony.art |
| The Arcade | Small 1983 games about Google Maps | Coming soon | Planned: arcade.biglegsbalcony.art |
| ThaiGuide AI | Plan a Thailand trip with an AI guide | Open | [Cloud Run](https://thaiguide-ai-273976412347.us-west1.run.app/) |
| Rank-in-Maps | Getting local businesses found | Open | [rank-in-maps.com](https://www.rank-in-maps.com/) |
| OpenCities | Open-source 3D map of real cities, built together | Open | [opencities.dev](https://opencities.dev/) |
| Thai-English Writer | Google Maps descriptions in both languages | Open | [Cloud Run](https://bilingual-map-description-maker-440542662533.asia-southeast1.run.app/) |
| OKF Builder | Turns a business website into a file AI can read | Open | [Cloud Run](https://remix-business-okf-bundle-generator-440542662533.asia-southeast1.run.app/) |
| AgentPress | Lets ChatGPT work inside WordPress (WebMCP hackathon) | Open | [chatgpt.site](https://agentpress-webmcp.bigleg.chatgpt.site/) |
| Cymbal tyre shop | Demo shop run by AI agents | Open | [Cloud Run](https://cymbal-storefront-r6vqjlotga-uc.a.run.app/) |
| Visibility Scorecard | Multi-location visibility scorecard for local businesses | Open | [Cloud Run](https://ctb-visibility-scorecard-v4-z2lvugnp7q-uw.a.run.app/) |
| Siam Salon Translator | Real-time English & Thai hair salon translator | Open | [Cloud Run](https://two-way-live-english-thai-salon-translator-xuxanjplxq-uw.a.run.app/) |
| MapsBusinessFinder | A free page for a menu or price list | Open | [mapsbusinessfinder.com](https://mapsbusinessfinder.com) |
| CTB Digital Marketing | The day job | Open | [ctbmarketing.com](https://www.ctbmarketing.com/) |
| The blog | AI, Google Maps and local business | Open | [ctbmarketing.com/blog](https://www.ctbmarketing.com/blog) |
| The videos | Demos and how-tos | Open | [YouTube](https://www.youtube.com/@CraigBurton-cTb) |

## Next

- Move Tower to tower.biglegsbalcony.art, then update its link in the list.
- The Walls: replace the stand-in photos before it opens.
- The Arcade: put the games online.
- Add Project Titan once its Cloud Run URL is retrieved from GCP project `gen-lang-client-0360231069`.
- Clean up duplicate Cloud Run deploys (`thaiguide-ai-itinerary-planner`, second `business-okf-bundle-generator`) and fix the default `<title>` (`My Google AI Studio App`) on Thai-English Writer.
- Check Gemini spending limits on the live Cloud Run apps.
- Go through the room object by object and decide what each one should do.

craigburton.info is separate, and may move in later.
