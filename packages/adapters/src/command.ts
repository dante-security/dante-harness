export type CommandResult = { code: number; stdout: string }

export type CommandRunner = (
  argv: string[],
  timeoutMs: number,
  cwd?: string,
) => Promise<CommandResult>
