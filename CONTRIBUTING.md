# Contributing

YaoAI Studio is an early MVP. Contributions should keep the product simple: prompt in, model out, history review, and a lightweight case gallery.

## Local Checks

Run these before opening a pull request:

```powershell
cd yaoai-studio-server
mvn test

cd ..\yaoai-studio-web
npm ci
npm run test:run
npm run build
```

## Guidelines

- Keep secrets out of commits. Use `.env`, not source files.
- Prefer small, focused changes.
- Match the existing Spring Boot, Vue 3, and plain CSS patterns.
- Add tests for behavior changes.
- Keep template and gallery changes traceable to their source.
