import { createContext, useContext } from 'react';
import { saveStore } from './store.js';
export const StoreContext = createContext(null);
export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('Store not ready');
  const update = async (mutator) => {
    const next = typeof mutator === 'function' ? mutator(ctx.store) : { ...ctx.store, ...mutator };
    await saveStore(next);
    ctx.setStore(next);
    return next;
  };
  return { ...ctx, update };
}
