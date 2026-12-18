// A typecheck guard, not a runtime file: `pnpm typecheck` fails if ErrorState starts to allow an error with no fix.
import { ErrorState } from "@/registry/blocks/error-state"

export const withFix = <ErrorState title="Couldn't load" description="Retry to load it again." action={<button>Retry</button>} />

// @ts-expect-error An error state needs its fix action.
export const noAction = <ErrorState title="Couldn't load" description="No fix given." />

// @ts-expect-error A null action is no fix.
export const nullAction = <ErrorState title="Couldn't load" description="No fix given." action={null} />
