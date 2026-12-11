// @ts-nocheck
/* v1.5.4: Kamil, wędrowny wariat. Pojawia się na losowych mapach, gada głupoty i czasem daje prawdziwą podpowiedź.
   - ma pulę 150+ tekstów: absurdy, ogólne porady, podpowiedzi zależne od etapu fabuły i miejsca,
   - podpowiedzi etapowe mówią tylko to, co gracz już wie (warunki na flagach i na własnej strzałce zadania),
   - nie blokuje przejść: pojawia się tylko na dużych planszach, minimum 4 kafle od wyjść, w otwartym terenie,
   - znika po wyjściu gracza z planszy albo po kilku rozmowach.
   Teksty sprawdza narzedzia/spojler (oś czasu) i narzedzia/auditK2 (pula, typografia, warunki). */
import { api } from "../runtime/api.js";

const nb = (s) => s.replace(/(^|\s)([aiouwzkAIOUWZK]) /g, "$1$2\u00A0").replace(/(^|\s)([aiouwzkAIOUWZK]) /g, "$1$2\u00A0");

/* ---------- absurdy ---------- */
export const ABSURD = [
  "Jestem Kamil. Stworzył mnie Kamil, żeby Kamil mógł być w grze. Więcej pytań nie ma.",
  "Wiesz, że kury nie mają kolan? Mają, tylko w drugą stronę. Oszukują nas od pokoleń.",
  "Wczoraj zjadłem cebulę jak jabłko. Dzisiaj płaczę po kątach, ale dumny.",
  "Mój wujek kiedyś pokłócił się z mgłą. Mgła wygrała, bo nikt jej nie widział.",
  "Każdy kamień jest trochę kaczką. Tylko jeszcze o tym nie wie.",
  "Jak czegoś nie rozumiesz, powiedz „to zależy” i odejdź z klasą. Działa na urzędników i teściów.",
  "Zgubiłem skarpetkę w 2009. Do dziś szukam. Teraz chodzę w dwóch lewych, bo w prawych nie wierzę.",
  "Widziałem kiedyś glut, który miał MBA. Był jedynym, który umiał przeprosić.",
  "Trzy razy dziennie krzyczę „WIEWIÓRKA!” i patrzę, kto się obejrzy. To test charakteru.",
  "Mam tylko jeden problem: nie pamiętam, czy mam jakiś problem. Chyba mam.",
  "Moja babcia mówiła: „Kamil, nie pchaj się tam, gdzie są kamienie”. Pchałem. Mam kolano jak mapa.",
  "Gdybym był serem, byłbym kozim. Gdybym był kozą, byłbym nieco ubrany.",
  "Mówią, że w nocy pola szeptają. Ja szeptam z nimi. Rano są ciche i mają kaca.",
  "Dziś rano pocałowałem lustro. Lustro nie oddało. To już nasza trzecia kłótnia w tym tygodniu.",
  "Jestem pewien, że ten krzak mnie obserwuje. Nie pytaj skąd. Po prostu ma taką minę.",
  "Przewidziałem swoje przyjście. Dlatego tu stoję. Teraz przewiduję, że ci się spodoba. Mylę się rzadko.",
  "Mam kolegę, który jest pustym wiadrem. Mało mówi, ale jak już, to z echem.",
  "Jeśli słyszysz muzykę, a nikt nie gra, to znaczy, że pora iść do domu. Albo że ktoś gra. Albo że to ja.",
  "Mój pies szczeka po polsku. Reszta psów szczeka po łacinie. Dlatego się nie dogadują.",
  "Niedawno rozmawiałem z drzewem. Powiedziało, że ma dość. Dalej stoi, więc chyba nie miało na myśli stania.",
  "Pamiętaj: dwa razy w życiu trzeba skoczyć do wody. Raz, żeby się uczyć, drugi raz, żeby się zdziwić.",
  "Kiedyś zjadłem pół arbuza i wyrósł mi arbuz w głowie. Teraz mam pomysły. Głównie owocowe.",
  "Czwartek jest tylko piątkiem, który się boi. Nie mów mu, że to zauważyłem.",
  "Na pewno ktoś cię teraz obserwuje. Ja. Ale tylko trochę. Skupiam się głównie na krzaku.",
  "Mam w kieszeni dwa orzechy i kawałek niczego. Daję ci to za darmo. Dobry interes, bo nic nie kosztuje.",
  "Opowiem ci o swojej pierwszej miłości. Było to w przedszkolu. Miała czerwone sandały i wielkie plany. Skończyło się na piaskownicy.",
  "Złość piękności szkodzi, ale pięknością można w złości rzucać. Sprawdziłem. Dwa razy.",
  "Powiedz szczerze: widziałaś ostatnio mój honor? Czarny, trochę wyłysiały, pachnie piwem?",
  "Jak ktoś ci mówi, że czas to pieniądz, to znaczy, że ma już oba. Oddaj mu kasę i spytaj o godzinę.",
  "Chciałem być kosmonautą. Wyszło, że jestem Kamilem. To też jest sufit, tylko niższy.",
  "Wiesz, dlaczego krowy leżą przed deszczem? Bo zaraz im się odechce stać. Ja też.",
  "Jak jesteś naprawdę zmęczona, to opowiadaj sobie historię o ziemniaku. Ja opowiadam od lat i dalej nie wiem, czym się kończy.",
  "Wolę wiatr od wiatraka. Wiatr nie ma plakatu z napisem „Wiatrak Roku”.",
  "Kiedyś uciekłem przed własnym cieniem. Złapał mnie po pięciu minutach. Siedzimy teraz razem i milczymy.",
  "Mam trzy teorie na życie i żadna nie działa. Czwartą dopracowuję w wannie.",
  "Moja ulubiona liczba to pięć i pół. Jest w pół drogi do wszystkiego.",
  "Czy to ptak? Czy to samolot? Nie. To tylko Kamil, który wyleciał z czyjegoś snu.",
  "W szczerym polu stał pan i krzyczał do ziemi: „Wypuść mnie!”. Ziemia na to: „Przecież cię nie trzymam”. Pan zamilkł. To byłem ja.",
  "Skoczyłem z drabiny, żeby sprawdzić, jaka jest grawitacja. Grawitacja jest ok. Drabina się obraziła.",
  "Lubię stać w deszczu z otwartymi ustami. Raz złapałem żabę. Do dziś mam do niej list z przeprosinami.",
  "Mój kuzyn jest kałużą. Mało kto o tym wie, ale tak jest. Wchodzisz w niego i ma pretensje.",
  "Przyszedłem tu, bo mapa mi kazała. Mapa jest ze mną na „ty”. Mówi do mnie cicho po nocy.",
  "Wiesz, co jest najgorsze w makaronie? Że się nie kończy, tylko robi się cieńszy.",
  "Dziś w nocy śniło mi się, że jestem wiaderkiem pełnym wiaderek. Nie wiem, czy to było dobre, ale na pewno było pojemne.",
  "Czasem myślę, że każdy z nas jest tylko hasłem do czyjegoś hasła. A czasem myślę o kebabie.",
  "Jedyna rzecz, której się boję, to kolejka do windy. W windzie nikt mnie nie zna, a ja się nikomu nie kłaniam.",
  "Czy wiesz, że orzech w skorupie to taka kapsuła czasu? Tylko że nikt nie pamięta, co tam włożył.",
  "Lubię ludzi, którzy się spóźniają. Mają coś ze zwiastunów, ale bez końca.",
  "Wczoraj biegłem tak szybko, że dogoniłem własne wspomnienie. Było niewyraźne i miało brodę.",
  "Chciałem założyć bank dla pomysłów. Pierwszy wkład to jedna dziura po pączku. Oprocentowanie: lukier.",
  "Nie mam ręki do kwiatów. Mam stopę. Dlatego zawsze je rozdeptuję z uczuciem.",
  "Jestem uczulony na wtorki. Reszta tygodnia wystarcza.",
  "Kiedy mówię „zaraz wracam”, to znaczy, że zaraz wracam, ale kto inny. Zawsze się zgadza.",
  "Słyszysz ten odgłos? To mój żołądek. Odpowiada na pytania, które mu nie zadałem.",
  "Moja filozofia jest prosta: jak cię coś gryzie, to gryź to z powrotem. Przegrałem już z kilkoma osami.",
  "Znam taką sztuczkę: wyciągam królika z kapelusza. Problem w tym, że nie mam kapelusza. Mam królika. Siedzi w kieszeni i nie chce wyjść.",
  "Miałem kiedyś pracę. Po tygodniu stwierdzili, że nie jestem przydatny, tylko ozdobny. Tak zostałem malowidłem.",
  "Pamiętam swoje narodziny. Było głośno, ciasno i wszyscy czegoś ode mnie chcieli. Nic się nie zmieniło.",
  "Ktoś mi kiedyś powiedział, że jestem jak wino. Z wiekiem robię się coraz bardziej kwaśny i nikt mnie nie chce otwierać.",
  "Powiem ci coś w tajemnicy: wszyscy tutaj są trochę wymyśleni. Ty też. Ja najbardziej, bo za mnie ktoś zapłacił.",
  "Rozmawiam z kamieniami, bo słuchają. Niestety nie odpowiadają. Chyba mają regulamin.",
  "Dwa plus dwa to cztery. Chyba że ktoś nadepnie na kalkulator. Wtedy to zależy od buta.",
  "Gdy kogoś lubię, to rzucam w niego czymś miękkim. Ostatnio poduszką. Wcześniej poduszką z żelazem.",
  "Zawsze mówię „dzień dobry” do gołębi. Robią się wtedy podejrzanie grzeczne i mają się za urzędników.",
  "Umiem gwizdać i jeść naraz. Niestety tylko krótkie utwory i małe pierogi.",
  "Dziś rano zjadłem śniadanie bez gryzienia. Przełknąłem je w całości. Teraz mam w brzuchu pieczeń i żal.",
  "Mam taką ciotkę, która mówi tylko w trybie rozkazującym. Przy niej człowiek wiecznie sprząta nie wiadomo co.",
  "Raz nakarmiłem kaczkę z ręki. Kaczka mnie pogryzła, więc ja ją nakarmiłem jeszcze raz. Teraz jesteśmy małżeństwem.",
  "Czy wiesz, że w sercu każdego pomidora jest malutki pomidor? A w nim kolejny? Do końca świata. Albo do sosu.",
  "Mój słownik nie zawiera słowa „nie”. To było jedno z pierwszych, które mi ukradli. Zostało „może”.",
  "Idę na ryby. Nie mam wędki ani ryb. Ale bardzo mi się podoba słowo „ryby”.",
  "Napisałem wiersz o butelce. Był krótki, szklany i miał brzydki koniec. Nikt nie zrozumiał, a ja też nie.",
  "Cisza? Dla mnie to jest tylko brak rozmowy z samym sobą. Bez niej bym pękł.",
  "Zazwyczaj w poniedziałek nie istnieję. We wtorek się odnajduję i zaczynam od przeprosin.",
  "Jak wychodzę z domu, to zawsze biorę ze sobą kawałek domu. Mam w kieszeni klamkę.",
  "Moja największa wada to to, że nie mam wad. Mam tylko cechy, które inni błędnie oceniają.",
  "Podobno zasypiam jak niemowlę: co dwie godziny budzę się z krzykiem. Ale to dlatego, że mi się coś przyśniło.",
  "Dziś byłem na spotkaniu z samym sobą. Spóźniłem się o kwadrans. Nie rozmawiamy.",
  "Mam anielską cierpliwość. Aniołowie podobno też mają, tylko im się nie chce czekać.",
  "Ucz się na błędach. Najlepiej cudzych. Ja się uczę tylko na swoich i mam już cały zeszyt z dopiskami.",
  "Czasem w nocy wychodzę na pole i krzyczę: „JESTEM WOLNY!”. Potem wraca żona i krzyczy: „Idź spać!”. Tak wygląda wolność.",
  "Pewien filozof powiedział: „Wiem, że nic nie wiem”. Ja wiem, że coś wiem, ale nie wiem co. To awans.",
  "Moim hobby jest liczenie ludzi, którzy liczą. Do tej pory naliczyłem siebie dwa razy.",
  "Mam talent do niekończących się rozmów. Kiedyś dwie godziny gadałem z płotem. Płot skończył pierwszy.",
  "Próbowałem kiedyś otworzyć sklep z niczym. Klienci wychodzili zadowoleni i z pustymi rękami. Zbankrutowałem po godzinie.",
  "Lubię gdy pada. Wtedy niebo wygląda tak, jakby też miało dzień bez humoru.",
  "Raz spotkałem człowieka, który nie miał żadnego pytania. Bałem się go przez tydzień.",
  "Chciałbym być cieniem. Wtedy zawsze byłbym przy kimś, a nikt by się nie czepiał mojej fryzury.",
  "Czy ktoś ci mówił, że masz oczy jak dwa guziki? Ja miałem takie samo wrażenie, patrząc w lustro. Też guziki. Płaszcz mi uciekł.",
  "Moja kawa jest bezkofeinowa, bezmleczna i bezwodna. Mówię na nią „prawda”.",
  "Są dwa rodzaje ludzi: ci, co dzielą ludzi na dwa rodzaje, i ci, co nie wiedzą, że są wśród nich.",
  "Zakochałem się w miasteczku, ale ono nie odpowiada. Pewnie jest zajęte kolejką.",
  "Nikt nie lubi czekać, ale każdy lubi, gdy ktoś na niego czeka. Zawsze ktoś musi być po tej drugiej stronie.",
  "Na świecie jest tylko jedna rzecz pewna: jeśli coś może pójść źle, pójdzie. A jeśli nie może, to się wyśle zgłoszenie.",
  "Kiedy ktoś mnie pyta, kim jestem, to mówię, że jestem w drodze. Dalej nie wiem do czego. Ale pewnie do domu.",
  "Pierwszy raz zobaczyłem śnieg w lipcu. To była kartka z kalendarza, ale i tak byłem poruszony.",
  "Mam przyjaciela, który jest tylko głosem. Nazywa się Echo. Nie mówi nic nowego, ale zawsze się ze mną zgadza.",
  "Gdybym miał nauczyć dziecko jednej rzeczy, to nauczyłbym je wołać „halo”. Reszta przyjdzie z odpowiedziami.",
  "Rozpuściłem kiedyś kostkę cukru w herbacie i patrzyłem na nią godzinę. Dostałem za to nagrodę. Cukrową.",
  "Nikt nie jest idealny. Ja jestem za to idealnie nieidealny. To też się liczy.",
  "Opowiem ci coś, co mi się przytrafiło w drodze do sklepu. Nic. Nic się nie przytrafiło. I to było piękne.",
  "Lubię jeść kanapki z ręki. Jeszcze lepiej z cudzej, ale wtedy się ludzie denerwują.",
  "Powiedz mi, czy drzewo, które upadło w lesie, hałasuje, jak nikt nie słyszy? Bo ja słyszałem. Było wściekłe.",
  "Mój przyjaciel Bonifacy mówi, że jestem dziwny. Bonifacy to ptak. Ale się zgadzam.",
  "Spytaj mnie o cokolwiek, a odpowiem „dziękuję”. To jest moja metoda na życie. Nie lubię zmieniać kursu.",
  "Pewnego dnia zostanę królem. Albo koniem. Wszystko zależy od tego, kto pierwszy złoży papiery.",
  "Chciałbym polecieć na Księżyc, ale boję się, że tam też będzie kolejka. Z ludźmi, którzy tam byli pierwsi.",
  "Jak będziesz kiedyś w potrzebie, krzycz „Kamil!”. Prawdopodobnie nie przyjdę. Ale będzie miło.",
  "Uwielbiam drogi bez końca. Wtedy mam pewność, że nigdzie nie dojdę, a trasa jest piękna.",
  "Jestem tylko człowiekiem. Albo i nie. Ostatnio w lustrze widzę coś pomiędzy wiewiórką a księgowym.",
  "Stoję tu od świtu. Czekam na nic. To bardzo pracochłonne zajęcie i trudno o urlop.",
  "Moim idolem jest zegar, który zawsze się spóźnia. Przynajmniej jest konsekwentny.",
  "Zgubiłem wszystkie klucze oprócz tego od serca. Ale serce zmieniło zamek.",
  "Zrobiłem ostatnio kanapkę z cienia i światła. Smakowała jak wspomnienie wakacji, ale bez piasku.",
  "Są ludzie, którzy kochają zwierzęta. Ja kocham tylko te, które ze mną rozmawiają. Mam sześć. Wszystkie to ślimaki.",
  "Pamiętam taki dzień, kiedy wszystko było proste. Nie, nie pamiętam. Wymyśliłem to przed chwilą, ale ładnie brzmi.",
  "Obudziłem się dziś z niezwykłą jasnością umysłu. Trwało to do pierwszego pytania.",
  "Jeśli kiedyś zobaczysz mnie biegnącego, to nie dlatego, że uciekam. Po prostu zapomniałem, że mogę chodzić.",
  "Chodź, opowiem ci tajemnicę. Szepcę: nie ma żadnej tajemnicy. No, może jedna, ale już ją zjadłem.",
  "Czasem czuję się jak zepsuty zegar. Dwa razy dziennie mam rację i nikt tego nie docenia.",
  "Kocham ten świat. Szczególnie momenty, w których nikt nic ode mnie nie chce, a ja nie mam nic do roboty.",
  "Mam wrażenie, że ktoś pisze moje kwestie. Strasznie się wysila, ale w sumie dobrze mu idzie.",
  "Mówią, że śmiech to zdrowie. Ja się śmieję codziennie i mam trzy choroby, więc może to nie to.",
  "Szukam cudzego szczęścia. Wiem, że gdzieś tu leży, bo ktoś zgubił, a nikt nie zgłosił. Pomożesz?",
  "Dziś rano zjadłem muchę, ale była to mucha pytająca. Teraz mam w głowie same wątpliwości.",
  "Jedyne co mnie przeraża, to spotkanie z samym sobą z przyszłości. Pewnie będzie miał lepsze buty.",
  "Cisza przed burzą to tylko wiatr łapiący oddech. Burza po burzy to już głośne wzdychanie. A kto wzdycha, ten żyje.",
  "Moje ulubione słowo to „ekshumacja”. Brzmi jak tańczący pogrzebacz. A ja lubię tańczące przedmioty.",
  "Gdybym miał trzy życzenia, to poprosiłbym o ser, ser i jeszcze raz ser. I o dobrego prawnika od sera.",
  "Dwa razy w życiu uratowałem komuś życie. Za pierwszym razem go odwiozłem. Za drugim zapomniałem odebrać.",
  "Czasem budzę się w nocy i szukam moich okularów. Nie noszę okularów. Szukam tego, kto je zabrał.",
  "Ludzie mnie pytają, czy to nie za dużo gadania. Odpowiadam: za dużo to jest w ogóle wszystkiego, a ja i tak gadam.",
  "Mam taką teorię, że trawa jest zielona, bo się wstydzi. Ale to nic, ja się wstydzę prawie wszystkiego.",
  "Szczerze? Nie wiem, co tu robię. Ale robię to z przekonaniem, a to jest połowa sukcesu.",
  "Mój nowy plan na życie: nic nie planować. Szkoda, że już zaplanowałem, że będę tak robił.",
  "Cokolwiek się stanie, pamiętaj: zawsze możesz powiedzieć, że to był eksperyment. Ja tak mówię od lat i nikt nie sprawdza.",
  "Dziś powiem ci coś naprawdę mądrego: nie pchaj stonogi, bo się wkurzy w stu miejscach naraz.",
  "Sąsiad mówi, że jestem dziwny. Ja mówię, że on jest zwyczajny. Obaj tracimy czas.",
  "Wolałbym być wielbłądem. Miałbym swoje zapasy i nikomu bym się nie tłumaczył z garbów.",
  "Zrobiłem kiedyś taką rzecz, że do dziś nie wiem, co to było. Ktoś klaskał, więc zostawiłem.",
  "Moja mama mówi, że jestem wyjątkowy. Teraz wiem, że ona też tak mówi do wszystkich kotów w okolicy.",
];

