import { defaultCache } from "@serwist/next/worker";
import type { PrecacheEntry, RuntimeCaching } from "serwist";
import { NetworkOnly, Serwist } from "serwist";

// Diisi otomatis oleh @serwist/next saat build dengan daftar aset Next.js.
declare const self: {
  __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
};

// Respons API milik akun (pesanan, chat, profil) tidak disimpan di cache
// perangkat. Aset statis dan halaman tetap memakai strategi bawaan Serwist
// yang network-first, sehingga konten lama tidak menang atas server.
const runtimeCaching: RuntimeCaching[] = [
  {
    matcher: ({ sameOrigin, url: { pathname } }) =>
      sameOrigin && pathname.startsWith("/api/"),
    handler: new NetworkOnly(),
  },
  ...defaultCache,
];

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: true,
  runtimeCaching,
});

serwist.addEventListeners();
