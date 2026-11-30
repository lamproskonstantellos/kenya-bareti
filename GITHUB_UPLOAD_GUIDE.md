# How to publish the site with GitHub Pages

Repository name: `kenya-bareti`
Address of the site: https://lamproskonstantellos.github.io/kenya-bareti/

Part A is for the repository that already exists. Part B is for a new repository. Part C says what you can change later.

## A. Update the existing repository

The new version has fewer pages. An upload replaces files with the same name, but it does not delete the files that are gone. So delete the old files first, then upload the new ones.

### A1. Delete the old files

Three pages and one folder are gone:

- `downloads.html`
- `kahoot.html`
- `miro-and-lab.html`
- the folder `downloads` (the old slide files and the agenda)

Two slide files have a new name ("Modelling" with two l, as in the slides). If the folder `slides` in the repository holds the two files below, delete them as well. They are the old versions:

- `slides/BARETI_Module1_Session3_Energy_Modeling_Household_Level_Lorenz.pdf`
- `slides/BARETI_Module1_Session4_Energy_Modeling_National_Scale_Konstantellos.pdf`

For each of these files:

1. Open the file in the repository.
2. Select the three dots at the top right of the file, then "Delete file".
3. Select "Commit changes".

For the folder `downloads`:

1. Open the folder in the repository.
2. Select the three dots at the top right, then "Delete directory".
3. Select "Commit changes".

If "Delete directory" does not appear, open each of the three files in the folder and delete it as above. The folder disappears with its last file.

### A2. Upload the new files

1. Unpack `kenya-bareti.zip` and open the folder `kenya-bareti` in the Finder.
2. On the first page of the repository select "Add file", then "Upload files".
3. Select everything inside the folder `kenya-bareti` (Cmd+A) and drag it into the browser window. Drag the content, not the folder itself.
4. Wait until all files are listed, then select "Commit changes".

GitHub replaces every file that changed and adds the new folder `slides`. The site has 30 files, so one upload is enough. The limit is 100 files at a time and 25 MB per file.

### A3. Check

GitHub builds the site again by itself. This takes about one minute. Then open the site and reload with Cmd+Shift+R. The check list is at the end of this guide.

With git, A1 and A2 are four commands. Copy the content of the new folder over your local copy of the repository first, and delete the old files of A1 there.

```
git add -A
git status
git commit -m "New version for the participants"
git push
```

## B. A new repository

1. Sign in at github.com as `lamproskonstantellos`. Select the plus sign at the top right, then "New repository".
2. Repository name: `kenya-bareti`. Visibility: Public. Do not tick "Add a README file". Select "Create repository".
3. Unpack the zip. Select "uploading an existing file" and drag the CONTENT of the folder `kenya-bareti` into the browser window, so that `index.html` lies in the root of the repository. Select "Commit changes".
4. The file `.nojekyll` is hidden on a Mac. Press Cmd+Shift+. (full stop) in the Finder to see it. If it did not upload, create it on GitHub: "Add file", "Create new file", name `.nojekyll`, empty content, "Commit changes". The site also works without it.
5. Switch on GitHub Pages: "Settings", "Pages", Source "Deploy from a branch", branch `main`, folder `/ (root)`, "Save".
6. The first build takes one to two minutes, sometimes up to ten. The address appears at the top of the page "Settings", "Pages".

The same with git, inside the folder `kenya-bareti`:

```
git init
git add -A
git commit -m "First version of the site"
git branch -M main
git remote add origin https://github.com/lamproskonstantellos/kenya-bareti.git
git push -u origin main
```

## C. What you can change later

The settings are in `data/site_config.json`. The same values are in `data/data.js`, at the top, under "copy of site_config.json". Change BOTH files, with the same values. Online the pages read the JSON file. Opened from the disk they read `data.js`.

On GitHub you can edit a file in the browser: open the file, select the pencil, change the line, "Commit changes". Keep the quotation marks and the commas as they are. A missing comma breaks the file.

### Replace the slides of a session

1. Open the folder `slides` in the repository.
2. "Add file", "Upload files", and drag the new PDF. It must have exactly the same name as the old one. GitHub then replaces the old file.
3. "Commit changes".

The names are:

```
BARETI_Module1_Introduction_Konstantellos_Lorenz.pdf
BARETI_Module1_Session1_Integrated_Energy_Planning_Konstantellos.pdf
BARETI_Module1_Session2_Integration_of_Renewable_Energy_Lorenz.pdf
BARETI_Module1_EduGrid_Konstantellos_Lorenz.pdf
BARETI_Module1_Session3_Energy_Modelling_Household_Level_Lorenz.pdf
BARETI_Module1_Session4_Energy_Modelling_National_Scale_Konstantellos.pdf
```

### The web apps of Tim Lorenz

Once an app has a permanent address, change the lines

```
  "investment_simulation": "",
  "household_energy_lab": "",
```

to

```
  "investment_simulation": "PASTE-THE-ADDRESS-HERE",
  "household_energy_lab": "PASTE-THE-ADDRESS-HERE",
```

The page Tools then shows a link in the card of each app.

### The password of the Miro board

Session 4 shows a button to the board and the password. To hide the password, change the line

```
  "show_miro_password": true,
```

to

```
  "show_miro_password": false,
```

The password then still stands in the two data files. To take it out, also empty the line `"miro_password"`.

### The text of the open-source tools

Each tool in `"tum_open_source_tools"` has a line `"use_it_for"` and a list `"tags"`. The page Tools shows them at the top of each card. The tool urbs also has `"web_interface"` with the address of webURBS.

### The links to EduGrid

```
  "edugrid": "https://edu-grid.org/",
  "edugrid_contact": "https://edu-grid.org/contact/"
```

The overview and the block "EduGrid" on the page Sessions use these two addresses.

### The two lines at the bottom of each page

```
  "footer_note": "Made by the trainers for the participants. Not an official website of bbw, AHK or TUM.",
  "disclaimer": "The material is for training, comes without guarantee and is not a basis for decisions. Please ask the trainers before you reuse it."
```

## Check list after publishing

- [ ] The address https://lamproskonstantellos.github.io/kenya-bareti/ opens the overview with the group photo, five session cards and the two cards "Tools" and "EduGrid".
- [ ] The menu has five entries: Overview, Sessions, Tools, Agenda, Team.
- [ ] On the page Sessions every button "Open the PDF" opens the slides of that session.
- [ ] The block "EduGrid" after Session 2 opens its slides, the site edu-grid.org and its contact page.
- [ ] A Kahoot row opens with "Show" and shows one chart per question.
- [ ] In Session 4 the row "Miro" shows the button to the board, the password and the notes of the tables.
- [ ] The links on the page Tools work: the five repositories, webURBS and the Kenya Power Planning Lab.
- [ ] The links on the page Team work: e-mail, LinkedIn and the profile at TUM.
- [ ] A link to another site and a link to a PDF open in a new tab.
- [ ] The old addresses `downloads.html`, `kahoot.html` and `miro-and-lab.html` show the page "Page not found".
- [ ] The site looks right on a phone.