/* ---------- porady ogólne (bez spoilerów) ---------- */
export const TIPS = [
  "Dziennik pokazuje, co masz zrobić. Czytanie dziennika jest darmowe, w przeciwieństwie do urzędu.",
  "Strzałka na ekranie wskazuje cel zadania. Nie jest złośliwa, tylko czasem poetycka.",
  "Rozmawiaj z każdym. Dwa razy. Ludzie mają więcej do powiedzenia, kiedy widzą, że słuchasz.",
  "Krzaki da się ciąć. Czasem coś za nimi leży. Częściej dużo kolców i nic więcej.",
  "Skrzynie otwiera się dotykiem. Nie trzeba klucza, wystarczy ciekawość.",
  "Jak ci brakuje życia, to nie udawaj bohaterki, tylko kupuj eliksir. Duma nie leczy.",
  "Kapliczki zapisują grę i leczą. Odwiedzaj je, zanim zrobisz coś głupiego. Czyli zawsze.",
  "Kafelki o dziwnym kolorze zwykle coś znaczą. Zbyt gładka ściana też. Popukaj, zanim się obrazisz.",
  "Jak coś jest za twarde, wróć silniejsza. Miecze da się ulepszyć, cierpliwość się nie ulepsza.",
  "Unik ratuje życie, a zasięg ratuje honor. Trzymaj dystans, szczególnie od rzeczy, które mają zęby.",
  "Strzały, ogień i pchnięcia to nie tylko ozdoba. Wypróbuj wszystkie umiejętności, zanim się poddasz.",
  "Jak ktoś ma nad głową wykrzyknik albo pytajnik, to chce z tobą pogadać. Albo chce cię okraść. Zwykle to pierwsze.",
  "Kamienie można pchać, nie można ciągnąć. Zanim je pchniesz, pomyśl dwa ruchy do przodu. Albo trzy, jak jesteś ambitna.",
  "Utknęłaś w sali z kamieniami? Wyjdź i wejdź. Zagadka się zresetuje, a ty odzyskasz godność.",
  "Wróg ma słaby punkt. Zwykle tył. Zwykle ten, który akurat jest odwrócony.",
  "Jeśli boss wydaje dźwięk jak pralka, to znaczy, że zaraz skoczy. Odskocz pierwsza.",
  "Plecak nie jest z gumy. Ale dziennik zadań jest. Pisz w nim, ile chcesz.",
  "Nie kupuj wszystkiego od razu. Najpierw zbroja, potem miecz, a dopiero potem poczucie humoru.",
  "Zadania poboczne dają grosze i wiedzę. Wiedza przyda się do głównych. Grosze też.",
  "Mapa jest większa, niż się wydaje. Większość dróg prowadzi tam, gdzie chcesz, ale nie od razu.",
  "Po zdobyciu nowej umiejętności wróć w miejsca, w których coś blokowało drogę. Świat lubi się odwdzięczać.",
  "Jak wejdziesz w ślepą uliczkę, nie wstydź się cofnąć. Cofanie to też ruch do przodu, tylko w złą stronę.",
  "Zapisuj grę przy kapliczkach. Najlepiej przed rzeczami, które mają zęby, i przed pytaniem „co tu się stało?”.",
  "W razie wątpliwości idź tam, gdzie jeszcze nie byłaś. Albo zapytaj mnie, ale ja nie wiem.",
];

