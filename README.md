# flux10x AI Systems · Virtual Factory

Release 1.7.0 | Static HTML, CSS and JavaScript | No build required

## Preview on a Mac

Extract the package. Open index.html in Chrome with WebGL enabled. Keep the folders together. For a local server, run the following inside the extracted directory and open http://localhost:8000/

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

## Publish to GitHub Pages

Use one repository for the factory and all simulators. Leave aniruddhha/robot alone so the original link continues to work.

1. Extract the ZIP. In your factory repository put index.html, stations.js, assets/, robot/, vision/, cnc/ and plc/ at the top level. Include README.md for future maintainers. No ZIP file or extra enclosing directory is needed in the repository.
2. Commit these files to main. In Settings → Pages, select Deploy from a branch, main and /(root). Save. If your existing site uses a customized deployment workflow, use its existing published directory instead.
3. Wait for the Pages workflow to succeed. Check the displayed URL. For a repository called flux10x under aniruddhha the default project URL is https://aniruddhha.github.io/flux10x/ unless a custom domain applies.
4. Test each station and its return link. The package has no CNAME file and does not change DNS settings. Preserve any existing domain configuration. To serve the site directly at flux10x.com, that domain must point to this site's deployment.

## Update an existing clone on Desktop

These commands assume the factory repo has already been cloned to ~/Desktop/flux10x, the ZIP is in Downloads and main is your publishing branch. Check git status and save any local work before copying. The copy replaces files with matching paths. It leaves .git, CNAME and unrelated files alone.

```bash
cd ~/Desktop/flux10x
git remote -v
git status
git switch main
git pull --ff-only
unzip -o ~/Downloads/flux10x-factory-v1.1.0.zip
git add index.html stations.js assets robot vision cnc plc README.md
git diff --cached --stat
git commit -m "Update virtual factory and simulators"
git push origin main
```

## Machine capabilities in 1.1.0

Select a station and choose Explore capabilities. The machine keeps moving unless paused. Opening the panel stops the guided tour so it stays on the selected machine. Press Escape, click outside the panel or use its close button to return. The button at the bottom launches the selected station.

To edit copy, change description and capabilities in stations.js. Each group is an array with its heading first and the bullet points after it. Only the first group opens initially. A new station without a capabilities field retains its launch button. Style the panel in assets/capabilities.css. The services described are separate from the browser simulations.

## Maintenance

| Location | Purpose |
| --- | --- |
| index.html | Factory entry page |
| stations.js | Station names, order, descriptions, models and local destinations |
| assets/factory.js | Factory scene, shared interface, guided tour and demo logic |
| assets/factory.css | Factory and demo layouts |
| assets/flux10x-logo.svg | Shared brand artwork |
| assets/three.bundle.js | Three.js 0.160.0 and helpers. Leave this generated vendor file alone. |
| assets/fonts/ and assets/fonts.css | Locally served fonts |
| assets/LICENSES.txt | Third-party licenses |
| robot/ | AX-6 simulator HTML, CSS and JS |
| vision/ | Machine vision demo entry page |
| cnc/ | CNC demo entry page |
| plc/ | PLC cooling water simulation and shared 3D panel model |

To add a fourth station, create a folder such as palletizer/ with its own working index.html. Add a comma after the last object in stations.js and append the following object inside the array.

```js
{model:"robot", title:"Palletizing", heading:["Robot","Palletizing"], description:"Explore a pallet stacking sequence.", url:"palletizer/index.html"}
```

Use a path relative to the factory root without a leading slash. Reuse robot, vision or cnc as the preview model. To add new 3D geometry, register a builder in assets/factory.js under models. Keep the original vision and cnc entries first among stations sharing those models. New simulator pages can link back with ../index.html when one folder deep and using no base tag. Include the new folder in the next Git commit and archive.

To create an updated ZIP from all committed files in your local repository, run this from the repository root.

```bash
git archive --format=zip -o ~/Desktop/flux10x-factory-v1.1.0.zip HEAD
```

The robot uses illustrative dimensions and motion limits. Vision uses simulated scores. CNC compares two six-hole drilling sequences on a faced forged flange. Both model 48 seconds of cutting and 12 seconds of approach and retraction. Five moves between holes take 4 seconds each on Original and 2 seconds each on Shorter. The 10-second difference is illustrative and excludes setup, loading and tool changes. Choose Normal for a pass, Drill break for an interrupted cycle at hole 3 (hold for inspection), or Shallow hole for an incomplete fourth hole (reject). The fault scenarios use simulated load and feed travel. Cycle details shows the incomplete hole in section. Reset keeps the selected condition. These are browser demonstrations without live machine connections. The CNC page uses cnc/cnc.js and cnc/cnc.css with the local Three.js bundle. Robot pose recordings last for the current page session and can be exported as JSON before navigating away.


## Station 04 — PLC control panel

Open plc/index.html. Start the pump, change the drive reference and choose a blocked outlet. Watch pressure rise and flow drop. Select Trace trip for the first alarm and the controller response. Reset clears the simulated fault and leaves the pump off. Events retains the latest 100 entries in memory until reload. Viewing instrument details pauses the model. The red stop on the model triggers a simulated emergency stop. All other devices can be inspected from Instruments. Panel and Process show individual assemblies. Drag to rotate, pinch or scroll to zoom, and select Overview to refit.

The demonstration also models low water, fan failure and a missing temperature signal. Timings are accelerated. Signals, trip thresholds and device behaviours are illustrative. This is a browser simulation with no PLC connection, safety function or validated control logic. Keep plc/model.js available to both the factory homepage and the standalone simulator.
