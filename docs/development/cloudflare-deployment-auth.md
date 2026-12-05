# Cloudflare deployment credentials

Status: active operating procedure, verified 2026-12-03. This supplements
[release.md](release.md); the release workflow is the authority for the GitHub
secret names it consumes.

## Credential selection

Never assume a credential is absent because one configured name failed. Check
environment variable names and presence without printing values:

```bash
python3 - <<'PY'
import os
for name in sorted(k for k in os.environ if "CLOUD" in k.upper()):
    print(f"{name}: {'set' if os.environ[name] else 'empty'}")
PY
```

Do not run `env | grep CLOUD` in a shared terminal, paste its output into chat,
or enable shell tracing (`set -x`): each can disclose the credential itself.
Do not put a token in a command argument, source file, log, screenshot, or
commit.

Validate each candidate independently against Cloudflare's token verification
endpoint. This prints only HTTP status and the token's active/inactive state:

```bash
TOKEN_ENV=CLOUDFLARE_BUILD_TOKEN python3 - <<'PY'
import json, os, urllib.request
name = os.environ["TOKEN_ENV"]
token = os.environ.get(name, "")
if not token:
    raise SystemExit(f"{name} is unset")
request = urllib.request.Request(
    "https://api.cloudflare.com/client/v4/user/tokens/verify",
    headers={"Authorization": f"Bearer {token}"},
)
try:
    with urllib.request.urlopen(request, timeout=15) as response:
        result = json.load(response)
        print(f"HTTP {response.status}; active={result.get('result', {}).get('status') == 'active'}")
except Exception as error:
    code = getattr(error, "code", "network-error")
    print(f"Verification failed; HTTP/status={code}")
    raise SystemExit(1)
PY
```

Then check which account Wrangler recognizes, mapping a selected candidate to
the variable name Wrangler reads. This is an identity check; it does not prove
Pages or R2 write permission:

```bash
CLOUDFLARE_API_TOKEN="$CLOUDFLARE_BUILD_TOKEN" npx wrangler whoami
```

Keep the terminal output private because Wrangler may display account or user
identity. A successful token verification or `whoami` is not sufficient to
claim deployment access. Confirm the token grants account-scoped Pages write
permission for `artcraft-webos` and the existing `blender-wasm` project, plus
object read/write access to the `craftweb` R2 bucket. Never grant broader
access just to clear a failed deploy.

## GitHub Actions and local deployments

The current `.github/workflows/release.yml` reads the repository Actions
secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. Local environment
variables do not reveal or update those GitHub secrets. When the workflow
reports an authentication error, inspect the exact failed run and workflow
revision, then ask a repository administrator to rotate/update the named
secret if its value is invalid. Do not infer that the GitHub secret is valid
because a differently named local token works.

For local Wrangler commands, explicitly map the verified candidate only for
that process, as in the `whoami` example. For the release workflow, the
administrator must store the selected valid token under the exact secret name
the workflow consumes. Never print, retrieve, or copy a secret value into
documentation. Re-run `whoami` and a read-only access check before publishing;
then run the documented release/deploy steps and verify the production asset
hash and service-worker cache version.

## Verified environment evidence

On 2026-12-03, `CLOUDFLARE_API_TOKEN` and
`CLOUDFLARE_ALL_ACCESS_TOKEN` were present but returned HTTP 401 from token
verification. `CLOUDFLARE_BUILD_TOKEN` was also present, returned HTTP 200 with
active status, and was accepted by `wrangler whoami` when mapped to
`CLOUDFLARE_API_TOKEN`. This proves the local build token is active and
associated with a Cloudflare account; its Pages/R2 write scopes and the
GitHub Actions secret value were not verified. No deployment was attempted as
part of this credential check.