/* ---------- podpowiedzi etapowe: [warunek, tekst]. Warunek mówi, że gracz już to wie. ---------- */
const F = (f) => (e) => !!e.f[f];
const not = (f) => (e) => !e.f[f];
const all = (...c) => (e) => c.every((x) => x(e));
export const STAGE = [
  [not("bogdan"), [
    "Na starcie nie wiesz nic, ale mistrz Bogdan wie dużo. Pogadaj z nim, bo on lubi gadać do ludzi z mieczem.",
    "Bogdan, ten z brodą, stoi w Wiosce i czeka, aż ktoś go zapyta o drogę. Zapytaj, bo inaczej zapyta sam siebie.",
    "Pierwsza rzecz w każdej grze: pogadaj z najstarszym brodaczem w okolicy. Tutaj to Bogdan.",
  ]],
  [all(F("bogdan"), not("cellarQ")), [
    "Bogdan już ci coś powiedział. Karczma stoi na północny wschód od placu. Duże drzwi, a za nimi ktoś, kto chce pogadać.",
    "Karczmarz Mietek ma robotę dla kogoś z mieczem. Karczma jest na północny wschód od placu.",
    "W karczmie pachnie piwem i problemem. Problem ma na imię Mietek i czeka na ciebie.",
  ]],
  [all(F("cellarQ"), not("cellarDone")), [
    "Mietek mówił o piwnicy. Zejdź tam i zrób porządek, bo piwnica sama się nie wyczyści.",
    "Piwnica pod karczmą ma gniazda. Rozwal je, to Mietek przestanie się bać własnych beczek.",
    "Schody w dół, w karczmie. Na dole gniazda. Na górze Mietek z nagrodą. Kolejność dowolna, ale lepiej od dołu.",
  ]],
  [all(F("cellarDone"), not("riverBlock")), [
    "Piwnica czysta. Wróć do Mietka po nagrodę, a potem idź na Łąkę. Co tam jest, zobaczysz sama.",
    "Za Wioską jest Łąka Czekania. Idź na wschód, aż coś cię zatrzyma. Coś zawsze zatrzymuje.",
    "Nagroda od Mietka odebrana? To teraz Łąka, na wschód. Łąka lubi gości, gorzej z tym, co za nią.",
  ]],
  [all(F("riverBlock"), not("bogdanBridge")), [
    "Rzeka stoi i się lubi. Wróć do Bogdana. Nikt nie przepłynął za pierwszym razem. Poza mną. Dryfowałem.",
    "Na rzekę nie ma rady, jest tylko Bogdan. Wróć do niego, on zna kogoś, kto zna deski.",
    "Rzeka cię nie przepuściła? Mnie też nie, ale ja się nie obraziłem. Ty idź do Bogdana.",
  ]],
  [all(F("bogdanBridge"), not("sqd:kamMost")), [
    "Zdzisiek miał postawić kładkę. Stoi w Wiosce, przy drodze. Pogadaj z nim, zamiast zgadywać.",
    "Kładka sama się nie zbije. Zdzisiek ma młotek i wymówki. Weź od niego to pierwsze.",
    "Bogdan wysłał cię do Zdziśka. Zdzisiek stoi przy drodze w Wiosce i udaje, że pracuje.",
  ]],
  [all(F("sqd:kamMost"), not("king")), [
    "Za kładką jest Las Szeptów. Na polanie czeka glut z koroną. Bierz miecz i nie bierz urazy.",
    "W Lesie Szeptów rządzi glut w koronie. Korona jest za duża, glut za pewny siebie.",
    "Kładka stoi, las czeka. Król Glutów też, tylko mniej cierpliwie.",
  ]],
  [all(F("king"), not("seal")), [
    "Król padł, a po nim została pieczęć. Podnieś ją, bo sama się nie sprzeda.",
    "Po Królu Glutów coś zostało na polanie. Okrągłe, ważne i niepodniesione.",
  ]],
  [all(F("seal"), not("northOpen")), [
    "Pieczęć trzeba przyłożyć do północnej bramy Wioski. Brama sama się nie otworzy, nawet jak ją ładnie poprosisz.",
    "Północna brama w Wiosce ma okrągłe wgłębienie. Masz coś okrągłego. Dodaj dwa do dwóch.",
    "Z pieczęcią w kieszeni idź na północ Wioski. Brama lubi pieczątki bardziej niż ludzi.",
  ]],
  [all(F("northOpen"), not("won")), [
    "Ruiny Kolejki Zgłoszeń. Dźwignie, bloki i płyty. W takich miejscach każdą rzecz trzeba spróbować pchnąć, pociągnąć i dotknąć.",
    "W Ruinach blok na płycie otwiera kratę. Pchaj z głową, a nie głową.",
    "Ruiny mają klucz, drzwi i coś za drzwiami. Zawsze w tej kolejności.",
  ]],
  [all(F("key"), not("door")), [
    "Klucz ma swoje drzwi. Drzwi są tam, gdzie ich zapomniano. Idź i sprawdź, czy jest zamknięte.",
    "Masz klucz z Ruin. Gdzieś tam są drzwi, które na niego czekają od dawna. Zamki tęsknią.",
  ]],
  [all(F("won"), not("act2")), [
    "Kryształ miga, ale to nie koniec. Pogadaj z Bogdanem, bo on ma plan. Albo przynajmniej głos.",
    "Kryształ zrobił swoje, Bogdan jeszcze nie. Wracaj do Wioski, coś się szykuje.",
  ]],
  [all(F("act2"), not("westDone"), not("westKey")), [
    "Dwa pakiety do zdobycia: Pola Ticketów i Bagna SLA. Zacznij od tego, co bliżej, i nie zapominaj o jedzeniu.",
    "Piotr w Wiosce chce Manifestu z Pól Ticketów. Ktoś na południu Wioski też czegoś chce. Ludzie zawsze czegoś chcą.",
    "Zachodnie Pola Ticketów mają golema, który pilnuje Manifestu. Golemy nie czytają, więc nie wiedzą, czego pilnują.",
  ]],
  [all(F("westKey"), not("westDone")), [
    "Manifest Paczek masz w ręku. Teraz tylko do Wioski. Nie wymyślaj nic więcej.",
    "Piotr czeka na Manifest. Zanieś mu go, zanim zacznie go szukać sam.",
  ]],
  [all(F("act2"), not("southDone"), not("southKey")), [
    "Ktoś na południu Wioski chce Odznaki Eskalacji. Odznaka jest w Call Center Cieni, a tam ktoś bez przerwy puszcza muzykę na czekanie.",
    "Na południu, za Bagnami SLA, Call Center Cieni. Coś tam trzyma Odznakę i nie odbiera.",
  ]],
  [all(F("southKey"), not("southDone")), [
    "Odznaka Eskalacji jest twoja. Oddaj ją w Wiosce. Basia zrobi minę, że to oczywiste.",
    "Basia czeka na Odznakę. Dla niej to drobiazg, dla ciebie pół gry.",
  ]],
  [all(F("westDone"), F("southDone"), not("undead")), [
    "Pakiety oddane. Wejdź w zielony portal w Call Center Cieni. Zielone to zwykle dobry znak.",
    "Portal w Call Center świeci na zielono, od kiedy oddałaś pakiety. Zielone światło znaczy: idź.",
  ]],
  [all(F("undead"), not("lich")), [
    "Kraina Nieumarłego Supportu jest duża. Lidia siedzi w Sali Eskalacji i się nie spieszy.",
    "Sala Eskalacji jest na końcu Krainy Nieumarłych. Tam czeka ktoś, kto eskaluje od stu lat.",
    "Zombie w tej krainie chcą cię tylko przekierować. Lidia chce więcej. Idź do Sali Eskalacji.",
  ]],
  [all(F("lich"), not("kozacki")), [
    "Za Salą Eskalacji są Cmentarzysko i Serce Kolejki. Tam idzie się dalej, głębiej i ciemniej.",
    "Teraz Cmentarzysko Ticketów i dalej, do Kozackiego Roota. Root siedzi tam, gdzie wszystkie kolejki się kończą.",
    "Kozacki Root ma swoją salę za Sercem Kolejki. Zbierz eliksiry, on nie bierze jeńców, tylko tickety.",
  ]],
  [all(F("kozacki"), not("rootTok")), [
    "Kozacki Root padł. Został jeszcze Token. Podnieś go z podłogi, bo nikt inny nie ma ochoty.",
    "Na podłodze po Roocie leży Token. Błyszczy, więc ciężko przeoczyć, a jednak się da.",
  ]],
  [all(F("rootTok"), not("root")), [
    "Token masz. Wróć do Kryształu w Serwerowni. Kryształ lubi, gdy ktoś wraca.",
    "Kryształ w Serwerowni czeka na Token. Klucz do zamka, token do kryształu, ja do domu.",
  ]],
  [F("root"), [
    "Po Rootcie jest jeszcze Archiwum i te wszystkie rzeczy, które zostawiałaś na później. Poboczne rzeczy smakują lepiej po fabule.",
    "Fabuła zrobiona, ale świat dalej ma zakamarki. Poszukaj skrzyń, których nie otworzyłaś.",
  ]],
  [F("rekawica"), ["Rękawica Kustosza popycha kamienie dwa razy szybciej. Wypróbuj ją na czymś, czego nikt nie lubi."]],
  [(e) => e.f["vz:61"], ["Zbieraj pieczątki. Władek płaci za nie, bo kto ma pieczątkę, ten ma poczucie sensu."]],
  [(e) => e.f["vz:35"], ["Iga Apteczna sprzedaje eliksiry. Zdrowie na raz albo mana na raz. Duma kosztuje drożej niż eliksir."]],
  [(e) => e.f["vz:7"], ["Kuźnia Wandy ulepsza zbroję i ostrza. Wanda nie lubi gadania. Lubi grosze, cierpliwość i brak pytań."]],
  [(e) => e.f["vz:6"], ["W karczmie Mietek ma plotki, a Henio ma stolik. Nie sprzeczaj się z żadnym z nich, bo obaj są tu dłużej."]],
  [(e) => e.f["vz:2"], ["Las Szeptów lubi się zmieniać. Zapamiętaj ścieżki i nie wierz drzewom na słowo."]],
  [(e) => e.f["vz:11"], ["Bagna SLA mają swoje terminy. Jak idziesz w błoto, idź powoli. Pośpiech karany jest grzywną."]],
  /* Latarnia i Ciche Wzgórza (po Lidii) */
  [all(F("lich"), not("vz:77")), [
    "Latarnik Lech na bagnach zapala światło, w którym widać rzeczy, których nie ma. Na przykład most. Albo drogę do domu.",
    "Słyszałaś kiedyś syrenę? W Wiosce nie ma syreny. A ktoś ją słyszy, od kiedy padła Lidia.",
  ]],
  [(e) => e.f["vz:77"] && !e.f["sq:mgla"], [
    "Na Rogatkach stoi policjantka Celina z latarką. Ma zgłoszenie, którego nikt nie zamknął.",
    "Celina przy radiowozie na Rogatkach. Zapytaj ją, co tu się stało. Mnie nie pytaj, ja tylko biegam i wołam.",
  ]],
  [(e) => qs(e) === 0, ["Komisariat jest w Śródmieściu. Sierżant Wacław ma radio. Weź je, w tej mgle lepiej słyszeć niż widzieć.", "Wacław na komisariacie zna akta zgłoszenia zero. Zgłoszenie jest napisane dziecięcym pismem."]],
  [(e) => qs(e) === 1, ["Kasa na stacji chce ceny wszystkiego. Wszystko w tym mieście kosztuje tyle samo. Napisane na szyldzie w Śródmieściu.", "Zaplecze stacji zamknięte na trzy cyfry. Sklep w Śródmieściu ma ten numer na szyldzie, bez przecinka."]],
  [(e) => qs(e) === 2, ["W Domu Godów krata chce wniosku. Odpowiedzi są na kartce, która spadła z lodówki.", "Wniosek o wejście do domu. Kto wyszedł, po co i kiedy miał wrócić. Wszystko jest na jednej kartce w tym domu."]],
  [(e) => qs(e) === 3, ["W szkole dzwonki są połączone sznurkiem. Wzór jest na kracie: pierwszy i trzeci dzwonią, środkowy śpi.", "Pokój nauczycielski otwierają dzwonki na przerwę. Pociągnij jeden, a ruszy się sąsiad. Pomyśl o kolejności."]],
  [(e) => qs(e) === 4, ["Drzwi na salę zabiegową mają zegar. Zosia przyszła o czwartej i kazali jej wrócić za trzy godziny. Policz.", "Na Oddziale Oczekujących zegar chce właściwej godziny. Rysunek w Izbie Przyjęć ją pokazuje. Mała wskazówka na…"]],
  [(e) => qs(e) >= 5 && qs(e) <= 6, ["W klatce na sali zabiegowej… Idź. Po prostu idź, ja nie mam siły tam patrzeć.", "Weź kopertę z podłogi i otwórz klatkę. Tam jest ktoś, kto wie za dużo."]],
  [(e) => qs(e) === 7, ["Zosia czeka na wynik w Izbie Przyjęć. Daj jej kopertę, niech ktoś w tym mieście wreszcie wyjdzie do domu."]],
  [(e) => qs(e) === 8, ["Przed szpitalem siedzi facet na krawężniku. Wiesz który. Zaprowadź mu syna."]],
];
const qs = (e) => (e.f["sqd:mgla"] ? 99 : e.f["sq:mgla"] ? e.f["sqs:mgla"] || 0 : -1);

