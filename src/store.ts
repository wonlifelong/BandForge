import {create} from 'zustand'
import {initial,type State} from './model'
type WorkspaceStore={state:State;setState:(next:State|((previous:State)=>State))=>void}
export const useWorkspace=create<WorkspaceStore>(set=>({
 state:initial,
 setState:next=>set(s=>({state:typeof next==='function'?next(s.state):next}))
}))
