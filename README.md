# JosiahSBern.github.io

My portfolio site, live at https://josiahsbern.github.io. A robot arm built in Three.js is the navigation: it grabs each page by its tab and swaps in the next one.

The header switch offers two views: **Tour** (the robot arm) and **Quick view** (everything on one scrollable page, with a clip, a one-line result, and links per project). `#quick` links straight to Quick view, and the site remembers the last choice. Quick view is the default; the tour opens when the visitor picked it before or the link points at a section, and Three.js loads only then. Switching views sends a small robot arm (`js/grabber.js`) to drag the slider; `?arm=industrial` or `?arm=prosthetic` picks its gripper.

## Structure

```
index.html        page layout and section markup
css/style.css     all styles
js/content.js     projects, experience, skills, and contact info
js/robot.js       the arm: inverse kinematics, joint servo model, grab sequences
js/main.js        rendering, navigation, lazy-loading Three.js
project.html      one page per featured project (project.html?p=<slug>), rendered by js/project.js
about.html ...    short URLs (/about, /projects, ...) that open the site at that section
images/           project photos and GIFs
resume.pdf
```

To update the site's text, edit `js/content.js`. Each project's `result` is its one-line Quick view summary; `media.caption`, `media.loop` and `media.thumb` control its clip.