/* Kamil szuka syna (po scence w Cichych Wzgórzach, przed odnalezieniem) */
export const SEARCH = [
  "Widziałaś Filipa? Mały, w czapce, gada za dużo. Po mnie to ma.",
  "Filip mówił, że to wszystko gra. Śmiałem się. Teraz się nie śmieję, tylko szukam.",
  "Nie mam dziś głupot. Mam tylko syna, którego nie ma. Może jutro będę miał głupoty.",
  "Jak ktoś za dużo wie, to go mgła zabiera. To ja to wymyśliłem, żeby go nastraszyć. Wymyśliłem za dobrze.",
  "Szukałem w krzakach, w beczkach i w kieszeniach. Filipa nie ma nawet w moich kieszeniach.",
  "Gdybyś go widziała, powiedz mu, że tata nie jest zły. Tata jest tylko bardzo głupi i bardzo tęskni.",
  "Wczoraj wołałem „Filip!” tak długo, że mgła zaczęła wołać ze mną. Ona ma niższy głos.",
  "On narysował zegar na piłce. Nie wiem, co to znaczy. Wiem, że ja go tego nie uczyłem.",
];
export const FOUND = [
  "Filip śpi u mnie na kolanach. Pierwszy raz siedzę spokojnie dłużej niż minutę.",
  "Od kiedy Filip wrócił, czwartki już się nie boją. Ja też nie.",
  "Filip znowu mówi, że to gra. Ale szeptem. Gra chyba lubi, jak się szepcze.",
  "Dziękuję ci za Filipa. Więcej nic nie powiem, bo się rozkleję, a mam w kieszeni tylko jedną chusteczkę.",
  "Filip uczy mnie chodzić prosto. Na razie umiem prosto do lodówki.",
];

