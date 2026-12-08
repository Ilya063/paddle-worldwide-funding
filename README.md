# Paddle Worldwide funding opportunities: public site

A read-only site for national federations with two views:

- **Open calls:** calls for projects you have checked and published, with how many days are left.
- **Funders:** the full directory of funders, plus platforms and partners such as the UN Partner Portal.

Both views share one search box and the same filters: region (including Oceania and Asia) and an interactive **coverage by focus area** chart that doubles as the focus filter. Filters are kept in the web address, so a link like `…/#funders?region=Oceania&focus=Youth` opens exactly that view.

No login, no database, no server code, no personal data.

| File | What it is |
|---|---|
| `index.html` | Page layout and styles |
| `app.js` | Search, filters, coverage chart, the two views |
| `radar.json` | **The data.** You replace this file to update the site. |
| `pw-logo.png` | Paddle Worldwide logo |
| `vercel.json`, `_headers` | Hosting settings (Vercel uses the first, Cloudflare Pages and Netlify the second) |

## Updating the site

1. In the Funding Radar in Claude, open a call in the **Pipeline**, check it on the funder's page, and click **Not in federation list: click to add**. Set its region and focus areas while you're there.
2. **Pipeline → Export site data** downloads `radar.json`. It contains:
   - published calls that are still open, with public fields only (status and notes are never included);
   - the funder directory, with public fields only (the internal "particularities" notes are never included).
3. Upload `radar.json` to the site's GitHub repository, replacing the old one. The host republishes within a minute or two.

The site hides any call whose deadline passes after you exported, so a stale file never shows closed calls.

## If you already uploaded the earlier version

Delete `calls.js` and `calls.json` from the repository: this version uses `app.js` and `radar.json` instead. Then upload all files in this folder.

## Hosting

Unchanged from the earlier guide: Cloudflare Pages (recommended, free plan allows organisational use) or Vercel Hobby (personal, non-commercial use only). Framework preset **None/Other**, no build command, output directory `/`. Add `funding.paddleworldwide.com` as the custom domain and send the DNS record shown to whoever manages paddleworldwide.com.

## Embedding on paddleworldwide.com

```html
<iframe id="pw-funding" src="https://funding.paddleworldwide.com/?embed=1"
        title="Funding opportunities" style="width:100%;border:0;min-height:900px"></iframe>
<script>
  window.addEventListener("message", function (e) {
    if (e.origin === "https://funding.paddleworldwide.com" && e.data && e.data.type === "pw-funding-calls-height") {
      document.getElementById("pw-funding").style.height = e.data.height + "px";
    }
  });
</script>
```

`?embed=1` hides the page's own header, banner and footer. Embedding is allowed from paddleworldwide.com and its subdomains (edit `frame-ancestors` in `vercel.json` and `_headers` for another domain).

## How filtering works

- **Region:** choosing a region also shows opportunities open worldwide ("Global").
- **Focus areas:** choosing several shows items matching any of them. Each bar's number shows how many results that focus area would give with your other choices.
- **Funders view:** an extra "Type" filter separates funders from platforms and partners.
- Clicking a funder's name on a call opens its profile; a funder's "open calls" link goes the other way.
