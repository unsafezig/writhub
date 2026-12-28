import { createContext, type ReactNode, useCallback, useContext, useEffect, useState } from "react";

import { getMe, type GetMeOutput } from "@/lib/api.gen";

type MeState = { me: GetMeOutput | null; failed: boolean; reload: () => Promise<void> };

const MeContext = createContext<MeState>({ me: null, failed: false, reload: async () => {} });

/** Who is signed in: their profile, roles and publisher standing, as the service reports them. */
export function MeProvider({ signedIn, children }: { signedIn: boolean; children: ReactNode }) {
  const [me, setMe] = useState<GetMeOutput | null>(null);
  const [failed, setFailed] = useState(false);

  const reload = useCallback(async () => {
    try {
      setMe(await getMe());
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    if (signedIn) void reload();
    else setMe(null);
  }, [signedIn, reload]);

  return <MeContext.Provider value={{ me, failed, reload }}>{children}</MeContext.Provider>;
}

export function useMe(): MeState {
  return useContext(MeContext);
}