/* podpowiedzi zależne od miejsca (mówią tylko o tym, co widać na tej planszy) */
export const PLACE = {
  77: ["Ciche Wzgórza. Mgła tu jest tak gęsta, że zgubiłem w niej swoje drugie imię. Pierwsze na szczęście trzymam w kieszeni.", "Stacja benzynowa nie sprzedaje paliwa od lat. Ale kto pyta o paliwo, ten nie widział lodówki Godów."],
  78: ["Śródmieście. Syrena wyje, a ja razem z nią, bo jestem uprzejmy.", "Komisariat ma posterunkowego, który zna każdy zamek w mieście. Kluczy nie zna, bo klucze to nie jego wydział."],
  79: ["Ulica Lipowa. Dom Godów stoi tu od zawsze. Mieszkał tam taki jeden przystojny wariat. Nie wiem, kto to był.", "Szkoła nr 0 ma dzwonki, które dzwonią tylko w dobrej kolejności. Jak ja, kiedy mnie ktoś woła na obiad."],
  80: ["Wzgórze Szpitalne. Rejestracja czynna całą dobę, tylko nikt nie mówi, której doby.", "W szpitalu jest oddział oczekujących. Czekają tam wszyscy, nawet ściany."],
  0: ["Wioska Cierpliwość. Wszyscy tu czekają, nawet ci, którzy nie wiedzą na co.", "W Wiosce są domy i każdy ma drzwi. W środku zawsze ktoś ma coś do powiedzenia. Albo do sprzedania."],
  1: ["Łąka Czekania. Czeka na ciebie rzeka, ale jeszcze nie tak mocno jak wiosna.", "Na Łące rosną kwiaty, których nikt nie sadził. Pewnie to klientki z zeszłego roku."],
  2: ["Las Szeptów szepcze, bo ma kłopoty z gardłem. Zwróć uwagę na ścieżki.", "Las ma swoje zakamarki. Czasem tam leży coś lepszego niż w sklepie. Czasem tylko liść."],
  6: ["Karczma Pod Pełną Kolejką. Mietek ma piwo, plotki i żal, że ludzie nie zamawiają obu naraz.", "Karczma ma stoły, kufle i Mietka. Kolejność ważności wybierz sama."],
  9: ["Zachodnie Pola Ticketów. Wszędzie leżą zgłoszenia, które ktoś kiedyś rozpoczął i z płaczem porzucił.", "Na polach stoi kilka domków. Zajrzyj do każdego, bo żaden nie jest nudny."],
  11: ["Bagna SLA. Każdy krok to ugoda na poziomie usług. Nie zalecam biegu.", "Nie wchodź w wodę. Woda to nie ścieżka, to wyrzut sumienia."],
  13: ["Kraina Nieumarłego Supportu. Zombie nie chcą ci zrobić krzywdy, chcą cię tylko przekierować.", "Tu każdy duch miał kiedyś numer sprawy. Wszystkie sprawy są nierozwiązane."],
  26: ["Cmentarzysko Ticketów. Nagrobki mają statusy: „zamknięte bez rozwiązania”, „zamknięte przez klienta” i „zamknięte, bo tak”.", "Cmentarz ma kilka wyjść. Wybierz to, które cię nie podnosi na duchu."],
  38: ["Przysiółek za Młynem. Cisza, krowy i jedna dziwna droga.", "Chata Wicka pachnie mlekiem, a Chata Genowefy garnkiem. Obie warto odwiedzić, zanim się zepsuje pogoda."],
  43: ["Pastwisko za Płotem. Owce nie liczą się same, ale Hela liczy za nie i nie lubi pomyłek.", "Na pastwisku stoją dwa budynki. Warto zajrzeć do obu, nawet jeśli wyglądają jak obory."],
  60: ["Przystań Przeterminowanych Zgłoszeń. Pomost ciągnie się daleko, a na jego końcu może coś być.", "Czesław wozi zgłoszenia, które utknęły. Przewozi też ludzi, ale tylko na własną odpowiedzialność."],
};

