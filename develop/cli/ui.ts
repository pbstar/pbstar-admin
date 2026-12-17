import chalk from "chalk";

export const banner = (text: string) => console.log(chalk.bold.cyan(text));
export const ok = (text: string) => console.log(chalk.green("✔"), text);
export const warn = (text: string) => console.warn(chalk.yellow("⚠"), text);
export const fail = (text: string) => console.error(chalk.red("✖"), text);
