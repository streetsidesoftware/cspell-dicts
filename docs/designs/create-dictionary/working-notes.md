# Create Dictionary: working notes

<!--
audience: developer, maintainer
kind: reference
level: knows the repo's dictionaries and conventions
-->

> [!NOTE]
> For whoever builds the rest of `pnpm create-dictionary`, a person or a coding agent.

Status: in progress

Working notes for [the design](./README.md). They aren't kept current once the feature is finished. The code is the
source of truth.

## To do

- [ ] The prompts for how a dictionary is enabled: its kind first, then when it's enabled. Today they ask only whether
      it's for a natural language or for file types.
- [ ] The dictionary's own locale, set by `--locale` and `--dictionary-locale`. Adding samples reads it too. Today that
      step finds a language only in the language settings, so a dictionary without them gets no Wikipedia article.
- [ ] Settle the [state file](#the-sync-state-file), then plan the sync in small PRs.
- [ ] One sync command for every source, with npm sources read through jsDelivr.
- [ ] In the sync of a GitHub source: the check that a file exists locally, notes on files gone upstream, the size cap,
      and files whose local path differs from their upstream path.
- [ ] Sources given by GitHub repository or npm package at creation, and fetched before anything is written.
- [ ] A weekly update for new dictionaries, and Update Dictionaries carrying on past a dictionary that fails.

## Open questions

- How the state file groups files by remote. See [The sync state file](#the-sync-state-file).
- What the state file's last-sync date means, so a weekly run doesn't rewrite every entry.
- The shape of an entry's status, and of its errors.
- Whether `src/sources.yaml` is still needed, when the state file can hold everything the sync needs. The design names
  it as the record of every third-party source.

## Notes

### The sync state file

A state file in each source's folder holds what the upstream returned for each file. Decided so far:

- An entry is keyed by the file's local path, relative to the folder.
- An entry is the upstream SHA or etag when the local and upstream paths match. Otherwise it's an object with the
  remote, the upstream path, the SHA or etag, and a status.
- The file records the date of the last successful sync, and a list of unique errors, each with a message and a date,
  such as `{ "msg": "Not found", "date": "…" }`.
- A folder can have more than one remote. One remote is the normal case.
- An entry doesn't repeat the remote's full URL.

Two ways to group files by remote are open:

- **Named remotes,** with entries that refer to one of them:

  ```jsonc
  {
    "remotes": {
      "de": { "github": "wooorm/dictionaries", "path": "dictionaries/de", "ref": "main" },
      "legal": { "github": "example/legal", "ref": "v2.0.0" },
    },
    "files": {
      "index.aff": "290acfe8…",
      "de.txt": { "path": "extra/words.txt", "sha": "8e870199…" },
      "LICENSE": { "remote": "legal", "path": "licenses/GPL-3.0", "sha": "a987d9d4…" },
    },
  }
  ```

  It assumes:
  - a local path is unique within a folder;
  - a remote's name only means something within its own file;
  - with one remote, an entry without a remote belongs to it, and with several, that's an error;
  - an entry's upstream path is relative to the remote's path, and left out when it equals the local path.

- **Keyed by remote** at the top: `{ [remote]: Entries }`.

### Today

- `scripts/sync-github-files.mts` syncs one GitHub repository into one folder. It keeps a flat map from upstream path to
  blob SHA in `.sync-github-files.json`, plus one key, `https://github.com/<owner>/<repo>`, that maps to the ref.
- 15 `.sync-github-files.json` files are committed under `dictionaries/`. A dictionary's `sync` script calls
  `sync-github-files`.
- `scripts/lib/sources-table.mts` reads `src/sources.yaml` for the sources table in a dictionary's README.

<!-- cspell:ignore wooorm -->
