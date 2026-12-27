---
name: disk-cleanup
description: Find what is using disk space on this Mac and free it, deleting only what the user confirms. Use when the disk is full or filling up, on "No space left on device", or when asked what is taking up space or what can be deleted.
---

# Disk cleanup

Delete nothing until the user has confirmed that exact item.
Being asked to "clean up" is a request for the list, not a confirmation.

Put `timeout 30` before every scan and check.
Exit code 124 means it timed out, not that it found nothing:
narrow the path and say what was not measured.
Don't put a time limit on a deletion; run it in the background instead.

## 1. Scan

```bash
df -h ~  # not /, which is the small system volume
timeout 30 dust --no-progress --no-colors --no-percent-bars --full-paths \
  --limit-filesystem --depth 3 --number-of-lines 40 ~
```

Run the same `dust` command on `/private/tmp/claude-$(id -u)`,
`/Applications` and `~/.Trash`,
then on any large folder that needs a closer look.
If that leaves much of the used space unexplained,
run it on `/System/Volumes/Data` too, which holds everything but macOS itself.
Keep the `df` output to compare against at the end.

## 2. Offer `mise run clean`

It clears the developer tool caches.
Check that it exists with `cd ~ && mise tasks ls | grep clean`,
and read what it covers.
Ask before running it, also from `~`, then scan again.
In a repo, `clean` can be that project's own task.

If it doesn't exist, say so and list those caches in step 3,
using each tool's own command, such as `go clean -cache -modcache`
(only when no Go build is running),
`brew cleanup --prune=all` or `mise prune --tools`.

## 3. List what else is large

Show a table, largest first:
what it is, its size, whether it is safe to delete, and what would be lost.
Look inside each item before calling it safe,
and say "not sure" when that is the answer.
Ask which items to delete.

What is known about the usual large items:

| Item | Before deleting |
| --- | --- |
| `/private/tmp/claude-*` | Never delete all of it: running sessions use it, and it can hold unsaved drafts. Offer only old, large folders inside it. A restart clears everything. |
| Trash | Can't be undone. List the largest items first. |
| Backups, photos, downloads, repos | May be the only copy. Ask; for a repo, check for uncommitted and unpushed work. |
| `~/Library/Application Support/*` | Mixes caches with logins, settings and history. Offer only named cache folders inside it, never the app's whole folder. |
| Claude desktop `vm_bundles` | The virtual machine for its sandboxed sessions. It probably downloads again, but may hold session data. |
| Chrome | `~/Library/Caches/Google/Chrome` is a cache. In Application Support, the profiles (`Default`, `Profile *`) are not, but `OptGuideOnDeviceModel` looks like Chrome's on-device AI model and may download again. |
| Swift, installed by mise | Needed. Keep it. |
| `~/.cache/codex-runtimes` | Codex probably downloads it again. |

## 4. Delete what was confirmed

First check each item for open files and for links into it:

```bash
timeout 30 lsof +D "<full path>"  # for a single file, leave out +D
timeout 30 fd --type symlink --hidden --no-ignore . ~/repos \
  --exec-batch /usr/bin/stat -f '%N -> %Y' > "$TMPDIR/links.txt"
echo "exit code: $?"
grep --fixed-strings "<folder name>" "$TMPDIR/links.txt"
```

Write the full path, because `~` doesn't expand inside quotes.
Search links by folder name, because most are relative,
then check where each match really points.
Judge `lsof` by its output: it exits 1 even when all is well.
If a file is open, ask the user to quit the app; don't stop it yourself.
If something links to the item, say what would break and ask again.

Prefer the tool's own clean command, then `rm -rf` on the exact path.
If that fails with "Permission denied" on a folder the user owns,
the files are read-only: run `chmod -R u+w` on that path and retry.
Never use `sudo`.

## 5. Report

Run `df -h ~` again and give free space before and after.
Less can be freed than `dust` showed, because APFS files can share blocks.
If the numbers don't add up, in either direction,
say how much is unexplained instead of guessing why.
