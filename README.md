# BARETI Module 1: Sustainable Energy Planning Training

A small static website for the participants of the training "BARETI Module 1: Sustainable Energy Planning Training", held from 10 to 11 November 2026 at the Ibis Hotel in Nairobi, Kenya. It holds the slides of each session, the Kahoot answers, the Miro board, the tools of the two days and a link to EduGrid.

Published site: https://lamproskonstantellos.github.io/kenya-bareti/

The site was made by the two trainers, Lampros Konstantellos and Tim Lorenz of the Technical University of Munich (TUM). It is not an official website of bbw international, AHK Eastern Africa or TUM.

## Structure

- `index.html`: the overview, with one card for each session and two cards for the time after the training (the tools and EduGrid)
- `sessions.html`: each session with its slides, its Kahoot games and, where they belong, the Miro board and the lab. The short introduction of EduGrid stands after Session 2
- `tools.html`: the open-source tools of TUM and the Kenya Power Planning Lab
- `agenda.html`, `team.html`, `404.html`
- `slides/`: the slides of the introduction, of the four sessions and of EduGrid, as PDF
- `assets/css/style.css`, `assets/js/site.js`, `assets/img/`: styles, script and images
- `data/`: the data of the site as JSON, and `data.js` with the same data for use from the disk
- `GITHUB_UPLOAD_GUIDE.md`: how to publish and update the site

## Where the data comes from

`data/kahoot_results.json` holds the seven Kahoot games with the count per answer option and no player names. `data/report_tables.json` holds the notes of the Miro board and the plans of the lab. `data/site_config.json` holds names, links and contact details. The pages build their charts and lists from these files.

The site is plain HTML, CSS and JavaScript. It has no build step, loads nothing from other servers and sets no cookies.
