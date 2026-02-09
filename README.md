# Better Auth `useSession()` reactivity bug reproduction

`useSession()` references don't update correctly across components after calling `getSession()`.

Related issue: https://github.com/better-auth/better-auth/issues/1006

## Setup

```bash
npm install
npm run dev
```

Open http://localhost:5173.

## Steps to reproduce

1. Sign up with the pre-filled credentials.
2. Enter a new name and click **"Update (without workaround)"**.
3. Observe: some components (Navbar, Sidebar, ProfileCard) still show the **old** name.
4. Enter another name and click **"Update (with workaround)"**.
5. Observe: **all** components update correctly.

## What's happening

The app has 4 independent components each calling `authClient.useSession()`:

- `App.vue`
- `Navbar.vue`
- `Sidebar.vue`
- `ProfileCard.vue`

The user name is updated via a custom Express endpoint (`POST /api/update-name`) — not through Better Auth's client-side `updateUser`. This mirrors real-world apps where profile updates go through your own backend. After the update, calling `getSession()` fetches fresh data from the server but doesn't propagate the update to all `useSession()` subscribers.

### Workaround

Manually setting the session atom after `getSession()` succeeds:

```ts
await authClient.getSession({
  fetchOptions: {
    throw: true,
    onSuccess: (ctx) => {
      authClient.$store.atoms.session?.set({
        ...authClient.$store.atoms.session.get(),
        data: ctx.data,
        isPending: false,
        isRefetching: false,
      });
    },
  },
});
```

## Expected behavior

Calling `getSession()` (or `updateUser()` itself) should cause all `useSession()` refs across every component to reflect the updated session data, without needing to manually poke the internal atom.
