import { createEngineClient } from 'chess-engine'
import EngineWorker from 'chess-engine/worker?worker'

// One worker for the whole app, so the computer thinks off the main thread.
export const engine = createEngineClient(() => new EngineWorker())
export { LEVELS, type Level } from 'chess-engine'
