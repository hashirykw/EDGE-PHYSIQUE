# Edge Physique website

Static site: open `index.html` through any web server, or push to GitHub and Vercel serves it as is. No build step.

- `css/style.css` colours and type are the variables at the top
- `js/main.js` prices, dropdown options, front desk answers, WhatsApp number
- `js/hero.js` the 3D carved wall and sign
- `assets/img` photographs from the gym's own website and Instagram, colour-softened

## Version 2

`/v2` is the cinematic version: real training footage inside the letters, ceiling lights and a deadlift driven by scroll, a 3D logo coin, music and sound effects. It is self-contained in the `v2` folder and does not touch the main site. It carries a `noindex` tag so Google keeps showing the main site only; remove that tag from `v2/index.html` if v2 becomes the main site.

- `js/main.js` prices, chat answers, gallery sets and every scroll scene
- `js/lights.js` the four rooms whose lights switch on as you scroll
- `assets/lift` the 60 deadlift frames (`w` for wide screens, `t` for phones)
