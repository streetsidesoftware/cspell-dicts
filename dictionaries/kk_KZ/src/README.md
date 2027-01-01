# Source Directory

All source files used to generate the dictionary should be stored in this directory.

## Sources

<!--- @@inject: ../static/sources.csv#markdown --->

## Changing a source

`sources.yaml` lists each source: its files, license, README, and where it came from. Each source is copied
into the folder of its name, next to it. To add or change a source, edit `sources.yaml`, copy its files into
the source's folder, and update `cspell-tools.config.yaml` if its word files changed.

### hunspell-kk

Upstream marks the entries that come only from its `kazdict` source as having an open database-rights question, and
can build the word list without them. This dictionary uses that build, from commit
[`24960e7`](https://github.com/iDynbek/hunspell-kk/tree/24960e71867425cd0d1706db1cfdc5f6f26cc87f) (version 0.2.8).
To recreate `dict/kk_KZ.dic`, run this in a checkout of hunspell-kk:

```sh
python3 tools/gen_dic.py --without kazdict -o kk_KZ.dic
```

`dict/kk_KZ.aff` is the upstream file, unchanged.
