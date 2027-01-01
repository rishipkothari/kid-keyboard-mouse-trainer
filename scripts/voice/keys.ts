// Prints every voice clip the app needs as JSON, [{ key, text }], for scripts/voice/generate.py.
import { allPrompts } from '../../src/voice/prompts.ts'

process.stdout.write(JSON.stringify(allPrompts(), null, 2) + '\n')
