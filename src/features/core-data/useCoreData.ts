import { useContext } from 'react';
import { CoreDataContext } from './core-data-context';

export function useCoreData() {
  const context = useContext(CoreDataContext);

  if (!context) {
    throw new Error('useCoreData must be used inside a CoreDataProvider.');
  }

  return context;
}
