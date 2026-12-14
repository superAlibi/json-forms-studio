import path from "node:path"
import { writePropsSchemaModule } from "./generate.js"

function printHelp(): void {
  console.log(`Usage: jfs-props-schema generate --input <file> --interface <Name> --out <file> [options]

Options:
  --input, -i       TypeScript file that exports the props interface
  --interface, -n   Exported interface / type alias name
  --out, -o         Output .ts module path (exports propsSchema)
  --title           Optional JSON Schema title
  --exclude         Comma-separated extra prop names to skip
  --help, -h        Show this help
`)
}

function readFlag(args: string[], names: string[]): string | undefined {
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i]
    if (!names.includes(arg)) continue
    const next = args[i + 1]
    if (!next || next.startsWith("-")) {
      throw new Error(`Missing value for ${arg}`)
    }
    return next
  }
  return undefined
}

/**
 * CLI entry used by `jfs-props-schema` bin and by package build scripts.
 */
export async function runCli(argv: string[]): Promise<void> {
  const [command, ...rest] = argv
  if (!command || command === "--help" || command === "-h") {
    printHelp()
    return
  }
  if (command !== "generate") {
    throw new Error(`Unknown command "${command}". Use "generate".`)
  }
  if (rest.includes("--help") || rest.includes("-h")) {
    printHelp()
    return
  }

  const input = readFlag(rest, ["--input", "-i"])
  const interfaceName = readFlag(rest, ["--interface", "-n"])
  const outFile = readFlag(rest, ["--out", "-o"])
  const title = readFlag(rest, ["--title"])
  const excludeRaw = readFlag(rest, ["--exclude"])

  if (!input || !interfaceName || !outFile) {
    throw new Error("generate requires --input, --interface, and --out")
  }

  const schema = writePropsSchemaModule({
    input: path.resolve(input),
    interfaceName,
    outFile: path.resolve(outFile),
    title,
    excludeProps: excludeRaw
      ? excludeRaw.split(",").map((part) => part.trim()).filter(Boolean)
      : undefined,
  })

  console.log(
    `Wrote propsSchema (${Object.keys(schema.properties).length} props) → ${path.resolve(outFile)}`,
  )
}
