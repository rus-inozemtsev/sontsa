/**
 * @see https://react.dev/reference/react/useSyncExternalStore
 */
import { useSyncExternalStore } from "react";

/** Value that lives outside the components. */
export type Store<Value> = {
  get: () => Value;
  set: (next: Value) => void;
  subscribe: (listener: () => void) => () => void;
};

/**
 * Creates a value that lives outside the components.
 *
 * - get — returns the value
 * - set — replaces the value and runs the callbacks
 * - subscribe — adds a callback and returns the function that removes it
 */
export function createStore<Value>(initial: Value): Store<Value> {
  let value = initial;
  const listeners = new Set<() => void>();
  return {
    get: () => value,
    set(next) {
      value = next;
      for (const listener of listeners) {
        listener();
      }
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

/** Returns the value of a store and updates the component when it changes. */
export function useStore<Value>({ get, subscribe }: Store<Value>) {
  return useSyncExternalStore(subscribe, get, get);
}
