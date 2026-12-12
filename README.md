```
           __                   __                    __            __                                          __            __
  _____   / /_   ___   _____   / /__          _____  / /_  ____ _  / /_   _____          ____ ___   ____   ____/ /  __  __   / /  ___    _____
 / ___/  / __ \ / _ \ / ___/  / //_/ ______  / ___/ / __/ / __ `/ / __/  / ___/ ______  / __ `__ \ / __ \ / __  /  / / / /  / /  / _ \  / ___/
/ /__   / / / //  __// /__   / ,<   /_____/ (__  ) / /_  / /_/ / / /_   (__  ) /_____/ / / / / / // /_/ // /_/ /  / /_/ /  / /  /  __/ (__  )
\___/  /_/ /_/ \___/ \___/  /_/|_|         /____/  \__/  \__,_/  \__/  /____/         /_/ /_/ /_/ \____/ \__,_/   \__,_/  /_/   \___/ /____/
```

[![npm version](https://badge.fury.io/js/check-stats-modules.svg)](https://badge.fury.io/js/check-stats-modules)
[![Build Status](https://travis-ci.org/kkeeth/check-stats-modules.svg?branch=master)](https://travis-ci.org/kkeeth/check-stats-modules)
[![Code Climate](https://codeclimate.com/github/kkeeth/check-stats-modules/badges/gpa.svg)](https://codeclimate.com/github/kkeeth/check-stats-modules)
![node](https://img.shields.io/badge/node-%3E%3D%2018.18.0-brightgreen.svg?style=social)
[![MIT License](http://img.shields.io/badge/license-MIT-blue.svg?style=flat)](LICENSE)

# check-stats-modules

`check-stats-modules (csm)` is a CLI application that obtains the specified npm module's stats. After specifying the module name and period, the number of downloads during that period is acquired and displayed on the terminal.

## Installation

```cmd
$ npm install -g check-stats-modules
```

## Usage (example)

note: If the `-e` option(end date) is not specified, today's date is automatically specified.

- check the stats of one module from yesterday

```cmd
$ csm check-stats-modules

╔═════════════════════╤════════════╤════════════╤═══════════╗
║ package             ║ start      ║ end        ║ downloads ║
╟─────────────────────┼────────────┼────────────┼───────────╢
║ check-stats-modules ║ 2023-11-03 ║ 2023-11-04 ║ 0         ║
╚═════════════════════╧════════════╧════════════╧═══════════╝
```

- check the stats of two modules from 2020-06-01

```cmd
$ csm cmd-ranking check-stats-modules -s 2020-06-01

╔═════════════════════╤════════════╤════════════╤═══════════╗
║ package             ║ start      ║ end        ║ downloads ║
╟─────────────────────┼────────────┼────────────┼───────────╢
║ check-stats-modules ║ 2020-06-01 ║ 2023-11-04 ║ 1249      ║
╟─────────────────────┼────────────┼────────────┼───────────╢
║ cmd-ranking         ║ 2020-06-01 ║ 2023-11-04 ║ 1140      ║
╚═════════════════════╧════════════╧════════════╧═══════════╝
```

- check the stats of two modules from last month

```cmd
$ csm cmd-ranking check-stats-modules -m

╔═════════════════════╤════════════╤════════════╤═══════════╗
║ package             ║ start      ║ end        ║ downloads ║
╟─────────────────────┼────────────┼────────────┼───────────╢
║ check-stats-modules ║ 2023-10-04 ║ 2023-11-04 ║ 223       ║
╟─────────────────────┼────────────┼────────────┼───────────╢
║ cmd-ranking         ║ 2023-10-04 ║ 2023-11-04 ║ 115       ║
╚═════════════════════╧════════════╧════════════╧═══════════╝
```

If you need total count of specified modules, you can use `-T` or `--total` option.

```cmd
$ csm cmd-ranking check-stats-modules -m -T

╔═════════════════════╤════════════╤════════════╤═══════════╗
║ package             ║ start      ║ end        ║ downloads ║
╟─────────────────────┼────────────┼────────────┼───────────╢
║ check-stats-modules ║ 2023-10-23 ║ 2023-11-23 ║ 201       ║
╟─────────────────────┼────────────┼────────────┼───────────╢
║ cmd-ranking         ║ 2023-10-23 ║ 2023-11-23 ║ 18        ║
╟─────────────────────┼────────────┼────────────┼───────────╢
║ Total               ║ 2023-10-23 ║ 2023-11-23 ║ 219       ║
╚═════════════════════╧════════════╧════════════╧═══════════╝
```

If you need this year's downloads per month, you can use `-b` or `--monthly` option.
It shows the downloads from January to this month (this month is counted up to today).
With `-T`, the total row is added (and the total column too, when two or more modules are specified).

```cmd
$ csm cmd-ranking check-stats-modules -b -T

╔═════════╤═════════════════════╤═════════════╤═══════╗
║ month   ║ check-stats-modules ║ cmd-ranking ║ Total ║
╟─────────┼─────────────────────┼─────────────┼───────╢
║ 2026-01 ║ 67                  ║ 8           ║ 75    ║
╟─────────┼─────────────────────┼─────────────┼───────╢
║ 2026-02 ║ 104                 ║ 44          ║ 148   ║
╟─────────┼─────────────────────┼─────────────┼───────╢
║ 2026-03 ║ 86                  ║ 8           ║ 94    ║
╟─────────┼─────────────────────┼─────────────┼───────╢
║ Total   ║ 257                 ║ 60          ║ 317   ║
╚═════════╧═════════════════════╧═════════════╧═══════╝
```

## Options

```
    --version        Show version number                             [boolean]
-s, --start          Specify the start of the period to be counted
-e, --end            Specify the end of the period to be counted
-y, --year           Set "from" 1 year                               [boolean]
-t, --this-year      Set "from" January 1 of this year               [boolean]
-m, --month          Set "from" 1 month                              [boolean]
-M, --specify-month  Set the month to be counted (but only this year)
-w, --week           Set "from" 1 week                               [boolean]
-b, --monthly        Show this year's downloads per month in a table [boolean]
-T, --total          Show the total count of specified modules       [boolean]
-h, --help           Show help                                       [boolean]
```

## License

[MIT](https://github.com/kkeeth/check-stats-modules/LICENSE)

# Others

Please write a new [issues](https://github.com/kkeeth/check-stats-modules/issues)! Please send me [PRs](https://github.com/kkeeth/check-stats-modules/pulls)!
