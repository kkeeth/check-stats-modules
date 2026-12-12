import { jest } from "@jest/globals";
import chalk from "chalk";
import { addDays, addMonths, format, isLeapYear } from "date-fns";
import {
  getStartDate,
  getEndDate,
  compare,
  isMonthName,
  getMonthBounds,
  getMonthlyRanges,
  toErrorMessage,
} from "../lib/utils.js";

const FORMAT_DATE = "yyyy-MM-dd";
const today = format(new Date(), FORMAT_DATE);
const yesterday = format(addDays(new Date(), -1), FORMAT_DATE);
const oneMonthAgo = format(addMonths(new Date(), -1), FORMAT_DATE);

const errorMessages = {
  dateFormatError: chalk.yellow.bold("Please enter the date correctly. \n"),
  moduleNameNull: chalk.yellow.bold(
    "Please enter the module names at least one. \n",
  ),
  notSpecifiedOption: chalk.yellow.bold(
    "Please enter the start date. \nBecause when using -s option, then start date is required. \n",
  ),
  startLaterThanEnd: chalk.yellow.bold(
    "The start date is specified to be later than the end date. \n",
  ),
  invalidMonth: chalk.yellow.bold("Please enter the Month correctly. \n"),
  invalidType: chalk.red.bold(
    "Unexpected error: Something went wrong. Please report this issue.\n",
  ),
};
const helpMessage = `run "csm --help" for usage information`;

const mockConsoleError = jest
  .spyOn(console, "error")
  .mockImplementation(() => {});
const mockExit = jest.spyOn(process, "exit").mockImplementation(() => {
  throw new Error("process.exit called");
});

afterAll(() => {
  mockConsoleError.mockRestore();
  mockExit.mockRestore();
});

// As these options are only processing of external libraries, check only one
// 'week', 'month', 'year'
describe("-m option tests", () => {
  test.concurrent("check start date when -m option", () => {
    const argsStub = {
      s: false,
      e: false,
      m: true,
      y: false,
      t: false,
      w: false,
      _: ["check-stats-modules"],
    };

    const actual = getStartDate(argsStub);

    expect(typeof actual).toBe("string");
    expect(actual.length).toBe(10);
    expect(actual).toBe(oneMonthAgo);
  });
});

describe("-t option tests", () => {
  test.concurrent("check start date when -t option", () => {
    const argsStub = {
      s: false,
      e: false,
      m: false,
      y: false,
      t: true,
      w: false,
      _: ["check-stats-modules"],
    };
    const actual = getStartDate(argsStub);

    expect(typeof actual).toBe("string");
    expect(actual.length).toBe(10);
    expect(actual.split("-")[1]).toBe("01");
    expect(actual.split("-")[2]).toBe("01");
  });

  test.concurrent("check end date when -t option", () => {
    const argsStub = {
      s: false,
      e: false,
      m: false,
      y: false,
      t: true,
      w: false,
      _: ["check-stats-modules"],
    };
    const actual = getEndDate(argsStub);

    expect(typeof actual).toBe("string");
    expect(actual.length).toBe(10);
    expect(actual).toBe(yesterday);
  });
});

describe("-y option tests", () => {
  test.concurrent("check end date when -y option", () => {
    const argsStub = {
      s: false,
      e: false,
      m: false,
      y: true,
      t: true,
      w: false,
      _: ["check-stats-modules"],
    };
    const actual = getEndDate(argsStub);

    expect(typeof actual).toBe("string");
    expect(actual.length).toBe(10);
    expect(actual).toBe(yesterday);
  });
});

