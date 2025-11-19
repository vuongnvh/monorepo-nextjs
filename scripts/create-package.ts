#!/usr/bin/env bun
import { mkdirSync, writeFileSync, existsSync } from 'fs'
import { join } from 'path'

const pkgName = Bun.argv[2]
if (!pkgName) {
  console.error('❌ Missing package name. Usage: bun run create:pkg <name>')
  process.exit(1)
}

const org = 'jump' // 👉 đổi thành namespace của bạn
const pkgDir = join('packages', pkgName)

if (existsSync(pkgDir)) {
  console.error(`⚠️ Package "${pkgName}" already exists.`)
  process.exit(1)
}

// 🏗️ Tạo thư mục
mkdirSync(pkgDir, { recursive: true })
mkdirSync(join(pkgDir, 'src'))

// 📦 package.json
const pkgJson = {
  name: `@${org}/${pkgName}`,
  version: '0.0.1',
  type: 'module',
  main: 'dist/index.js',
  types: 'dist/index.d.ts',
  scripts: {
    build: 'tsup',
    dev: 'tsup --watch',
  },
}

writeFileSync(join(pkgDir, 'package.json'), JSON.stringify(pkgJson, null, 2))

// 🧠 tsconfig.json
const tsconfig = {
  extends: '@jump/tsconfig/base.json',
  include: ['src'],
  compilerOptions: {
    outDir: 'dist',
    declaration: true,
  },
}

const eslintConfig = `import { config } from "@jump/eslint-config/typescript-internal";

/** @type {import("eslint").Linter.Config} */
export default config;
`

writeFileSync(join(pkgDir, 'tsconfig.json'), JSON.stringify(tsconfig, null, 2))

writeFileSync(join(pkgDir, 'eslint.config.mjs'), eslintConfig)

// 🧩 index.ts
writeFileSync(
  join(pkgDir, 'src', 'index.ts'),
  `export const ${pkgName.replace(/[- ]+/g, '_')} = () => "Hello from ${pkgName}";\n`
)

console.log(`✅ Created internal package: @${org}/${pkgName}`)
