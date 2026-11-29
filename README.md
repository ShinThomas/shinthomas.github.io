# Personal website

A static site with no build step: plain HTML, CSS and JavaScript. Pages (About, Experience, Course Reviews, Contact) are switched client-side with `#hash` links, so it runs on any static host (GitHub Pages, Netlify, Cloudflare Pages, Vercel).

## Layout

```
index.html            page markup
css/style.css         all styles (colors are CSS variables near the top)
js/content.js         ALL site content: bio, education, experience, courses, links, form key
js/main.js            rendering, router, chart, contact form, animations
assets/logos/bu.jpg   Boston University logo
```

## Preview locally

From this folder:

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` directly also works, but a local server matches how it behaves once hosted.

## Editing content

Everything you'd normally change lives in `js/content.js`. Text in `[brackets]` is placeholder; on the page it's shown with a grey highlight until you replace it.

- Experience entries use `YYYY-MM` dates (`end` can be `"present"`) and are listed earliest first.
- Course ratings are 1 to 5 for `enjoyment`, `difficulty` and `learning`.
- New logos go in `assets/logos/` and are referenced by path, e.g. `"assets/logos/bu.jpg"`.

## Contact form (Web3Forms)

1. Go to https://web3forms.com, enter the email address you want messages sent to, and copy the access key it emails you.
2. In `js/content.js`, replace `YOUR_WEB3FORMS_ACCESS_KEY` in the `form` line with that key:

   ```js
   form: { endpoint: "https://api.web3forms.com/submit", accessKey: "your-key-here" },
   ```

The access key is designed to be public (it only lets people send *to* you), so it's fine to commit. Your email address never appears in the page.

## Deploying with GitHub Pages

Push this folder to a GitHub repo, then go to Settings > Pages, choose "Deploy from a branch", pick `main` and `/ (root)`.
# shinthomas.github.io