describe("-s option tests", () => {
  test.concurrent("check start date when specify correct date with -s option", () => {
    const argsStub = {
      s: "2018-05-03",
      e: false,
      m: false,
      y: false,
      t: false,
      w: false,
      _: ["check-stats-modules"],
    };
    const actual = getStartDate(argsStub);

    expect(typeof actual).toBe("string");
    expect(actual.length).toBe(10);
    expect(actual).toBe(argsStub.s);
  });

  test.concurrent("check start date when specify empty string with -s option", () => {
    const argsStub = {
      s: "",
      e: false,
      m: false,
      y: false,
      t: false,
      w: false,
      _: ["check-stats-modules"],
    };
    const actual = getStartDate(argsStub);

    expect(typeof actual).toBe("string");
    expect(actual.length).toBe(10);
    expect(actual).toBe(yesterday);
  });

  test.concurrent("check start date when specify incorrect date with -s option", () => {
    const argsStub = {
      s: "2018-",
      e: false,
      m: false,
      y: false,
      t: false,
      w: false,
      _: ["check-stats-modules"],
    };

    expect(() => getStartDate(argsStub)).toThrow("process.exit called");
    expect(mockConsoleError).toHaveBeenCalledWith(
      errorMessages.dateFormatError + helpMessage,
    );
    expect(mockExit).toHaveBeenCalledWith(1);
  });

  test.concurrent("check start date when specify not exist date with -s option", () => {
    const argsStub = {
      s: "2018-15-89",
      e: false,
      m: false,
      y: false,
      t: false,
      w: false,
      _: ["check-stats-modules"],
    };

    expect(() => getStartDate(argsStub)).toThrow("process.exit called");
    expect(mockConsoleError).toHaveBeenCalledWith(
      errorMessages.dateFormatError + helpMessage,
    );
    expect(mockExit).toHaveBeenCalledWith(1);
  });

  test.concurrent("check start date when specify symbols with -s option", () => {
    const argsStub = {
      s: '!"#$%&()',
      e: false,
      m: false,
      y: false,
      t: false,
      w: false,
      _: ["check-stats-modules"],
    };

    expect(() => getStartDate(argsStub)).toThrow("process.exit called");
    expect(mockConsoleError).toHaveBeenCalledWith(
      errorMessages.dateFormatError + helpMessage,
    );
    expect(mockExit).toHaveBeenCalledWith(1);
  });

  test.concurrent("check start date when specify with no options", () => {
    const argsStub = {
      s: false,
      e: false,
      m: false,
      y: false,
      t: false,
      w: false,
      _: ["check-stats-modules"],
    };
    const actual = getStartDate(argsStub);

    expect(typeof actual).toBe("string");
    expect(actual.length).toBe(10);
    expect(actual).toBe(yesterday);
  });
});

describe("-s and -e option tests", () => {
  test.concurrent("check end date when specify correct date with -s and -e option", () => {
    const argsStub = {
      s: "2018-05-03",
      e: "2019-12-08",
      m: false,
      y: false,
      t: false,
      w: false,
      _: ["check-stats-modules"],
    };
    const actual = getEndDate(argsStub);

    expect(typeof actual).toBe("string");
    expect(actual.length).toBe(10);
    expect(actual).toBe(argsStub.e);
  });

  test.concurrent("check end date when specify correct date with -s option, but specify empty string with -e option", () => {
    const argsStub = {
      s: "2018-05-03",
      e: "",
      m: false,
      y: false,
      t: false,
      w: false,
      _: ["check-stats-modules"],
    };
    const actual = getEndDate(argsStub);

    expect(typeof actual).toBe("string");
    expect(actual.length).toBe(10);
    expect(actual).toBe(today);
  });

  test.concurrent("check start date when specify correct date with -s option, but specify incorrect date with -e option", () => {
    const argsStub = {
      s: "2018-05-03",
      e: "2019-",
      m: false,
      y: false,
      t: false,
      w: false,
      _: ["check-stats-modules"],
    };

    expect(() => getEndDate(argsStub)).toThrow("process.exit called");
    expect(mockConsoleError).toHaveBeenCalledWith(
      errorMessages.dateFormatError + helpMessage,
    );
    expect(mockExit).toHaveBeenCalledWith(1);
  });

  test.concurrent("check start date when specify correct date with -s option, but specify not exist date with -e option", () => {
    const argsStub = {
      s: "2018-05-03",
      e: "2019-15-89",
      m: false,
      y: false,
      t: false,
      w: false,
      _: ["check-stats-modules"],
    };

    expect(() => getEndDate(argsStub)).toThrow("process.exit called");
    expect(mockConsoleError).toHaveBeenCalledWith(
      errorMessages.dateFormatError + helpMessage,
    );
    expect(mockExit).toHaveBeenCalledWith(1);
  });

  test.concurrent("check start date when does not specify -s option and specify correct date with -e option", () => {
    const argsStub = {
      s: false,
      e: "2019-12-08",
      m: false,
      y: false,
      t: false,
      w: false,
      _: ["check-stats-modules"],
    };

    expect(() => getEndDate(argsStub)).toThrow("process.exit called");
    expect(mockConsoleError).toHaveBeenCalledWith(
      errorMessages.dateFormatError + helpMessage,
    );
    expect(mockExit).toHaveBeenCalledWith(1);
  });

  test.concurrent("check start date when specify correct date with -s option, but specify symbols with -e option", () => {
    const argsStub = {
      s: "2018-05-03",
      e: '!"#$%&()',
      m: false,
      y: false,
      t: false,
      w: false,
      _: ["check-stats-modules"],
    };

    expect(() => getEndDate(argsStub)).toThrow("process.exit called");
    expect(mockConsoleError).toHaveBeenCalledWith(
      errorMessages.dateFormatError + helpMessage,
    );
    expect(mockExit).toHaveBeenCalledWith(1);
  });
});

