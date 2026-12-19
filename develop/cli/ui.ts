import chalk from "chalk";

export const accent = chalk.cyan;
export const dim = chalk.dim;
export const theme = {
  prefix: { idle: accent("?") },
  style: { answer: accent, keysHelpTip: () => dim("↑↓ 移动   Enter 确认") },
};

export const banner = (text: string) =>
  console.log(`${accent("PbstarAdmin")}  ${dim("/")}  ${chalk.bold(text)}\n`);
export const ok = (text: string) => console.log(chalk.green("✔"), text);
export const info = (text: string) => console.log(accent("›"), text);
export const warn = (text: string) => console.warn(chalk.yellow("⚠"), text);
export const fail = (text: string) => console.error(chalk.red("✖"), text);
export const row = (name: string, detail: string) =>
  ok(`${name.padEnd(12)}  ${dim(detail)}`);
