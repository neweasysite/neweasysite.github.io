// @ts-nocheck
/* Drobne wejścia startowe.
   Nazwy wewnętrzne zostały po minifikacji — logika jest ta sama co w oryginalnej paczce. */
import { api } from "../runtime/api.js";

api.$0 = function $0() {
  return {};
};

api.Y0 = function Y0(e, t, n, i = 30, a = 8, r = 28, s = 0) {
  ((api.zp = i),
    (api.wp = a),
    (api.Pf = r),
    (api.Lf = s),
    (api.oe = Math.max(160, Math.round(e))),
    (api.de = Math.max(120, Math.round(t))),
    (api.xi = n));
};

/* v1.6.0: polska typografia przy łamaniu linii (dymki, dialogi, notatki): jednoliterowe słowo („a”, „i”, „w”, „z”…)
   sklejone twardą spacją z następnym słowem, a myślnik z następnym słowem, więc żadna linia nie kończy się
   jednoliterowym słowem ani myślnikiem. Tekst źródłowy się nie zmienia (tylko wyświetlanie). */
api.nbsp = function nbsp(s) {
  if (typeof s !== "string") return s;
  for (let k = 0; k < 2; k++) s = s.replace(/(^|[\s(„"])([a-zA-ZąćęłńóśźżĄĆĘŁŃÓŚŹŻ]) /g, "$1$2\u00A0");
  return s.replace(/ ([—–-]) /g, " $1\u00A0");
};
