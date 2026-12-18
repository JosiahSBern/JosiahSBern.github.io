# JosiahSBern.github.io

My portfolio site, live at https://josiahsbern.github.io.

The site is one page with section tabs (About, Projects, Experience, Skills, Contact). Each tab has its own link (`#projects`, `#contact`, ...), so the back button and old links like `/about` work. The three featured projects also have their own pages in a research-page format.

On a wide screen with a mouse, a small robot arm rides a rail beside a custom scrollbar and holds its handle: scroll, and the hand moves the handle while the base slides along to keep up. `?arm=industrial` or `?arm=prosthetic` picks its gripper.

## Structure

```
index.html        page layout: header tabs and one section per tab
project.html      one page per featured project (project.html?p=<slug>)
css/style.css     all styles
js/content.js     projects, experience, skills, and contact info
js/main.js        renders content.js and switches tabs
js/project.js     renders a project page
js/scrollbot.js   the robot that holds the scrollbar
about.html ...    short URLs (/about, /projects, ...) that open the site at that tab
images/           project videos, posters, and the BARS poster
resume.pdf
```

To update the site's text, edit `js/content.js`. Each project's `result` is its one-line summary; `media.caption`, `media.loop` and `media.thumb` control its clip, and `slug` gives it a project page.