/* kto to jest (po wybraniu opcji „Kim ty jesteś?”) */
const WHO = [
  "Kamil. Z zawodu pomysłodawca. Z zamiłowania obiboku. Z przypadku bohater drugiego planu.",
  "Jestem tu nieoficjalnie. Gdyby ktoś pytał, mnie tu nie ma. A jeśli pytają o to, że mnie nie ma, to też mnie nie ma.",
  "Mówią na mnie „Kamil z krzaków”. Wolę „Kamil z pomysłami”, ale krzaki nie pytają o zdanie.",
  "Wędruję po mapach, bo lubię patrzeć, jak inni się męczą. I czasem pomagam. Kamil to dobry człowiek, tylko mocno zakręcony.",
];
const WHO2 = [
  "Kamil. Tata Filipa. Reszta to szczegóły, a szczegóły zgubiłem w krzakach.",
  "Jestem tatą małego, który za dużo wiedział. Ja wiem za mało. Razem wychodzi średnio.",
  "Kamil Goda, ten od Domu Godów na Lipowej. Dom zamknięty na kratę, a syn gdzieś we mgle. Znajdę go.",
];
const LEAVE = [
  "Kamil dostał SMS-a od krzaka i musi lecieć. Znika między krzakami.",
  "Kamil mówi: „Zaraz wracam”, i znika. Nie wróci. Wróci ktoś inny, podobny.",
  "Kamil przypomniał sobie, że zostawił żelazko. Nie ma żelazka. Ucieka z godnością.",
  "Kamil ostrzega: „Mam spotkanie z lustrem”. Rozpływa się w powietrzu z lekkim brzdękiem.",
  "Kamil robi minę, jakby coś zrozumiał, po czym zapada się pod ziemię. Wygląda to na umyślne.",
];
const TEMPL = [
  "Szepnę ci coś, tylko nie mów nikomu, bo mnie zamkną: {t}",
  "Psst. Informacja z pierwszej ręki, drugiej nogi i trzeciego ucha: {t}",
  "Dobra, bez żartów, na serio. {t} I teraz wracam do żartów.",
  "Wiem, co masz robić. Naprawdę. {t} A teraz zapomnij, że mnie spotkałaś.",
  "Mam dla ciebie wiadomość z góry. Z bardzo wysokiej góry. {t}",
  "Pogadałem z wróblem i wszystko jasne: {t} Wróbel potwierdza.",
  "Nie lubię rad, ale lubię cię. {t}",
  "Słuchaj uważnie, bo drugi raz nie powtórzę. Powtórzę. {t}",
  "Jeśli się zgubiłaś, to znaczy, że się szukałaś. A w razie czego: {t}",
  "Zgadnij, co powiedział mi krzak? {t} Krzak zna się na rzeczy.",
  "Kamil radzi. Kamil wie. Kamil czasem nie wie, ale dziś wie: {t}",
  "Tylko się nie śmiej: {t}",
];

