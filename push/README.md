# KoraLog push worker

Sends "sub in 1 minute" notifications for running matches, even when the app is closed.

Deploy (once):

    cd push
    npx wrangler login            # or set CLOUDFLARE_API_TOKEN
    npx wrangler secret put VAPID_PRIVATE_D
    npx wrangler deploy

Test: open https://koralog-push.<you>.workers.dev/test?m=<matchId>
