// Posts approved social updates from social/outbox/ to Bluesky or Instagram.
//
// How it is used: Claude (or anyone) writes one JSON file per post into
// social/outbox/ on a branch and opens a pull request. Nothing posts while it sits
// in the pull request. Merging it into main is the "OK": this script then runs in
// GitHub Actions, posts each new file, and moves it to social/posted/ with the link
// to the live post, so nothing is ever posted twice.
//
// File shape (social/outbox/<anything>.json):
//   Bluesky:   { "platform": "bluesky", "text": "...", "link": { "url": "...", "title": "...", "description": "..." } }
//   Instagram: { "platform": "instagram", "caption": "...", "image_url": "https://theneuroreview.com/img/..." }
//
// Secrets (repo Settings > Secrets and variables > Actions):
//   BLUESKY_APP_PASSWORD  (BLUESKY_HANDLE optional, defaults to theneuroreview.bsky.social)
//   INSTAGRAM_USER_ID, INSTAGRAM_ACCESS_TOKEN
// If a platform's secret is missing, its files stay in the outbox untouched and the
// run says so. A failed post also stays in the outbox, and the run is marked failed
// so it shows up as a red X on GitHub.

import fs from 'fs'
import path from 'path'

const OUTBOX = 'social/outbox'
const POSTED = 'social/posted'
const DRY = process.argv.includes('--dry-run')

const BSKY_PDS = 'https://bsky.social'
const BSKY_HANDLE = process.env.BLUESKY_HANDLE || 'theneuroreview.bsky.social'
const IG_HOST = 'https://graph.instagram.com'

function check(post, file) {
  if (post.platform === 'bluesky') {
    if (!post.text || typeof post.text !== 'string') throw new Error(`${file}: missing text`)
    // Bluesky's limit is 300 graphemes; counting code points is close enough and errs safe.
    if ([...post.text].length > 300) throw new Error(`${file}: text is over 300 characters`)
    if (post.link && !/^https:\/\//.test(post.link.url || '')) throw new Error(`${file}: link.url must start with https://`)
  } else if (post.platform === 'instagram') {
    if (!post.caption) throw new Error(`${file}: missing caption`)
    if ([...post.caption].length > 2200) throw new Error(`${file}: caption is over 2,200 characters`)
    if (!/^https:\/\//.test(post.image_url || '')) throw new Error(`${file}: image_url must be a public https:// link to a JPEG`)
  } else {
    throw new Error(`${file}: platform must be "bluesky" or "instagram"`)
  }
}

let bskySession = null
async function postBlueskyLoginOnly() {
  const r = await fetch(`${BSKY_PDS}/xrpc/com.atproto.server.createSession`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ identifier: BSKY_HANDLE, password: process.env.BLUESKY_APP_PASSWORD }),
  })
  if (!r.ok) throw new Error(`${r.status} ${await r.text()}`)
}
async function postBluesky(post) {
  if (!bskySession) {
    const r = await fetch(`${BSKY_PDS}/xrpc/com.atproto.server.createSession`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ identifier: BSKY_HANDLE, password: process.env.BLUESKY_APP_PASSWORD }),
    })
    if (!r.ok) throw new Error(`Bluesky login failed: ${r.status} ${await r.text()}`)
    bskySession = await r.json()
  }
  const record = { $type: 'app.bsky.feed.post', text: post.text, langs: ['en'], createdAt: new Date().toISOString() }
  if (post.link) {
    record.embed = {
      $type: 'app.bsky.embed.external',
      external: { uri: post.link.url, title: post.link.title || '', description: post.link.description || '' },
    }
  }
  const r = await fetch(`${BSKY_PDS}/xrpc/com.atproto.repo.createRecord`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${bskySession.accessJwt}` },
    body: JSON.stringify({ repo: bskySession.did, collection: 'app.bsky.feed.post', record }),
  })
  if (!r.ok) throw new Error(`Bluesky post failed: ${r.status} ${await r.text()}`)
  const { uri } = await r.json()
  return `https://bsky.app/profile/${BSKY_HANDLE}/post/${uri.split('/').pop()}`
}