export const KAMIL_POOLS = { ABSURD, TIPS, STAGE, PLACE, WHO, WHO2, LEAVE, TEMPL, SEARCH, FOUND };
const sentence = (s) => (s ? s.replace(/^./, (c) => c.toLowerCase()) : s);

/* ---------- losowanie bez powtórek (v1.5.6) ----------
   Pamiętamy wypowiedziane TEKSTY (nie indeksy), więc pula może się zmieniać z etapem fabuły,
   a zdanie wraca dopiero, gdy pula się wyczerpie. */
const used = new Map();
export function pick(key, arr) {
  if (!arr.length) return "";
  let u = used.get(key) || new Set(),
    left = arr.filter((s) => !u.has(s));
  if (!left.length) ((u = new Set()), (left = arr.slice()));
  let s = left[Math.floor(Math.random() * left.length)];
  u.add(s);
  used.set(key, u);
  return s;
}
/* podpowiedź: najpierw niewypowiedziane zdania z bieżącego etapu, potem porady ogólne;
   dopiero gdy obie pule się wyczerpią, wszystko zaczyna się od nowa */
function hintPick(pool) {
  let us = used.get("stage") || new Set(),
    ut = used.get("tips") || new Set(),
    ls = pool.filter((x) => !us.has(x)),
    lt = TIPS.filter((x) => !ut.has(x));
  if (!ls.length && !lt.length) (used.delete("stage"), used.delete("tips"), (ls = pool.slice()));
  if (ls.length && (Math.random() < 0.85 || !lt.length)) return pick("stage", ls);
  return lt.length ? pick("tips", lt) : pick("tips", TIPS);
}
export function resetKamilMemory() {
  used.clear();
  lastArrow = "";
}

/* bieżące podpowiedzi: wszystkie warianty etapów, które gracz właśnie przechodzi, plus opis tego miejsca */
export function stageHints(e) {
  let out = [];
  for (let [c, t] of STAGE) if (c(e)) out.push(...(Array.isArray(t) ? t : [t]));
  let place = PLACE[e.zone];
  place && out.push(...place);
  return out;
}
const arrowText = (e) => {
  try {
    let g = api.Zo && api.Zo(e);
    return g && g.text ? g.text : "";
  } catch (x) {
    return "";
  }
};
/* tekst strzałki w szablonie tylko raz na każdy nowy cel (wcześniej był co drugi raz i dlatego „wciąż to samo o Lidii”) */
let lastArrow = "";
const searching = (e) => !!e.f.filipReveal && !e.f["sqd:mgla"] && !e.f.filipLeft;
export function kamilLine(e, mode) {
  let name = e.look && e.look.name ? e.look.name : "ty";
  let r;
  if (mode === "hint") {
    let pool = stageHints(e),
      t = arrowText(e);
    if (t && t !== lastArrow && Math.random() < 0.6) ((lastArrow = t), (r = pick("templ", TEMPL).replace("{t}", t)));
    else r = hintPick(pool);
  } else {
    let roll = Math.random();
    if (searching(e) && roll < 0.6) r = pick("search", SEARCH);
    else if (e.f["sqd:mgla"] && roll < 0.25) r = pick("found", FOUND);
    else r = roll < 0.74 ? pick("absurd", ABSURD) : roll < 0.87 ? pick("tips", TIPS) : pick("stage", stageHints(e).concat(TIPS));
  }
  return nb(r.replace(/\{n\}/g, name));
}

