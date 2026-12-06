# Email OTP testing examples (Node, Python, curl)

Small, copy-paste scripts that **create a disposable inbox, wait for a verification email, and pull out the one-time code (OTP) and links**. Use them in end-to-end tests, CI jobs, QA scripts, or to check your own signup emails by hand.

They use the free [QuickInbox](https://quickinbox.net) email API: no signup, no API key, no dependencies beyond the standard library.

| Language | File | Run |
|----------|------|-----|
| Node 18+ | [`node/otp.mjs`](node/otp.mjs) | `node node/otp.mjs` |
| Python 3.8+ | [`python/otp.py`](python/otp.py) | `python python/otp.py` |
| Bash | [`curl/otp.sh`](curl/otp.sh) | `./curl/otp.sh` (needs `jq`) |

Each script prints a fresh address. Send an email to it (sign up on your app, request a code), and the script prints the subject, the code and the links as soon as the email lands.

## The API in 2 calls

```bash
# create an address (lives 10 minutes)
curl -s -X POST https://quickinbox.net/api/generate \
  -H 'content-type: application/json' -d '{"minutes":10}'
# => {"address":"k3j9x2a1bc@quickinbox.net","expiresAt":...,"minutes":10}

# read its emails
curl -s https://quickinbox.net/api/inbox/k3j9x2a1bc
# => {"address":"...","expiresAt":...,"messages":[{"from":"...","subject":"...","text":"...","html":"..."}]}
```

Full reference: [free temporary email API docs](https://quickinbox.net/api-docs).

## Notes

- **Rate limit:** about 10 new addresses per minute per IP on the free API.
- **Test data only:** a free temporary inbox can be read by anyone who knows its address.
- **SMS codes too:** the [Business API](https://quickinbox.net/sms-testing) adds real phone numbers for SMS/OTP testing, private namespaces, webhooks, and an [email MCP server](https://quickinbox.net/business-mcp) so AI agents can read verification codes.

## Framework examples

- [playwright-email-testing-example](https://github.com/ahmed0105275975-hue/playwright-email-testing-example)
- [cypress-email-testing-example](https://github.com/ahmed0105275975-hue/cypress-email-testing-example)
- Guide: [Test email addresses for developers and QA](https://quickinbox.net/blog/test-email-addresses-for-developers)

## License

MIT
