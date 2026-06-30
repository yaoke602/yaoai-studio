# Security Policy

## Secrets

Do not commit real API keys, database passwords, cloud credentials, or presigned URLs.

The repository only keeps placeholder values in `.env.example`. Copy it to `.env` locally and fill your own values there. `.env` is ignored by Git.

If a secret is exposed:

1. Rotate it immediately in the provider console.
2. Remove the exposed value from local files and commit history before pushing.
3. Open a private GitHub security advisory when the repository is public, or create an issue without including the secret value.

## Supported Version

This project is currently an MVP. Security fixes target the latest `main` branch.