/* ---------- pojawianie się na planszach ---------- */
const EXCLUDE = new Set([109, 89, 4, 5, 12, 14, 15, 25, 37, 44, 45, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71]);
let sinceLast = 0;
function purge() {
  for (let z of api.qe) z && z.npcs && (z.npcs = z.npcs.filter((n) => n.id !== "kamil"));
}
function openSpot(e, z) {
  let sx = Math.floor(e.px / api.T),
    sy = Math.floor(e.py / api.T),
    free = (x, y) => {
      if (x < 1 || y < 1 || x >= z.w - 1 || y >= z.h - 1) return false;
      let c = api.Pe(e, z.id, x, y);
      return !api.Qo({ zone: z.id, f: e.f }, c) && !"EgkqGDVYPUd_H=N".includes(c);
    },
    dist = new Map([[sx + "," + sy, 0]]),
    q = [[sx, sy]];
  for (let i = 0; i < q.length; i++) {
    let [x, y] = q[i],
      d = dist.get(x + "," + y);
    if (d >= 16) continue;
    for (let [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      let nx = x + dx,
        ny = y + dy,
        k = nx + "," + ny;
      if (!dist.has(k) && free(nx, ny)) (dist.set(k, d + 1), q.push([nx, ny]));
    }
  }
  let cand = [];
  for (let [k, d] of dist) {
    if (d < 5 || d > 16) continue;
    let [x, y] = k.split(",").map(Number);
    let c = api.Pe(e, z.id, x, y);
    if (c === ":") continue;
    let roomy = true;
    for (let dy = -2; dy <= 2 && roomy; dy++) for (let dx = -2; dx <= 2; dx++) if (!free(x + dx, y + dy)) { roomy = false; break; }
    if (!roomy) continue;
    if (z.exits.some((ex) => x >= ex.x0 - 4 && x <= ex.x1 + 4 && y >= ex.y0 - 4 && y <= ex.y1 + 4)) continue;
    if ((z.npcs || []).concat(z.chests || [], z.items || []).some((n) => Math.abs(n.tx - x) + Math.abs(n.ty - y) < 4)) continue;
    if ((z.levers || []).concat(z.blocks || [], z.plates || [], z.toggles || []).some((n) => Math.abs(n.tx - x) + Math.abs(n.ty - y) < 3)) continue;
    cand.push([x, y]);
  }
  return cand.length ? cand[Math.floor(Math.random() * cand.length)] : null;
}
export function maybeSpawnKamil(e) {
  purge();
  let z = api.qe[e.zone];
  if (!z || EXCLUDE.has(z.id) || z.w * z.h < 150) return false;
  if (z.id === 0 && !e.f.bogdan) return false;
  sinceLast++;
  /* w Cichych Wzgórzach Kamil nie wyskakuje losowo: siedzi przed szpitalem i czeka na syna (system/silent.js) */
  if (api.isTownZone ? api.isTownZone(z.id) : z.id >= 77 && z.id <= 102) return false;
  let p = Math.min(0.55, 0.12 + 0.1 * sinceLast);
  if (Math.random() > p) return false;
  let s = openSpot(e, z);
  if (!s) return false;
  sinceLast = 0;
  z.npcs.push({ id: "kamil", tx: s[0], ty: s[1] });
  e.np && (e.np.kamil = { x: api.Y(s[0]), y: api.Y(s[1]), gx: api.Y(s[0]), gy: api.Y(s[1]), fx: 0, fy: 1, walk: 0, moving: !1, wait: 0.5 + Math.random() });
  e.kamilTalks = 0;
  try {
    api.se && api.se(e, api.Y(s[0]), api.Y(s[1]), "#ff7ad9", 16, 36, 0.7);
  } catch (x) {}
  return true;
}
function dismissKamil(e) {
  let z = api.qe[e.zone];
  if (!z) return;
  let n = (z.npcs || []).find((x) => x.id === "kamil");
  try {
    n && api.se && api.se(e, api.Y(n.tx), api.Y(n.ty), "#ff7ad9", 20, 50, 0.8);
  } catch (x) {}
  z.npcs = (z.npcs || []).filter((x) => x.id !== "kamil");
  e.np && delete e.np.kamil;
  api.ne && api.ne(e, nb(pick("leave", LEAVE)), 3.4);
}

/* ---------- rozmowa ---------- */
const prevFh = api.fh;
api.fh = function fh(e, t, n) {
  if (t !== "kamil") return prevFh(e, t, n);
  let r = [],
    s = [],
    more = { label: "Gadaj dalej", act: (c) => ((c.kamilTalks = (c.kamilTalks || 0) + 1), "") },
    ask = { label: "Podpowiedz mi coś konkretnego", go: "hint" },
    who = { label: "Kim ty w ogóle jesteś?", go: "who" },
    bye = {
      label: "Spadaj",
      end: !0,
      act: (c) => {
        ((c.kamilTalks || 0) >= 2 || Math.random() < 0.5) && dismissKamil(c);
      },
    };
  if (n === "hint") {
    r.push(kamilLine(e, "hint"));
    s.push({ label: "Jeszcze jedną", act: (c) => ((c.kamilTalks = (c.kamilTalks || 0) + 1), "hint") }, more, bye);
  } else if (n === "who") {
    r.push(nb(e.f.filipReveal ? pick("who2", WHO2) : pick("who", WHO)));
    s.push({ label: "Ciekawe. Gadaj dalej", act: (c) => ((c.kamilTalks = (c.kamilTalks || 0) + 1), "") }, ask, bye);
  } else {
    r.push(kamilLine(e, "any"));
    s.push(more, ask, who, bye);
  }
  return { lines: r, opts: s };
};

const prevKs = api.Ks;
api.Ks = function Ks(e, t, n, i) {
  prevKs(e, t, n, i);
  maybeSpawnKamil(e);
};

const prevExt2 = api.extendNpcs;
api.extendNpcs = function extendNpcs() {
  prevExt2 && prevExt2();
  if (api.bp.kamil) return;
  api.bp.kamil = ["Kamil. Wędrowny pomysłodawca."];
  api.Zn.kamil = "Kamil";
  /* v1.5.6: Kamil jak Kamil: prawie czarne, krótkie włosy tylko na górze, boki na zero; ciemna bluza, dżinsy */
  api.Is.kamil = { body: "#2e333d", head: "#efc5a0", hair: "#171310", style: 3, undercut: 1, extra: "", legs: "#2b3a58" };
  api.ep && (api.ep.kamil = 3);
  api.NPC_LINE && (api.NPC_LINE.kamil = "Ej! Ja jestem Kamil! Ja wiem wszystko!");
};
