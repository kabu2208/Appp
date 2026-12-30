import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

import { getDatabase, getDatabaseSchemaVersion, SCHEMA_VERSION } from '@/db';

type DatabaseContextValue = {
  isReady: boolean;
  schemaVersion: number;
  error: Error | null;
};

const DatabaseContext = createContext<DatabaseContextValue>({
  isReady: false,
  schemaVersion: SCHEMA_VERSION,
  error: null,
});

export function DatabaseProvider({ children }: { children: React.ReactNode }) {
  const [isReady, setIsReady] = useState(false);
  const [schemaVersion, setSchemaVersion] = useState(SCHEMA_VERSION);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        await getDatabase();
        const version = await getDatabaseSchemaVersion();
        if (active) {
          setSchemaVersion(version);
          setIsReady(true);
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err : new Error(String(err)));
        }
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const value = useMemo<DatabaseContextValue>(
    () => ({ isReady, schemaVersion, error }),
    [isReady, schemaVersion, error]
  );

  return <DatabaseContext.Provider value={value}>{children}</DatabaseContext.Provider>;
}

export function useDatabaseStatus(): DatabaseContextValue {
  return useContext(DatabaseContext);
}
