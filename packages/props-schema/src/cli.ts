import path from "node:path"
import { writePropsSchemaModule } from "./generate.js"
import {
  scanPropsToSchemaExports,
  writeScannedPropsSchemas,
} from "./scan.js"

function printHelp(): void {
  console.log(`Usage:
  jfs-props-schema scan --input <dir> [--output <dir>]
  jfs-props-schema generate --input <file> --interface <Name> --out <file>

Commands:
  scan       Scan a library source directory for propsToSchema(...) exports
  generate   One-off: TS interface file → a generated module (tooling/debug)

Options (scan):
  --input, -i    Source directory (component library root)
  --output, -o   Optional artifact directory for *.propsSchema.json
  --exclude      Comma-separated extra prop names to skip

Options (generate):
  --input, -i       TypeScript file that exports the props interface
  --interface, -n   Exported interface / type alias name
  --out, -o         Output .ts module path
  --title           Optional JSON Schema title
  --exclude         Comma-separated extra prop names to skip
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
  if (rest.includes("--help") || rest.includes("-h")) {
    printHelp()
    return
  }

  const excludeRaw = readFlag(rest, ["--exclude"])
  const excludeProps = excludeRaw
    ? excludeRaw.split(",").map((part) => part.trim()).filter(Boolean)
    : undefined

  if (command === "scan") {
    const input = readFlag(rest, ["--input", "-i"])
    const output = readFlag(rest, ["--output", "-o"])
    if (!input) throw new Error("scan requires --input <dir>")
    const hits = scanPropsToSchemaExports(path.resolve(input), { excludeProps })
    if (output) {
      writeScannedPropsSchemas(hits, path.resolve(output))
      console.log(
        `Scanned ${hits.length} export(s); wrote artifacts → ${path.resolve(output)}`,
      )
    } else {
      for (const hit of hits) {
        console.log(
          `${hit.exportName} ← ${hit.interfaceName} (${Object.keys(hit.schema.properties).length} props) @ ${hit.filePath}`,
        )
      }
      console.log(`Scanned ${hits.length} propsToSchema export(s)`)
    }
    return
  }

  if (command === "generate") {
    const input = readFlag(rest, ["--input", "-i"])
    const interfaceName = readFlag(rest, ["--interface", "-n"])
    const outFile = readFlag(rest, ["--out", "-o"])
    const title = readFlag(rest, ["--title"])
    if (!input || !interfaceName || !outFile) {
      throw new Error("generate requires --input, --interface, and --out")
    }
    const schema = writePropsSchemaModule({
      input: path.resolve(input),
      interfaceName,
      outFile: path.resolve(outFile),
      title,
      excludeProps,
    })
    console.log(
      `Wrote propsSchema (${Object.keys(schema.properties).length} props) → ${path.resolve(outFile)}`,
    )
    return
  }

  throw new Error(`Unknown command "${command}". Use "scan" or "generate".`)
}
