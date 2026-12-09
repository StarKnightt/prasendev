---
title: "How Screentime Tracks Your Day on Windows Without Ever Touching the Network"
published: false
description: "Under the hood of Screentime for Windows: a one-second sampler built on Win32 calls, a pure state machine that takes back idle time, SQLite with two tables, and a GUI with no browser engine. 53 tests, about 6,000 lines of Rust."
tags: rust, windows, sqlite, privacy
cover_image: https://www.prasen.dev/blog/screentime-day.webp
canonical_url: https://www.prasen.dev/blog/screentime-under-the-hood
---

I already wrote about [why I built Screentime](https://www.prasen.dev/blog/screentime): every screen time app for Windows looked like it was made in 2009. This post is the other half, how it actually works. The launch post on X got about 2.6K views, and the most common question after "is it free" (yes) was "what does it collect?"

Short answer: app names and times. No window titles, no web addresses, no keystrokes, and no network calls at all. No account, no telemetry, no update check. Here's how that's built.

![Screentime's Today view: a 24-hour dial with each app in its own colour](https://www.prasen.dev/blog/screentime-day.webp)

## The shape of it

It's a Rust workspace with three crates, about 6,000 lines in total:

- **core**: the tracker, the Win32 calls, the SQLite store, reports and export
- **cli**: a `screentime` command, plus the background tracker binary
- **gui**: the desktop app, built with iced

The tracker and the app are separate processes. The tracker runs at login and writes. The app only reads. If the app crashes or you never open it, tracking keeps going.

## Sampling: one question per second

Once a second, the tracker asks Windows four things:

1. **Which window is in front, and which process owns it?** `GetForegroundWindow` and `GetWindowThreadProcessId`. But the foreground window isn't always one you're using, so it's filtered: it has to be visible, not minimized, not cloaked by DWM (that's how hidden UWP windows and other virtual desktops show up), at least 8 px on a side, and not a tool window.
2. **How long since the last input?** `GetLastInputInfo` against `GetTickCount`, subtracted with `wrapping_sub` so it survives the 32-bit tick counter wrapping every 49 days.
3. **Is the screen locked?** `OpenInputDesktop` and check that the input desktop's name is "Default". If access is denied, the secure desktop is up (lock screen, sign-in, or a UAC prompt), so nothing counts.
4. **Is the window fullscreen?** Compare its rectangle with its monitor's, ignoring the desktop itself.

There's one Windows quirk worth knowing. Store apps (UWP) are hosted by `ApplicationFrameHost.exe`, so every one of them looks like the same process. The tracker walks the host window's children with `EnumChildWindows` and finds the one owned by a different process. That's the real app.

App names come from the executable's version info (`FileDescription`), so you see "Visual Studio Code" instead of `Code.exe`. Path lookups and version reads are cached, because doing them every second would be wasteful.

## The state machine: no I/O, fully tested

Each second becomes a `Sample`:

```rust
pub struct Sample {
    pub ts: i64,            // unix seconds
    pub app: Option<i64>,   // database id of the foreground app
    pub idle_secs: u64,     // seconds since the last input
    pub fullscreen: bool,
    pub locked: bool,
}
```

A `Tracker` turns samples into sessions: runs of seconds in one app. It does no I/O at all, so it can be tested with made-up timelines. 14 of the project's 53 tests are on this one file.

The interesting rules:

- **Idle time is taken back.** After 5 minutes with no input (configurable), the clock stops. But it doesn't just stop counting from now. It cuts every session back to the moment of your last input, including ones already written to disk in the last few minutes. If you walked away for 20 minutes, those 20 minutes never happened.
- **Fullscreen is never idle.** Watching a video or presenting slides means no input for a long time. Time with a fullscreen app in front is kept.
- **Jitter is absorbed, real gaps split.** A timer can skip one wall-clock second. That gets filled. Anything longer, like sleep or a stalled process, starts a new session instead of inventing time.
- **Sessions never cross midnight.** They're split at local midnight, so "time per day" is a plain sum with no edge cases.

## Storage: two tables

The data is a local SQLite database with two tables:

```sql
CREATE TABLE apps (
    id       INTEGER PRIMARY KEY,
    exe_path TEXT NOT NULL UNIQUE COLLATE NOCASE,
    name     TEXT NOT NULL
);
CREATE TABLE sessions (
    id     INTEGER PRIMARY KEY,
    app_id INTEGER NOT NULL REFERENCES apps(id),
    start  INTEGER NOT NULL,
    "end"  INTEGER NOT NULL
);
```

That's everything Screentime knows about you. You can open the file in any SQLite browser and check.

Writes are batched every 30 seconds, which bounds what a crash can lose. On shutdown, logoff, restart and sleep, it saves at once. Those events only reach windows, so the tracker owns one hidden window whose only job is to receive `WM_QUERYENDSESSION`, `WM_ENDSESSION` and `WM_POWERBROADCAST`.

Named events and mutexes keep it to one tracker at a time and let the app tell the tracker to reload settings or stop, all without a socket. There's no port to open, so there's nothing for a firewall to ask about.

## The app: no browser inside

![Screentime's week view](https://www.prasen.dev/blog/screentime-week.webp)

My last desktop app used Tauri, which means a web view. It worked, but it was never as light as I wanted. Screentime's GUI is iced, drawn with tiny-skia, a CPU renderer. No browser engine, no GPU driver to wake up for a window you look at for ten seconds.

The release build is tuned for size: `opt-level = "s"`, LTO, one codegen unit, `panic = "abort"` and stripped symbols. The release exe is about 4.7 MB, and the app uses about 9.6 MB of RAM with close to 0% CPU.

One fix needed a patch to iced itself. Scrolling was choppy with the software renderer, because of how it grouped "damaged" regions to redraw. The fix is a small vendored change in `iced_graphics`, wired in with `[patch.crates-io]` so it's obvious in `Cargo.toml` and easy to drop when upstream changes.

## The dial

The 24-hour dial is the heart of the app: every app owns its slices of the day, in a colour taken from its own icon. Click an app and the dial shows only its slices. It took the longest of anything to get right, and the design review that shaped it is in the repo. Among other things, it caught faint text at 2.92:1 contrast against the 4.5:1 it needs, and a set of identical cards doing the job hierarchy should do.

## Get it

- [Microsoft Store](https://apps.microsoft.com/detail/9PBJ3RV1TPC5), signed and installed in one click
- [GitHub](https://github.com/StarKnightt/screentime), MIT licensed

If something it reports looks wrong, the SQLite file and the CLI make it easy to check, and I'd like to hear about it.

---

*Originally published on [prasen.dev](https://www.prasen.dev/blog/screentime-under-the-hood).*
