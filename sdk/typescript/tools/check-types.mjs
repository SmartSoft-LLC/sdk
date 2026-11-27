import { readFile } from 'node:fs/promises';
import ts from 'typescript';
import { resolve } from 'node:path';

const target = process.argv[2] ? resolve(process.argv[2]) : new URL('../src/types.ts', import.meta.url);
const source = await readFile(target, 'utf8');
const file = ts.createSourceFile('types.ts', source, ts.ScriptTarget.Latest, true);
for (const statement of file.statements) {
  if (!ts.isInterfaceDeclaration(statement) && !ts.isTypeAliasDeclaration(statement)) {
    throw new Error('src/types.ts must contain only type aliases and interfaces.');
  }
}
