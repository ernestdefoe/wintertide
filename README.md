# Wintertide

![License](https://img.shields.io/badge/license-MIT-blue.svg) [![Latest Stable Version](https://img.shields.io/packagist/v/ernestdefoe/wintertide.svg)](https://packagist.org/packages/ernestdefoe/wintertide)

A Christmas theme for [Flarum 2](https://flarum.org) with three looks to choose from: **Night Post**, a winter post office; **Snowglobe**, glass and lit windows; and **Papercut**, Nordic paper-cut layers. Festoon brings the snow, the garland and the hats.

## What it does

- **A welcome for guests** on the front page: what the forum is, a countdown to Christmas, the forum's numbers and its three newest discussions.
- **A band for members** in its place: a greeting by their own clock, how many discussions have posts they haven't read, and their new alerts.
- **An advent calendar** beside the list (above it on phones). A door opens each day of December and the earlier ones stay openable. Two doors in three hold one of the most-read discussions of the month before; the rest hold a tip. Members keep their opened doors on every device; guests keep theirs in the browser.
- **Three looks.** You pick the default; visitors can choose their own from the header.
- **Only in season.** You set the first and last day (November 24 to January 6 by default). The rest of the year the forum is exactly as it would be without the extension: no stylesheet, no script, no queries.

The welcome and the doors only ever show discussions a guest can read, whoever is looking.

## Install

```sh
composer require ernestdefoe/wintertide
```

Then enable it in your admin panel under Extensions. Festoon is installed with it.

## Update

```sh
composer update ernestdefoe/wintertide
php flarum migrate
php flarum cache:clear
```

## Settings

- **First day** and **last day** of the season (MM-DD), in the forum's time zone (Festoon's, unless you set one here).
- **Default look**, with a preview of each.
- **Parts**: the welcome, the band, the advent calendar and the look switcher, each on or off.
- **Advent tips**: your own, one a line, or the built-in ones.

With [fof/discussion-views](https://github.com/FriendsOfFlarum/discussion-views) enabled, the doors go to the most-viewed discussions instead of the most-replied.

## Links

- [Support](https://ernestdefoe.online)
- [Packagist](https://packagist.org/packages/ernestdefoe/wintertide)

MIT licensed.