describe("other test cases", () => {
  test.concurrent("check when module name is not specified", () => {
    const argsStub = {
      s: "2019-08-30",
      e: false,
      m: false,
      y: false,
      t: false,
      w: false,
      _: [],
    };

    expect(() => getStartDate(argsStub)).toThrow("process.exit called");
    expect(mockConsoleError).toHaveBeenCalledWith(
      errorMessages.dateFormatError + helpMessage,
    );
    expect(mockExit).toHaveBeenCalledWith(1);
  });
});

describe("compare function tests", () => {
  test.concurrent("check return value is 1 when the downloads of the first argument is greater than that of the second", () => {
    const arg1 = {
      downloads: 25,
      start: "2020-08-20",
      end: "2020-09-20",
      package: "check-stats-modules",
    };
    const arg2 = {
      downloads: 150,
      start: "2020-08-20",
      end: "2020-09-20",
      package: "riot-barcode",
    };

    const expected = 1;
    const actual = compare(arg1, arg2);

    expect(expected).toBe(actual);
  });

  test.concurrent("check return value is -1 when the downloads of the first argument is less than that of the second", () => {
    const arg1 = {
      downloads: 150,
      start: "2020-08-20",
      end: "2020-09-20",
      package: "riot-barcode",
    };
    const arg2 = {
      downloads: 25,
      start: "2020-08-20",
      end: "2020-09-20",
      package: "check-stats-modules",
    };

    const expected = -1;
    const actual = compare(arg1, arg2);

    expect(expected).toBe(actual);
  });
});

describe("isMonthName function tests", () => {
  test.concurrent("check that true is returned when the -M option is specified", () => {
    let argsStub = "January";
    let actual = isMonthName(argsStub);
    expect(actual).toBe(true);

    argsStub = "jan";
    actual = isMonthName(argsStub);
    expect(actual).toBe(true);

    argsStub = "Feb";
    actual = isMonthName(argsStub);
    expect(actual).toBe(true);

    argsStub = "DeCemBEr";
    actual = isMonthName(argsStub);
    expect(actual).toBe(true);
  });

  test.concurrent("check that false is returned when the -M option is specified but the argument is not a month name", () => {
    let argsStub = "Januar";
    let actual = isMonthName(argsStub);
    expect(actual).toBe(false);

    argsStub = "xyz";
    actual = isMonthName(argsStub);
    expect(actual).toBe(false);

    argsStub = true;
    actual = isMonthName(argsStub);
    expect(actual).toBe(false);

    argsStub = "";
    actual = isMonthName(argsStub);
    expect(actual).toBe(false);
  });
});

