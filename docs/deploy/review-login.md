# Operate the SkillPilot review login

The Product Owner operates the OpenAI review entrance on skillpilot.com. Deploy the build containing the review page and API through the ordinary rollout first. Use the operator program from that same revision on the server and on the computer used to check public access. These commands apply to the production checkout `/home/enpasos/skillpilot` on the server and to the local checkout `/home/enpasos/projects/skillpilot` on the checking computer. [Production deployment](deployment.md)

## 1. Check public availability from outside

Run this from the checking computer. It contacts the fixed HTTPS origin `skillpilot.com`. It accepts only the version-marked review API response. With no entrance configured it prints `off`. If another entrance is already enabled it prints `on`. A missing route, unexpected status, redirect, TLS error or proxy error prints `failed` and exits unsuccessfully.

```bash
/usr/bin/python3 -EsB /home/enpasos/projects/skillpilot/scripts/review_login.py status
```

## 2. Configure the OpenAI entrance on the server

Use a private terminal on the server. Choose a unique review username and a password of at least 16 characters, and keep both in the Product Owner’s password manager. The program prompts for the username and password without echo and asks for the password twice. It refuses to enable an existing entrance, overwrite another username, use malformed configuration or modify a file outside the production environment-file permission policy. The outcome is `configured` or `failed`.

```bash
sudo /usr/bin/python3 -EsB /home/enpasos/skillpilot/scripts/review_login.py enable openai
```

The program verifies that the systemd service reads `/etc/skillpilot/skillpilot.env`, writes a salted password hash and creates the random signing key on first use. It replaces the environment file atomically, retaining its owner, group, permissions and unrelated assignments. Keep the environment file private. The service uses the same key across restarts. Each enabled entrance has its own ID, username and hash.

Apply the saved configuration. This checks the service and its environment file again, restarts `skillpilot.service` and prints `restarted` after systemd accepts the restart. Allow the application to become ready before checking it from outside.

```bash
sudo /usr/bin/python3 -EsB /home/enpasos/skillpilot/scripts/review_login.py restart
```

## 3. Verify access from outside

Repeat the `status` command on the checking computer and expect `on`. Then run the command below. Enter the chosen username and password at its hidden prompts. It signs in, verifies the named entrance and access to P1 through P5 with the returned token, discards the token and prints `authenticated`. A refusal or rate limit prints `failed` with a nonzero exit. The check creates no learner or learning session.

```bash
/usr/bin/python3 -EsB /home/enpasos/projects/skillpilot/scripts/review_login.py verify openai
```

From a fresh browser tab, open `https://skillpilot.com/review`, sign in, prepare a case and complete the personal start and web handoff. Check the first Coach reply against the chosen case. Direct case links use the same entrance, for example `https://skillpilot.com/review/P3`. Use **Delete this sample** when finished. Enter the real credentials only in OpenAI’s secure review fields. The dossier provides the sign-in text. [English dossier](openai-plugin-v1-submission.en.md) · [Deutsches Dossier](openai-plugin-v1-submission.md)

## Rotate the OpenAI password

On the server, supply and confirm a new password at the hidden prompts. Rotation retains the username and the other entrances. Once the service restarts, reviewers using this entrance sign in again. Repeat the external `verify openai` command with the new pair and update the secure Password field.

```bash
sudo /usr/bin/python3 -EsB /home/enpasos/skillpilot/scripts/review_login.py rotate openai &&
sudo /usr/bin/python3 -EsB /home/enpasos/skillpilot/scripts/review_login.py restart
```

## Remove the entrance

On the server, remove the named entrance and restart. Expect `removed` and `restarted`. Existing review tokens for that entrance lose access to the case list. A learning session the reviewer already started has its own ordinary lifetime of at most 24 hours. An abandoned sample appears in ordinary public statistics and follows the ordinary 365-day inactivity rule.

```bash
sudo /usr/bin/python3 -EsB /home/enpasos/skillpilot/scripts/review_login.py remove openai &&
sudo /usr/bin/python3 -EsB /home/enpasos/skillpilot/scripts/review_login.py restart
```

Repeat the public `status` check. Expect `off` when the last entrance was removed. If another entrance remains, expect `on` and check that `verify openai` with the removed pair returns `failed`. To restore the entrance, use the enable, restart and external verification commands above.
