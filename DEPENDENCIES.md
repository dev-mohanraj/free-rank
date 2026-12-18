# Dependencies

## Better Auth 1.7.30

The registry tarball expands to 2,115,963 bytes before transitive packages. FreeRank uses the minimal server entry, Drizzle adapter and Next.js cookie integration for Google OAuth and revocable PostgreSQL sessions. No browser authentication SDK is imported. Keep test helpers in test files only.

## Zod 4.6.7

The application now uses the version already resolved for Better Auth. This removes the vulnerable 3.x copy identified by GHSA-mrhx-c7xc-m3w5. Record validators explicitly specify string keys. The viewer allowlist defaults to the empty parsed array. The production dependency audit passed after the upgrade.