describe("getMonthBounds function tests", () => {
  test.concurrent("check that the start and end dates of the month are returned when the -M option is specified", () => {
    let argsStub1 = "January";
    let argsStub2 = "start";
    let actual = getMonthBounds(argsStub1, argsStub2);
    expect(actual).toBe(`${new Date().getFullYear()}-01-01`);

    argsStub1 = "Feb";
    argsStub2 = "end";
    actual = getMonthBounds(argsStub1, argsStub2);
    const tmpDate = new Date();
    expect(actual).toBe(
      `${tmpDate.getFullYear()}-02-${isLeapYear(tmpDate) ? 29 : 28}`,
    );

    argsStub1 = "DeCemBEr";
    argsStub2 = "end";
    actual = getMonthBounds(argsStub1, argsStub2);
    expect(actual).toBe(`${new Date().getFullYear()}-12-31`);
  });

  test.concurrent("check the error message is returned when the -M option is specified but the argument is not a month name", () => {
    let monthStr = "Januar";
    let type = "start";
    expect(() => getMonthBounds(monthStr, type)).toThrow("process.exit called");
    expect(mockConsoleError).toHaveBeenCalledWith(
      errorMessages.invalidMonth + helpMessage,
    );
    expect(mockExit).toHaveBeenCalledWith(1);

    monthStr = "xyz";
    type = "end";
    expect(() => getMonthBounds(monthStr, type)).toThrow("process.exit called");
    expect(mockConsoleError).toHaveBeenCalledWith(
      errorMessages.invalidMonth + helpMessage,
    );
    expect(mockExit).toHaveBeenCalledWith(1);

    monthStr = true;
    type = "start";
    expect(() => getMonthBounds(monthStr, type)).toThrow("process.exit called");
    expect(mockConsoleError).toHaveBeenCalledWith(
      errorMessages.invalidMonth + helpMessage,
    );
    expect(mockExit).toHaveBeenCalledWith(1);

    monthStr = "";
    type = "end";
    expect(() => getMonthBounds(monthStr, type)).toThrow("process.exit called");
    expect(mockConsoleError).toHaveBeenCalledWith(
      errorMessages.invalidMonth + helpMessage,
    );
    expect(mockExit).toHaveBeenCalledWith(1);

    monthStr = "AUgust";
    type = "xyz";
    expect(() => getMonthBounds(monthStr, type)).toThrow("process.exit called");
    expect(mockConsoleError).toHaveBeenCalledWith(errorMessages.invalidType);
    expect(mockExit).toHaveBeenCalledWith(1);

    monthStr = "June";
    type = false;
    expect(() => getMonthBounds(monthStr, type)).toThrow("process.exit called");
    expect(mockConsoleError).toHaveBeenCalledWith(errorMessages.invalidType);
    expect(mockExit).toHaveBeenCalledWith(1);

    monthStr = "NOVember";
    type = undefined;
    expect(() => getMonthBounds(monthStr, type)).toThrow("process.exit called");
    expect(mockConsoleError).toHaveBeenCalledWith(errorMessages.invalidType);
    expect(mockExit).toHaveBeenCalledWith(1);

    monthStr = "NOVember";
    type = "";
    expect(() => getMonthBounds(monthStr, type)).toThrow("process.exit called");
    expect(mockConsoleError).toHaveBeenCalledWith(errorMessages.invalidType);
    expect(mockExit).toHaveBeenCalledWith(1);
  });
});

describe("getMonthlyRanges function tests", () => {
  test.concurrent("returns only January when today is in January", () => {
    expect(getMonthlyRanges(new Date(2026, 0, 15))).toEqual([
      { month: "2026-01", start: "2026-01-01", end: "2026-01-15" },
    ]);
  });

  test.concurrent("returns January to the current month", () => {
    expect(getMonthlyRanges(new Date(2024, 2, 10))).toEqual([
      { month: "2024-01", start: "2024-01-01", end: "2024-01-31" },
      { month: "2024-02", start: "2024-02-01", end: "2024-02-29" },
      { month: "2024-03", start: "2024-03-01", end: "2024-03-10" },
    ]);
  });

  test.concurrent("returns 12 months in December", () => {
    const actual = getMonthlyRanges(new Date(2026, 11, 31));

    expect(actual.length).toBe(12);
    expect(actual[1]).toEqual({
      month: "2026-02",
      start: "2026-02-01",
      end: "2026-02-28",
    });
    expect(actual[11]).toEqual({
      month: "2026-12",
      start: "2026-12-01",
      end: "2026-12-31",
    });
  });

  test.concurrent("defaults to the current date", () => {
    const actual = getMonthlyRanges();

    expect(actual.length).toBe(new Date().getMonth() + 1);
    expect(actual[0].start).toBe(`${new Date().getFullYear()}-01-01`);
  });
});

describe("toErrorMessage function tests", () => {
  test.concurrent("returns the error of npm API response body", () => {
    const err = { body: { error: "package foo not found" } };

    expect(toErrorMessage(err)).toBe("package foo not found");
  });

  test.concurrent("returns a readable message for non-JSON response", () => {
    let err;
    try {
      JSON.parse("error code: 1015");
    } catch (e) {
      err = e;
    }

    expect(toErrorMessage(err)).toBe(
      "invalid response from npm API (possibly rate limited)",
    );
  });

  test.concurrent("returns the message of other errors", () => {
    expect(toErrorMessage(new Error("timeout"))).toBe("timeout");
  });

  test.concurrent("returns a fallback message for unknown values", () => {
    expect(toErrorMessage(undefined)).toBe("unknown error");
    expect(toErrorMessage({})).toBe("unknown error");
  });
});
