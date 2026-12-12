import { npm } from "npm-stats-api";
import chalk from "chalk";
import args from "./args.js";
import json2table from "./json2table.js";
import {
  showHelp,
  getStartDate,
  getEndDate,
  compare,
  getMonthlyRanges,
  toErrorMessage,
} from "./utils.js";

/**
 * fetch daily downloads of a module via the npm "range" API
 * (npm-stats-api only supports the "point" API)
 *
 * @param  {String} mod - module name
 * @param  {String} start - 'yyyy-MM-dd'
 * @param  {String} end - 'yyyy-MM-dd'
 * @return {Promise<Array<{day: String, downloads: Number}>>}
 */
const fetchDailyDownloads = async (mod, start, end) => {
  const res = await fetch(
    `https://api.npmjs.org/downloads/range/${start}:${end}/${mod}`,
    { signal: AbortSignal.timeout(10 * 1000) },
  );
  const text = await res.text();
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    throw new SyntaxError(text.trim() || `HTTP ${res.status}`);
  }
  if (!res.ok || body.error) {
    throw new Error(body.error ?? `HTTP ${res.status}`);
  }
  return body.downloads;
};

/**
 * show this year's downloads per month
 * (rows: months, columns: modules)
 *
 * @param  {Array<String>} modules - module names
 * @param  {Boolean} withTotal - append the total row (and column for 2+ modules)
 * @return {Promise<void>}
 */
const showMonthlyStats = async (modules, withTotal) => {
  const ranges = getMonthlyRanges();
  const start = ranges[0].start;
  const end = ranges[ranges.length - 1].end;
  const showTotalColumn = withTotal && modules.length > 1;

  // results[moduleIndex] = { "yyyy-MM": Number } | { error: String }
  const results = await Promise.all(
    modules.map((mod) =>
      fetchDailyDownloads(mod, start, end).then(
        (days) => {
          const counts = {};
          for (const { day, downloads } of days) {
            const month = day.slice(0, 7);
            counts[month] = (counts[month] ?? 0) + downloads;
          }
          return counts;
        },
        (err) => ({ error: toErrorMessage(err) }),
      ),
    ),
  );

  const countOf = (result, month) =>
    result.error ? null : (result[month] ?? 0);

  const rows = ranges.map(({ month }) => {
    const row = { month };
    let total = 0;
    modules.forEach((mod, j) => {
      const count = countOf(results[j], month);
      row[mod] = count ?? chalk.red.bold(results[j].error);
      total += count ?? 0;
    });
    if (showTotalColumn) {
      row.Total = total;
    }
    return row;
  });

  if (withTotal) {
    const row = { month: chalk.green.bold("Total") };
    let total = 0;
    modules.forEach((mod, j) => {
      if (results[j].error) {
        row[mod] = chalk.red.bold("-");
        return;
      }
      const sum = ranges.reduce(
        (acc, r) => acc + countOf(results[j], r.month),
        0,
      );
      row[mod] = chalk.green.bold(sum);
      total += sum;
    });
    if (showTotalColumn) {
      row.Total = chalk.green.bold(total);
    }
    rows.push(row);
  }

  json2table(rows).show();
};

/**
 * show stats about modules
 * (this is the main function)
 *
 * @param  void
 * @return void
 */
export default () => {
  if (args.b || args.monthly) {
    if (args._.length === 0) {
      showHelp("Please enter the module names at least one. \n");
    }
    // "month" is used as the first column name
    const modules = [...new Set(args._.map(String))];
    if (modules.includes("month")) {
      showHelp('The module "month" cannot be used with -b option. \n');
    }
    return showMonthlyStats(modules, args.T || args.total);
  }

  // set start date
  const start = getStartDate(args);
  const end = getEndDate(args);
  const stats = [];
  let total = 0;

  // start date > end date
  if (new Date(start).getTime() > new Date(end).getTime()) {
    showHelp("The start date is specified to be later than the end date. \n");
  }

  for (const mod of args._) {
    npm
      .stat(mod, start, end)
      .then(({ body: stat }) => {
        stats.push({
          package: mod,
          start: start,
          end: end,
          downloads: stat.downloads,
        });
        total += stat.downloads;
      })
      .catch((err) => {
        stats.push({
          package: mod,
          start: start,
          end: end,
          downloads: chalk.red.bold(toErrorMessage(err)),
        });
      })
      .finally(() => {
        if (args._.length === stats.length) {
          // sort by downloads number
          stats.sort(compare);
          if (args.T || args.total) {
            stats.push({
              package: chalk.green.bold("Total"),
              start: chalk.green.bold(start),
              end: chalk.green.bold(end),
              downloads: chalk.green.bold(total),
            });
          }
          // Formatted and displayed in table format
          const ret = json2table(stats);
          ret.show();
        }
      });
  }
};
