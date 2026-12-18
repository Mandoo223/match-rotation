# KoraLog push worker

Sends "sub in 1 minute" notifications for running matches, even when the app is closed.

It also tells the owner as soon as someone asks to become an organiser: the owner
turns this on once in Organisers → Alerts on their phone. It needs the
`FB_SECRET` secret (the same one the write API uses), because access requests
are private.

Deploy (once):

    cd push
    npx wrangler login            # or set CLOUDFLARE_API_TOKEN
    npx wrangler secret put VAPID_PRIVATE_D
    npx wrangler deploy

Test: open https://koralog-push.<you>.workers.dev/test?m=<matchId>
