# dotfiles

Sahid's dotfiles,
managed with [mise](https://mise.jdx.dev/) (dotfiles + dev tools)
and Homebrew (system packages).

## How it works

Each top-level directory is a mise
[dotfile group](https://mise.jdx.dev/dotfiles/groups.html)
deployed into the matching dot-directory:

| Repo               | Target                 |
| ------------------ | ---------------------- |
| `config/`          | `~/.config`            |
| `local/`           | `~/.local`             |
| `claude/`          | `~/.claude`            |
| `hammerspoon/`     | `~/.hammerspoon`       |
| `zshenv`           | `~/.zshenv`            |
| `config/zsh/zshrc` | `~/.config/zsh/.zshrc` |

- `mise dot apply` reads the groups and `[dotfiles]`
  in the global mise config, `config/mise/config.toml`,
  and creates the symlinks
  (each group walks its directory recursively,
  linking every leaf file into the target)
- The same config declares macOS preferences under `[bootstrap.settings.macos]`
- Homebrew packages live in `config/homebrew/Brewfile`
  and install via `mise run install:brew`
- `mise.toml` pins the lint tools,
  and `config/mise/tasks/` holds global tasks that run from anywhere
- `hk.pkl` lints and formats every commit
  and the `lint` workflow runs it in CI
- Renovate keeps the pins in `mise.toml` and `mise.lock` current
  and merges its own PRs once CI passes;
  major updates wait for review

Under `config/`, mise also reads the global config and its tasks
as project config.

`mise dot` is the short spelling of `mise dotfiles` / `mise bootstrap dotfiles`.

## Prerequisites

Install [Homebrew](https://brew.sh) first, then mise:

```bash
brew install mise
```

## Setup on a new machine

```bash
git clone https://github.com/sahidvelji/dotfiles.git ~/repos/dotfiles
cd ~/repos/dotfiles
mise trust                 # required: mise refuses to load an untrusted config
mise trust config/mise/config.toml
mise -C config run --skip-tools install:brew  # install Homebrew packages
mise -C config bootstrap   # repos, dotfiles, macOS defaults, login shell, tools
```

`--skip-tools` stops `mise run` from installing every `[tools]` entry
before Homebrew has installed `gh`,
which the `github:` tools need for their token.

Order matters: the declared Dock layout names applications by path,
and mise refuses to apply a layout naming an app that is not installed yet.
mise also checks every macOS default before writing any,
so a single missing Dock app means no defaults are written at all
and the bootstrap stops there.

The bootstrap also clones every repo listed in
`config/mise/conf.d/repos.toml` into `~/repos`.
It only clones each repo's `origin`,
so uncommitted work, unpushed branches
and other remotes (such as a fork's `upstream`) are not restored.
Refresh the list with `mise run capture:repos`
after cloning or removing a repo, then commit it.

On a machine that already has the repos,
`mise bootstrap` refuses to run while any of them has local changes;
pass `--skip-dirty` to skip those repos with a warning instead.

The global config is not linked into `~/.config/mise` yet,
so the first bootstrap runs from `config/`,
where mise reads `mise/config.toml` as project config.
Once linked, `mise bootstrap` and `mise dot` work from any directory.

If a real file in `$HOME` conflicts with a symlink mise wants to create,
`mise dot apply --force` will replace it.
Move the original aside first if you want to keep it.

## Tracking a new dotfile

```bash
mise dot add ~/.config/foo/config
```

`mise dot add` moves the file into the group whose target holds it,
here `config/foo/config`,
and links it back without writing an entry.

A dotfile keeps its dot in the repo,
so rename it there to drop the dot
and give it an explicit entry in `config/mise/config.toml`,
like `.zshrc` under `[dotfile_groups.config.entries]`
or `.zshenv` under `[dotfiles]`:

```toml
"~/.config/zsh/.zprofile" = { source = "zsh/zprofile" }
```

A dotfile outside the groups, such as `~/.foorc`,
lands at the repo root with a `"~/.foorc" = {}` entry in `[dotfiles]`;
after the rename, give that entry the full source,
`"~/.foorc" = "~/repos/dotfiles/foorc"`.
Either way, `mise dot apply` then re-points the link.

## Checking state

```bash
mise bootstrap status            # repos, dotfiles, preferences, login shell, tools
mise bootstrap status --missing  # same listing, exit 1 if anything drifted
mise dot status                  # dotfile entries only
mise dot apply --dry-run         # what an apply would change (add --verbose)
mise run doctor                  # every doctor:* check
mise run update                  # upgrade brew, mise tools, nvim and Claude plugins
mise run install                 # install what is missing, upgrading nothing
mise run capture                 # write this machine's repos and brews back here
mise run clean                   # free disk space by clearing tool caches
```

Each of the last five runs every task in its family
and keeps going past a failed step.
`mise bootstrap` ends with `install`.
`update:nvim` leaves the `lazy-lock.json` change for you to commit.
`capture` is deliberately manual:
it reads live machine state,
so running it from a hook would let whichever machine committed last
clobber the others.
`clean` is manual too, because the next Go builds download their modules again;
run `clean:go` alone when a Go build has filled the disk.
Hammerspoon shows a notification when free space drops below 30 GiB.

## Day-to-day workflow

Your dotfiles are symlinked,
so editing `~/.config/ghostty/config` edits the repo copy directly.

## Untracking a dotfile

Delete the source from the repo, then apply:

```bash
git rm config/ghostty/config
mise dot apply
```

A group links each file,
so the next apply removes the link of a deleted source.
For an explicit entry,
in `[dotfiles]` or a group's `entries`,
run `mise dot unapply <target>` before removing the entry.
After removing a whole group,
`mise dot apply --prune` removes the files it left behind.

## macOS settings

Preferences live in `config/mise/config.toml` alongside the dotfile groups,
in three spellings:
friendly sections (`[bootstrap.settings.macos.dock]`, `.finder`, `.trackpad`)
for common settings;
raw domains (`[bootstrap.settings.macos.defaults."<domain>"]`) for everything else,
third-party apps included;
and `[[bootstrap.settings.macos.defaults_entries]]` for `defaults -currentHost`
preferences, which are scoped to one machine rather than the user account.
`[bootstrap.settings.macos.login_items]` lists the apps that open at login;
it only adds entries, so apps that register themselves are left alone.

```bash
mise bootstrap macos defaults status     # set / differs / unset per key
mise bootstrap macos defaults apply --dry-run
mise bootstrap macos defaults apply
```

Only values that differ from stock macOS are recorded.
mise never deletes a default,
so declaring one cannot change a machine —
it only buries the settings that carry real intent.

Values are strictly typed:
an integer `1` does not satisfy a declared `true`,
nor a plist real a declared integer.

Note that `defaults read` reporting a key as unset
does not mean mise will see it as unset:
mise reads the resolved preference chain,
so a key can already be in effect.

mise has no capture command for defaults —
nothing plays `brew bundle dump` to `brew bundle`.
Going the other way is hand-editing,
with `defaults read <domain> <key>` and `defaults read-type` for the value
and its plist type.

App preferences belong here rather than as symlinked `.plist` files under
`~/Library/Preferences`, which `cfprefsd` caches —
a running app can hold a newer value than the one on disk.

Dock and Control Center changes need a relaunch:
`[bootstrap.hooks.post-defaults]` runs `killall Dock ControlCenter` after every
`mise bootstrap`; after a standalone `apply`, run it yourself.

Rex reads its settings only at launch,
so apply them with Rex quit, or restart it afterwards.

Rex's terminal theme is the one setting set by hand.
Rex stores an imported theme as a data blob under a random ID,
so it can't be declared as a default.
To match Ghostty's theme on a new machine,
import the theme file, naming the Rex app's label from `rex client ls`:

```bash
rex -C <label> do client.theme.import \
  "path=/Applications/Ghostty.app/Contents/Resources/ghostty/themes/Ultra Dark"
```

The import also selects it as Rex's dark theme.

## Surfingkeys

The Surfingkeys Chrome extension reads its settings from
`config/surfingkeys/surfingkeys.js`,
symlinked to `~/.config/surfingkeys/surfingkeys.js`.
The extension itself has to be pointed at that file once per machine:

1. In `chrome://extensions`, turn on **Developer mode**,
   then open Surfingkeys' details
   and turn on **Allow User Scripts** and **Allow access to file URLs**.
2. In the Surfingkeys options page, turn on **Advanced mode**
   and set **Load settings from** to
   `file:///Users/sahid/.config/surfingkeys/surfingkeys.js`.
   Surfingkeys doesn't expand `~` or read `$XDG_CONFIG_HOME`,
   so the path is typed out in full.

Surfingkeys reads the file when a page loads,
so an edit only reaches pages loaded afterwards.
If a reloaded page still behaves the old way,
reload the extension from `chrome://extensions`.

## Brewfile

The `Brewfile` tracks installed Homebrew packages (taps, formulae, casks).
It lives at `config/homebrew/Brewfile`
and is symlinked to `~/.config/homebrew/Brewfile`
(the XDG location `brew bundle --global` reads).
The tasks below pass the repo copy with `--file`,
so they work on a fresh Mac before that symlink exists.

```bash
mise run capture:brew   # update Brewfile with currently installed packages
mise run install:brew   # install missing packages from Brewfile
mise run update:brew    # upgrade installed packages
```

Run `mise run capture:brew` before committing to capture any new brew packages.

## Tasks

`config/mise/tasks/` holds global file tasks,
symlinked into `~/.config/mise/tasks/`,
so they run from any directory.

```bash
mise run repos-tidy                       # tidy the repo you are standing in
mise run repos-tidy --all                 # every repo under ~/repos
mise run repos-tidy hk pklr               # only these, named by directory
mise run repos-tidy --all --jobs 8        # ...eight at a time
mise run repos-tidy --all --dry-run       # report only; touches nothing
mise run repos-tidy --all --force-closed  # also prune unmerged closed PR branches
```

For each repo it fetches every remote with `--prune`,
then fast-forwards the default branch —
skipping the pull when the worktree is dirty,
and updating the branch without a checkout
when the repo is sitting on a feature branch.
Local-branch pruning is delegated to
[`gh-poi`](https://github.com/seachicken/gh-poi),
which deletes branches whose pull request has merged.

It also removes the detached `.claude/worktrees/pr-N` worktrees
that the `review-pr` shell function reviews in,
once the PR is no longer open.
It keeps any that are dirty, on a branch,
moved off the reviewed commit or holding another worktree,
and any whose PR state gh cannot fetch.
Ignored files in a removed worktree, such as build output, go with it.
`git worktree prune` first drops the registration
of any worktree whose directory was deleted.

Two details worth knowing:

- `gh-poi` will not delete the branch that is checked out,
  so a repo left sitting on a branch whose PR has already merged
  would never be pruned.
  `repos-tidy` switches back to the default branch first,
  but only when the worktree is clean
  and nothing is still open for the same head.
- `--dry-run` skips the fetch as well as every write,
  so the "behind by N" counts it reports
  come from the last real run rather than from the remote.

Repos with a detached HEAD are reported and skipped.
The default branch is refreshed from whatever it actually tracks,
which in a fork is `upstream` rather than the fork's own `origin`.

`capture:repos` writes the git checkouts under `~/repos`
to `config/mise/conf.d/repos.toml`
for `mise bootstrap` to clone on a new machine:

```bash
mise run capture:repos            # rewrite conf.d/repos.toml
mise run capture:repos --dry-run  # print it instead
```

A new task file needs `mise dot apply` before it is runnable from elsewhere.

## Linting

[hk](https://hk.jdx.dev/) checks each commit.
The global git hooks in `config/git/config` run hk in any repo
that has an `hk.pkl`,
so this repo needs no hook setup of its own.
The linters and formatters are pinned in `mise.toml`.

```bash
hk check --all   # lint every file
hk fix --all     # apply every available fix
HK=0 git commit  # skip the hooks for one commit
```

`hk.pkl` lists the linter and formatter for each file type.
Tool settings sit beside it
(`.editorconfig` for shfmt and stylua, `biome.json`, `ryl.toml`, `tombi.toml`)
or next to the config they cover
(`config/nvim/selene.toml` and `vim.yml`).

## Claude Code config

`claude/` is a group like any other:
it links each leaf into `~/.claude/`,
leaving Claude Code's runtime state
(`projects/`, `sessions/`, `history.jsonl`) untouched
because those paths have no source in the repo.

- `claude/CLAUDE.md` — global instructions that apply in every project
  (PR and commit conventions, task-runner preferences, markdown style)
- `claude/settings.json` — model, permission mode, editor mode, status line
- `claude/statusline-command.sh` — the status line renderer
  that `settings.json` points at
- `claude/skills/disk-cleanup/` — the `/disk-cleanup` skill,
  which finds what is using disk space
  and deletes only what you confirm

Their `~/.claude` counterparts are symlinks,
so edits to `settings.json` and the status line script
apply to running sessions,
while `CLAUDE.md` and rule edits take effect in the next session.
Adding a new file under `claude/`
needs `mise dot apply` before Claude Code will see it.