async function postInstagram(post) {
  const id = process.env.INSTAGRAM_USER_ID
  const token = process.env.INSTAGRAM_ACCESS_TOKEN
  const form = (o) => new URLSearchParams({ ...o, access_token: token })
  // Step 1: Instagram fetches the image and makes a draft container.
  let r = await fetch(`${IG_HOST}/${id}/media`, { method: 'POST', body: form({ image_url: post.image_url, caption: post.caption }) })
  if (!r.ok) throw new Error(`Instagram draft failed: ${r.status} ${await r.text()}`)
  const container = (await r.json()).id
  // Step 2: wait until Instagram has finished processing the image.
  for (let i = 0; i < 20; i++) {
    const s = await fetch(`${IG_HOST}/${container}?fields=status_code&access_token=${encodeURIComponent(token)}`)
    const code = s.ok ? (await s.json()).status_code : 'UNKNOWN'
    if (code === 'FINISHED') break
    if (code === 'ERROR' || code === 'EXPIRED') throw new Error(`Instagram could not process the image (${code})`)
    await new Promise((res) => setTimeout(res, 3000))
  }
  // Step 3: publish it.
  r = await fetch(`${IG_HOST}/${id}/media_publish`, { method: 'POST', body: form({ creation_id: container }) })
  if (!r.ok) throw new Error(`Instagram publish failed: ${r.status} ${await r.text()}`)
  const mediaId = (await r.json()).id
  const p = await fetch(`${IG_HOST}/${mediaId}?fields=permalink&access_token=${encodeURIComponent(token)}`)
  return p.ok ? (await p.json()).permalink : `instagram media ${mediaId}`
}

async function main() {
  if (!fs.existsSync(OUTBOX)) return console.log('No outbox folder.')
  const files = fs.readdirSync(OUTBOX).filter((f) => f.endsWith('.json')).sort()
  if (!files.length) {
    console.log('Outbox is empty. Nothing to post.')
    // With nothing to post, still confirm the saved Bluesky password works by
    // logging in only. This posts nothing; a bad password turns the run red.
    if (!DRY && process.env.BLUESKY_APP_PASSWORD) {
      try {
        await postBlueskyLoginOnly()
        console.log(`Bluesky login check: OK (${BSKY_HANDLE}). Nothing was posted.`)
      } catch (e) {
        console.error(`Bluesky login check FAILED: ${e.message}`)
        process.exitCode = 1
      }
    }
    return
  }

  const ready = {
    bluesky: Boolean(process.env.BLUESKY_APP_PASSWORD),
    instagram: Boolean(process.env.INSTAGRAM_USER_ID && process.env.INSTAGRAM_ACCESS_TOKEN),
  }
  let failures = 0
  fs.mkdirSync(POSTED, { recursive: true })

  for (const f of files) {
    const src = path.join(OUTBOX, f)
    try {
      const post = JSON.parse(fs.readFileSync(src, 'utf8'))
      check(post, f)
      if (DRY) { console.log(`[dry run] ${f} looks fine (${post.platform}).`); continue }
      if (!ready[post.platform]) { console.log(`${f}: ${post.platform} secret not set yet. Leaving it in the outbox.`); continue }
      const url = post.platform === 'bluesky' ? await postBluesky(post) : await postInstagram(post)
      post.posted_at = new Date().toISOString()
      post.posted_url = url
      fs.writeFileSync(path.join(POSTED, f), JSON.stringify(post, null, 2) + '\n')
      fs.unlinkSync(src)
      console.log(`Posted ${f}: ${url}`)
    } catch (e) {
      failures++
      console.error(`NOT posted ${f}: ${e.message}`)
    }
  }
  if (failures) process.exitCode = 1
}

main()
