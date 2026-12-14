import fs from "node:fs"
import path from "node:path"
import ts from "typescript"
import { generatePropsSchema } from "./generate.js"
import type { PropsJsonSchema } from "./types.js"

export type ScannedPropsSchema = {
  /** Absolute path of the source file that contains the export. */
  filePath: string
  /** Exported binding name, e.g. `fileRefProps`. */
  exportName: string
  /** TypeScript interface / type alias name passed to propsToSchema. */
  interfaceName: string
  /** File that declares the interface (may differ when imported). */
  interfaceFilePath: string
  /** Generated JSON Schema. */
  schema: PropsJsonSchema
  /** Character start of the propsToSchema(...) call expression. */
  callStart: number
  /** Character end of the propsToSchema(...) call expression. */
  callEnd: number
}

const SOURCE_EXT = /\.(m|c)?tsx?$/

/**
 * Walk a library source directory and find `export const x = propsToSchema<T>()`
 * (or `propsToSchema({} as T)`) markers. Generates a propsSchema for each.
 */
export function scanPropsToSchemaExports(
  scanDir: string,
  options?: { excludeProps?: string[] },
): ScannedPropsSchema[] {
  const root = path.resolve(scanDir)
  if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()) {
    throw new Error(`props-schema scanDir is not a directory: ${root}`)
  }

  const results: ScannedPropsSchema[] = []
  for (const filePath of listSourceFiles(root)) {
    results.push(...scanFile(filePath, options?.excludeProps))
  }
  return results
}

function listSourceFiles(dir: string): string[] {
  const out: string[] = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === "dist" || entry.name.startsWith(".")) {
      continue
    }
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      out.push(...listSourceFiles(full))
      continue
    }
    if (SOURCE_EXT.test(entry.name) && !entry.name.endsWith(".d.ts") && !entry.name.endsWith(".test.ts")) {
      out.push(full)
    }
  }
  return out
}

function scanFile(
  filePath: string,
  excludeProps?: string[],
): ScannedPropsSchema[] {
  const sourceText = fs.readFileSync(filePath, "utf8")
  const sourceFile = ts.createSourceFile(
    filePath,
    sourceText,
    ts.ScriptTarget.Latest,
    true,
    filePath.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  )

  const results: ScannedPropsSchema[] = []

  for (const statement of sourceFile.statements) {
    if (!ts.isVariableStatement(statement)) continue
    const isExport = Boolean(
      ts.getModifiers(statement)?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword),
    )
    if (!isExport) continue

    for (const decl of statement.declarationList.declarations) {
      if (!ts.isIdentifier(decl.name) || !decl.initializer) continue
      const call = unwrapPropsToSchemaCall(decl.initializer)
      if (!call) continue

      const interfaceRef = resolvePropsTypeName(call, sourceFile)
      if (!interfaceRef) {
        throw new Error(
          `propsToSchema in ${filePath} export "${decl.name.text}" needs a type argument ` +
            `(propsToSchema<MyProps>()) or a typed define (propsToSchema({} as MyProps))`,
        )
      }

      const interfaceFilePath = resolveInterfaceFile(
        filePath,
        sourceFile,
        interfaceRef,
      )
      const schema = generatePropsSchema({
        input: interfaceFilePath,
        interfaceName: interfaceRef,
        title: interfaceRef,
        excludeProps,
      })

      results.push({
        filePath,
        exportName: decl.name.text,
        interfaceName: interfaceRef,
        interfaceFilePath,
        schema,
        callStart: call.getStart(sourceFile),
        callEnd: call.getEnd(),
      })
    }
  }

  return results
}

function unwrapPropsToSchemaCall(
  expression: ts.Expression,
): ts.CallExpression | undefined {
  let current: ts.Expression = expression
  while (ts.isAsExpression(current) || ts.isSatisfiesExpression(current)) {
    current = current.expression
  }
  if (!ts.isCallExpression(current)) return undefined
  if (!isPropsToSchemaCallee(current.expression)) return undefined
  return current
}

function isPropsToSchemaCallee(expression: ts.Expression): boolean {
  if (ts.isIdentifier(expression)) return expression.text === "propsToSchema"
  if (ts.isPropertyAccessExpression(expression) && ts.isIdentifier(expression.name)) {
    return expression.name.text === "propsToSchema"
  }
  return false
}

function resolvePropsTypeName(
  call: ts.CallExpression,
  sourceFile: ts.SourceFile,
): string | undefined {
  const typeArg = call.typeArguments?.[0]
  if (typeArg && ts.isTypeReferenceNode(typeArg) && ts.isIdentifier(typeArg.typeName)) {
    return typeArg.typeName.text
  }

  const arg0 = call.arguments[0]
  if (!arg0) return undefined

  if (ts.isAsExpression(arg0) || ts.isSatisfiesExpression(arg0)) {
    const type = arg0.type
    if (ts.isTypeReferenceNode(type) && ts.isIdentifier(type.typeName)) {
      return type.typeName.text
    }
  }

  // propsToSchema(someValue) where someValue is typed elsewhere — unsupported
  void sourceFile
  return undefined
}

function resolveInterfaceFile(
  fromFile: string,
  sourceFile: ts.SourceFile,
  interfaceName: string,
): string {
  for (const statement of sourceFile.statements) {
    if (
      (ts.isInterfaceDeclaration(statement) || ts.isTypeAliasDeclaration(statement)) &&
      statement.name.text === interfaceName
    ) {
      return fromFile
    }
  }

  for (const statement of sourceFile.statements) {
    if (!ts.isImportDeclaration(statement) || !statement.importClause) continue
    const named = statement.importClause.namedBindings
    if (!named || !ts.isNamedImports(named)) continue
    const hit = named.elements.find(
      (el) => (el.propertyName ?? el.name).text === interfaceName || el.name.text === interfaceName,
    )
    if (!hit) continue
    const spec = statement.moduleSpecifier
    if (!ts.isStringLiteral(spec)) continue
    const resolved = resolveImportPath(fromFile, spec.text)
    if (resolved) return resolved
  }

  return fromFile
}

function resolveImportPath(fromFile: string, specifier: string): string | undefined {
  if (!specifier.startsWith(".")) return undefined
  const base = path.resolve(path.dirname(fromFile), specifier)
  const candidates = [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    path.join(base, "index.ts"),
    path.join(base, "index.tsx"),
  ]
  return candidates.find((candidate) => fs.existsSync(candidate) && fs.statSync(candidate).isFile())
}

/** Replace propsToSchema(...) call ranges with the literal schema object. */
export function applyPropsSchemaTransforms(
  sourceText: string,
  hits: ScannedPropsSchema[],
): string {
  const ordered = [...hits].sort((a, b) => b.callStart - a.callStart)
  let next = sourceText
  for (const hit of ordered) {
    const literal = `${JSON.stringify(hit.schema)} as const`
    next = next.slice(0, hit.callStart) + literal + next.slice(hit.callEnd)
  }
  return next
}

/**
 * Write one JSON Schema file per scanned export under `outputDir`
 * (`<exportName>.propsSchema.json`). Authors still must not re-export these
 * as the public API — they are build artifacts for tooling / debugging.
 */
export function writeScannedPropsSchemas(
  hits: ScannedPropsSchema[],
  outputDir: string,
): void {
  fs.mkdirSync(outputDir, { recursive: true })
  for (const hit of hits) {
    const outFile = path.join(outputDir, `${hit.exportName}.propsSchema.json`)
    fs.writeFileSync(outFile, `${JSON.stringify(hit.schema, null, 2)}\n`, "utf8")
  }
}
