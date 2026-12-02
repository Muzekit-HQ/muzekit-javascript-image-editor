# Muzekit JavaScript Image Editor

Add a white-label image and video editor to any web page with one script tag. Your users design from your templates inside your product, then download PNG, PDF or MP4. No framework, no bundler.

**[Try the live demo](https://muzekit.com/demo?utm_source=github&utm_medium=starter&utm_campaign=muzekit-javascript-image-editor)**

<p>
  <a href="https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FMuzekit-HQ%2Fmuzekit-javascript-image-editor&amp;env=MUZEKIT_SECRET_KEY&amp;envDescription=Your+Muzekit+secret+key+%28mk_live_%E2%80%A6+for+a+public+address%29&amp;envLink=https%3A%2F%2Fmuzekit.com%2Fdocs%2Fapi-keys&amp;project-name=muzekit-javascript-image-editor&amp;repository-name=muzekit-javascript-image-editor"><img src="https://vercel.com/button" alt="Deploy with Vercel" height="32"></a>
  <a href="https://render.com/deploy?repo=https://github.com/Muzekit-HQ/muzekit-javascript-image-editor"><img src=".github/images/deploy-to-render.svg" alt="Deploy to Render" height="32"></a>
</p>

![The Muzekit editor on a plain HTML page, under the page's own top bar](.github/images/editor.webp)

This starter is one HTML page and a small Express server, with no bundler and no build step. `public/index.html` loads the [Muzekit](https://muzekit.com) SDK with a script tag, `public/muzekit-editor.js` mounts the editor, and `server/` opens a session for the signed-in user. View source and it is all there. Keep it as your editor page, or copy the two Muzekit files into the site you already have. Read the [docs](https://muzekit.com/docs/examples/express) or browse [all starters](https://github.com/Muzekit-HQ/muzekit-starters).

## What your users get

- **Design:** text with every Google font, images, shapes, pages and layers, with undo, snapping and shortcuts.
- **Video:** a timeline, animations, voiceover and auto captions, saved as MP4.
- **Templates:** start from yours; mark fields to fill and lock the layers that must not move.
- **Brand kits:** your logos, colors and fonts in every design.
- **Downloads:** PNG, JPG, WEBP, AVIF, PDF, MP4, WEBM, GIF and MOV.
- **Your brand:** your colors, fonts, labels and language, on your own domain if you like.

## Quick start

You need Node.js 20.12 or newer and a Muzekit editor ([sign up](https://muzekit.com/signup)).

**1. Copy the starter**

```bash
npx degit Muzekit-HQ/muzekit-javascript-image-editor my-editor
cd my-editor
npm install
```

**2. Add your Test key**

Copy your Test key (`mk_test_…`) from **API keys** in the dashboard, then:

```bash
cp .env.example .env
# then paste the key after MUZEKIT_SECRET_KEY= in .env
```

![API keys in the Muzekit dashboard](.github/images/api-keys.webp)

**3. Run it**

```bash
npm run dev
```

Open http://localhost:3000. The editor loads for a demo user, and the session shows on your dashboard's Home. Test keys are free on `localhost` and `127.0.0.1`.

## Let your coding agent do it

Paste this into Claude Code, Cursor or Codex to start from this repo:

```text
Clone https://github.com/Muzekit-HQ/muzekit-javascript-image-editor into ./my-editor, run npm install and read AGENTS.md.
Then ask me to paste my Muzekit Test key into .env myself (never ask me for it in chat).
Run npm run dev and open http://localhost:3000.
```

Or to add the editor to the site you already have:

```text
Add the Muzekit editor to this site the way https://github.com/Muzekit-HQ/muzekit-javascript-image-editor does it:
a POST /api/muzekit-session route on our server that opens a session for the signed-in user
with MUZEKIT_SECRET_KEY, and a page that loads https://editor.muzekit.com/sdk/v1.js and calls Muzekit.mount().
Use our existing sign-in for the user. Never put the key in a script tag or any file the browser downloads.
```

With the [Muzekit MCP server](https://muzekit.com/docs/mcp) connected, your agent reads your repo and writes the same files for your stack.

## How it works

![How it works: 1. the page posts to /api/muzekit-session on your server; 2. your server calls POST /v1/sessions with your secret key and your user's id; 3. Muzekit returns a short-lived client_secret; 4. your server passes it to the page; 5. Muzekit.mount() opens the editor for your user.](.github/images/how-it-works.webp)

Put the route behind your existing auth middleware (Passport, express-session or a JWT check), so `req.user` is the signed-in user. Node 18 and later have `fetch` built in. The SDK's POST has no body, so this route doesn't need `express.json()`.

| File | What it does |
|---|---|
| [`server/muzekit-session.js`](server/muzekit-session.js) | The route that opens a session for the signed-in user with your secret key (from the setup guide). |
| [`server/app.js`](server/app.js) | The Express app: serves `public/`, a stand-in signed-in user, the session route and error answers. |
| [`public/index.html`](public/index.html) | The page: a top bar and the editor, with the SDK loaded from a script tag. |
| [`public/muzekit-editor.js`](public/muzekit-editor.js) | Mounts the editor (from the setup guide). |
| [`public/app.js`](public/app.js) | The top bar talking to the editor: open the templates picker, show when a design saves. |
| [`api/muzekit-session.js`](api/muzekit-session.js) | The same Express app as a Vercel Function, for the Vercel deploy; Vercel serves `public/` as is. |

The whole front end is one script tag and one call. This is the snippet from the setup guide, as you would paste it into any page (the starter keeps the script in `public/muzekit-editor.js` and lets the editor fill the window instead of 720px):

```html
<div id="muzekit-editor" style="height: 720px"></div>
<script src="https://editor.muzekit.com/sdk/v1.js"></script>
<script>
  const editor = Muzekit.mount("#muzekit-editor", {
    fetchClientSecret: () =>
      fetch("/api/muzekit-session", { method: "POST" })
        .then((r) => r.json())
        .then((s) => s.client_secret),
    on: {
      ready: () => console.log("Muzekit editor ready"),
      save: (e) => console.log("Saved", e.template, e.revision),
      error: (e) => console.error("Muzekit", e.code, e.message),
    },
  });
</script>
```

## Add it to a site you already have

Nothing in the page depends on Express. It needs one thing from your backend: a `POST /api/muzekit-session` that returns `{ client_secret }` for the signed-in user.

1. Copy [`server/muzekit-session.js`](server/muzekit-session.js) into your Express app and call `addMuzekitSession(app)` after your auth middleware. On Fastify, Koa, Hono or a serverless function, write the same three steps: read the user, call `/v1/sessions` with your key, return the `client_secret`.
2. Paste the snippet above where the editor goes: a static page, or a server-rendered template in EJS, Pug or Handlebars. Give the container a real height.
3. Serve the page and the route from the same origin, so the session request carries your user's cookie.

## Talk to the editor from your page

`Muzekit.mount()` returns the editor. The starter's top bar uses it in [`public/app.js`](public/app.js): **Templates** opens the templates picker and the status next to it follows each save.

```js
const saveStatus = document.querySelector("#save-status");
document.querySelector("#open-templates").addEventListener("click", () => editor.openTemplates("templates"));
editor.on("save", (e) => {
  saveStatus.textContent = "Saved";
  // e.template is the design's id: store it against your user to reopen it later.
});
```

`editor.save()` saves now (call it before your page navigates away) and `editor.destroy()` removes the editor and ends its session. Every method and event is in the [browser SDK](https://muzekit.com/docs/embed-sdk) reference.

## Use your own sign-in

The starter signs everyone in as one demo user, in `server/app.js`:

```js
app.use((req, res, next) => {
  req.user = { id: "demo-user", name: "Demo User", email: "demo@example.com" };
  next();
});
```

Replace it with your own: `req.user` from Passport or express-session, or the user from your JWT. Send your own stable id for each person: their designs and uploads follow that id across sessions.

## Make it yours

Set the editor's colors, fonts, corners, labels and language under **Customize** in the dashboard, and turn off the parts your users don't need. This starter's page follows the device's light or dark mode; set **Customize, Look, Theme** to System and the editor follows it too. Per session you can also open one template, start in fill mode (`mode: "fill"`, only the fields you marked) or view mode. See [editor modes](https://muzekit.com/docs/editor-modes).

![Customize the editor's look in the Muzekit dashboard](.github/images/customize-look.webp)

## Get the files

The SDK's `save` event gives you the design's `template` id. Store it against your user, then render it from your server in any format:

```js
const res = await fetch("https://api.muzekit.com/v1/renders", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.MUZEKIT_SECRET_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ template: "tpl_…", format: "png" }),
});
const render = await res.json();
```

Or turn on **Render on save** under **Webhooks** and get the files each time a user saves. See [renders](https://muzekit.com/docs/api-reference/renders-create) and [webhooks](https://muzekit.com/docs/webhooks).

## Deploy

<p>
  <a href="https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FMuzekit-HQ%2Fmuzekit-javascript-image-editor&amp;env=MUZEKIT_SECRET_KEY&amp;envDescription=Your+Muzekit+secret+key+%28mk_live_%E2%80%A6+for+a+public+address%29&amp;envLink=https%3A%2F%2Fmuzekit.com%2Fdocs%2Fapi-keys&amp;project-name=muzekit-javascript-image-editor&amp;repository-name=muzekit-javascript-image-editor"><img src="https://vercel.com/button" alt="Deploy with Vercel" height="32"></a>
  <a href="https://render.com/deploy?repo=https://github.com/Muzekit-HQ/muzekit-javascript-image-editor"><img src=".github/images/deploy-to-render.svg" alt="Deploy to Render" height="32"></a>
</p>

A deployed app needs a **Live key** (`mk_live_…`) and its address (like `https://app.example.com`) under **Live domains** on the dashboard's **Custom Domains** page. Test keys open the editor on localhost and on the staging addresses you list under **Test domains**. Set `MUZEKIT_SECRET_KEY` in your host's environment variables, never in the code.

Set `MUZEKIT_SECRET_KEY` in your process manager or host: a PM2 ecosystem file, Docker environment, or Render and Railway variables. Locally, `node --env-file` (Node 20.6 and later) or dotenv loads it.

## Common problems

**req.user is undefined.** Register the route after your session and auth middleware, like `app.use(session(...))` and `app.use(passport.session())`.

**CSRF middleware rejects the POST.** With csrf-csrf or a similar package, send the token as a header from the fetch in `fetchClientSecret`.

## More starters

- [React Image Editor](https://github.com/Muzekit-HQ/muzekit-react-image-editor)
- [Angular Image Editor](https://github.com/Muzekit-HQ/muzekit-angular-image-editor)
- [Next.js Image Editor](https://github.com/Muzekit-HQ/muzekit-nextjs-image-editor)
- [React Video Editor](https://github.com/Muzekit-HQ/muzekit-react-video-editor)
- [Every Muzekit starter](https://github.com/Muzekit-HQ/muzekit-starters): Vue, Laravel, Rails, Django, Go and more.
- [Framework guides](https://muzekit.com/docs/examples) in the Muzekit docs.

## License

MIT. The starter code is yours to copy and change. The editor itself runs on [Muzekit](https://muzekit.com) and needs a Muzekit account.
