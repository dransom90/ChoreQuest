# ChoreQuest

A cross-platform (iOS + Android, via Expo) app that helps people with ADHD get
through household chores by breaking a task into small steps and showing only
one step at a time.

## How it works

1. User types a task ("Clean the kitchen") and optionally a note about their
   current state ("only have 15 minutes").
2. The app calls a Supabase Edge Function, which calls the Anthropic API to
   generate a short list of small, concrete steps suited for ADHD (easy first
   step, one physical action per step, adapts to context).
3. User reviews the list — edits wording, reorders, deletes, or adds steps —
   then saves.
4. The Focus screen shows exactly one step, full-screen, with a single
   "Done, next step" button. Progress is saved after every step, and syncs
   across devices via Supabase (so starting a chore on your phone and
   finishing on a tablet works fine).

## Project layout

```
App.tsx                          entry point
src/
  screens/                       Auth, Home, NewTask, StepReview, Focus
  components/                    TaskCard, StepRow, ProgressDots
  lib/supabase.ts                Supabase client
  lib/api.ts                     all task/step database calls + AI call
  context/AuthContext.tsx        auth session state
  navigation/RootNavigator.tsx   screen routing
  theme.ts                       colors/spacing/type - deliberately minimal
supabase/
  schema.sql                     tables + Row Level Security policies
  functions/generate-steps/      Edge Function that calls Anthropic's API
```

## One-time setup

### 1. Supabase project (free tier is enough)

1. Create a project at supabase.com.
2. In the SQL Editor, run everything in `supabase/schema.sql`.
3. In Authentication settings, email/password sign-up is enabled by default -
   no changes needed unless you want to turn off "confirm email".
4. In Project Settings -> API, copy the **Project URL** and **anon public
   key** into `src/config.ts`.

### 2. Deploy the Edge Function

You'll need the Supabase CLI (`npm install -g supabase`) and an Anthropic API
key from console.anthropic.com.

```bash
supabase login
supabase link --project-ref YOUR-PROJECT-REF
supabase secrets set ANTHROPIC_API_KEY=sk-ant-your-key-here
supabase functions deploy generate-steps
```

### 3. Run the app

This project targets **Expo SDK 56**. Expo Go (the app store app) only ever
supports the single latest SDK release, so it needs to match whatever's
currently on the App/Play Store - as of this writing, that's SDK 56.

```bash
npm install
npx expo install --fix   # resolves every package to the exact SDK 56-compatible version
npx expo-doctor@latest   # optional sanity check
npx expo start
```

Scan the QR code with Expo Go (iOS/Android) to run it on your phone, or press
`i` / `a` in the terminal for a simulator/emulator.

**If Expo Go still says "incompatible":**

- Update the Expo Go app itself from the App Store / Play Store - Expo bumps
  it with every SDK release, so an old install of Expo Go can lag behind.
- Check what SDK your installed Expo Go supports vs what this project
  requests: `npx expo config --type public | grep sdkVersion` should print
  a 56.x.x version once the install above finishes.
- If you specifically need an older SDK (e.g. to match a teammate's device
  that hasn't updated yet), you can install a matching Expo Go build for
  Android/simulator from https://expo.dev/go, or build your own custom dev
  client with `npx expo run:ios` / `npx expo run:android` - a dev client
  isn't tied to the App Store release cadence the way Expo Go is.
- Since Expo releases a new SDK a few times a year, check
  https://expo.dev/changelog for whether a newer SDK has shipped since this
  was written, and re-run the two commands above with that version instead.

## Notes / things you may want to change

- **Email confirmation deep linking**: the app now catches the confirmation
  email link via a custom URL scheme (`chorequest://auth/callback`) instead
  of a dead webpage. Two things must also be set on the **Supabase
  Dashboard** for this to work (not in code):
  1. Authentication -> URL Configuration -> **Redirect URLs** -> add
     `chorequest://auth/callback`
  2. Authentication -> Providers -> Email -> turn **"Confirm email"** back
     **on** (it was switched off earlier as a temporary workaround).
- **Auth**: currently email + password. If you'd rather skip passwords,
  Supabase also supports magic-link and OTP sign-in - that just needs a bit
  of deep-linking config in Expo.
- **AI model**: the Edge Function uses `claude-sonnet-4-6`. You can swap the
  model string or tune `SYSTEM_PROMPT` in
  `supabase/functions/generate-steps/index.ts` to change how steps are
  phrased (e.g. more/fewer steps, different tone).
- **Notifications/reminders**: not included yet. Expo has a notifications
  API if you want to add "still working on this?" nudges later.
- **Offline support**: writes go straight to Supabase, so the app needs a
  network connection. Fine for a v1; queuing local writes for offline use is
  a reasonable next step.
