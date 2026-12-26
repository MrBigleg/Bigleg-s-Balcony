# The Bigleg ecosystem

How the sites fit together. Last checked 26 December 2026.

## The big picture

One front door, biglegsbalcony.art. Everything else hangs off the room.

```mermaid
flowchart LR
  com["biglegsbalcony.com<br/>and the www addresses"] -->|forwards| home
  home["biglegsbalcony.art<br/>the 1990 bedroom"]

  home --> tower["Biglegs Tower"]
  home --> dance["Bigleg's Danceoff"]
  home --> agent["AgentPress"]
  home --> rim["Rank-in-Maps"]
  home --> mbf["MapsBusinessFinder"]
  home --> ctb["CTB Digital Marketing"]
  home --> blog["The blog"]
  home --> video["The videos"]

  home -.-> walls["The Walls"]
  home -.-> arcade["The Arcade"]
  home -.-> thai["ThaiGuide AI"]
  home -.-> writer["Thai-English Writer"]
  home -.-> okf["OKF Builder"]
  home -.-> cymbal["Cymbal tyre shop, demo"]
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
  list --> window["Window: Tower"]
  list --> post["Post: The Walls, Rank-in-Maps,<br/>MapsBusinessFinder, CTB"]
```

Change the list and the whole room follows. The [README](../README.md) says how.

## Every site

| Site | What it is | State | Address |
|---|---|---|---|
| Biglegs Tower | A 3D city where every artist gets a tower | Open | [chatgpt.site](https://biglegs-balcony.bigleg.chatgpt.site/), moving to tower.biglegsbalcony.art |
| Bigleg's Danceoff | Breakdancing rhythm game, music by DJ Junk | Open | [workers.dev](https://biglegs-danceoff.craig-9e8.workers.dev), moving to danceoff.biglegsbalcony.art |
| The Walls | Street art across Thailand | Coming soon | Planned: walls.biglegsbalcony.art |
| The Arcade | Small 1983 games about Google Maps | Coming soon | Planned: arcade.biglegsbalcony.art |
| AgentPress | Lets ChatGPT work inside WordPress | Open | [chatgpt.site](https://agentpress-webmcp.bigleg.chatgpt.site/) |
| ThaiGuide AI | Plan a Thailand trip with an AI guide | Coming soon | |
| Thai-English Writer | Google Maps descriptions in both languages | Coming soon | |
| OKF Builder | Turns a business website into a file AI can read | Coming soon | |
| Cymbal tyre shop | Demo shop run by AI agents | Coming soon | |
| Rank-in-Maps | Getting local businesses found | Open | [rank-in-maps.com](https://www.rank-in-maps.com/) |
| MapsBusinessFinder | A free page for a menu or price list | Open | [mapsbusinessfinder.com](https://mapsbusinessfinder.com) |
| CTB Digital Marketing | The day job | Open | [ctbmarketing.com](https://www.ctbmarketing.com/) |
| The blog | AI, Google Maps and local business | Open | [ctbmarketing.com/blog](https://www.ctbmarketing.com/blog) |
| The videos | Demos and how-tos | Open | [YouTube](https://www.youtube.com/@CraigBurton-cTb) |

## Next

- Move Danceoff and Tower to their biglegsbalcony.art addresses, then update their links in the list.
- The Walls: replace the stand-in photos before it opens.
- The Arcade: put the games online.
- Open the four AI apps.
- Go through the room object by object and decide what each one should do.

craigburton.info is separate, and may move in later.
