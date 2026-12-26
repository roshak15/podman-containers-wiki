# Kontejnery a Podman – Interaktivní studentská Wiki

Interaktivní výuková webová Wiki v češtině pro studenty IT zaměřená na kontejnerizaci a **Podman**.

- **Živá verze (GitHub Pages):** https://roshak15.github.io/podman-containers-wiki/

## Obsah Wiki
1. **LXC vs. Docker vs. Podman** – srovnávací tabulka, systémové vs. aplikační kontejnery, daemonless & rootless výhody.
2. **Základní práce s Podmanem** – interaktivní cheatsheet příkazů (`pull`, `images`, `run`, `ps`, `logs`, `exec`, `stop`, `rm`).
3. **Praktické příklady** – mapování portů (`-p` a neprivilegované porty > 1024), volumes & bind mounts (`-v` a SELinux `:Z`/`:z`), proměnné prostředí (`-e`, `--env-file`) a Pody (`podman pod create`).
4. **Containerfile / Dockerfile** – komentovaná ukázka, sestavení (`podman build`) a spuštění.
5. **Interaktivní generátor `podman run`** – živé skládání příkazu s vysvětlením jednotlivých přepínačů.
6. **Ověřovací mini-kvíz** – 6+ otázek s okamžitým vyhodnocením a vysvětlením.

## Spuštění testů

```bash
node --test tests/wiki.test.js
```
