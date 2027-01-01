import type { Locale } from "@/lib/i18n";

// Well-known published rankings, each in its own order. A book: en|uk|pl|ru|de|fr, each "Title/Author".
export const bookOrder: Locale[] = ["en", "uk", "pl", "ru", "de", "fr"];
const b = {
  mockingbird: "To Kill a Mockingbird/Harper Lee|Убити пересмішника/Гарпер Лі|Zabić drozda/Harper Lee|Убить пересмешника/Харпер Ли|Wer die Nachtigall stört/Harper Lee|Ne tirez pas sur l'oiseau moqueur/Harper Lee",
  outlander: "Outlander/Diana Gabaldon|Чужоземка/Діана Ґеблдон|Obca/Diana Gabaldon|Чужестранка/Диана Гэблдон|Feuer und Stein/Diana Gabaldon|Le Chardon et le Tartan/Diana Gabaldon",
  potter: "Harry Potter and the Philosopher's Stone/J. K. Rowling|Гаррі Поттер і філософський камінь/Дж. К. Ролінґ|Harry Potter i Kamień Filozoficzny/J. K. Rowling|Гарри Поттер и философский камень/Дж. К. Роулинг|Harry Potter und der Stein der Weisen/J. K. Rowling|Harry Potter à l'école des sorciers/J. K. Rowling",
  pride: "Pride and Prejudice/Jane Austen|Гордість і упередження/Джейн Остін|Duma i uprzedzenie/Jane Austen|Гордость и предубеждение/Джейн Остин|Stolz und Vorurteil/Jane Austen|Orgueil et Préjugés/Jane Austen",
  rings: "The Lord of the Rings/J. R. R. Tolkien|Володар перснів/Дж. Р. Р. Толкін|Władca Pierścieni/J. R. R. Tolkien|Властелин колец/Дж. Р. Р. Толкин|Der Herr der Ringe/J. R. R. Tolkien|Le Seigneur des anneaux/J. R. R. Tolkien",
  wind: "Gone with the Wind/Margaret Mitchell|Звіяні вітром/Марґарет Мітчелл|Przeminęło z wiatrem/Margaret Mitchell|Унесённые ветром/Маргарет Митчелл|Vom Winde verweht/Margaret Mitchell|Autant en emporte le vent/Margaret Mitchell",
  charlotte: "Charlotte's Web/E. B. White|Павутиння Шарлотти/Е. Б. Вайт|Pajęczyna Charlotty/E. B. White|Паутина Шарлотты/Э. Б. Уайт|Wilbur und Charlotte/E. B. White|La Toile de Charlotte/E. B. White",
  women: "Little Women/Louisa May Alcott|Маленькі жінки/Луїза Мей Олкотт|Małe kobietki/Louisa May Alcott|Маленькие женщины/Луиза Мэй Олкотт|Betty und ihre Schwestern/Louisa May Alcott|Les Quatre Filles du docteur March/Louisa May Alcott",
  narnia: "The Lion, the Witch and the Wardrobe/C. S. Lewis|Лев, Біла Відьма та шафа/К. С. Льюїс|Lew, czarownica i stara szafa/C. S. Lewis|Лев, колдунья и платяной шкаф/К. С. Льюис|Der König von Narnia/C. S. Lewis|Le Lion, la Sorcière blanche et l'Armoire magique/C. S. Lewis",
  eyre: "Jane Eyre/Charlotte Brontë|Джейн Ейр/Шарлотта Бронте|Dziwne losy Jane Eyre/Charlotte Brontë|Джейн Эйр/Шарлотта Бронте|Jane Eyre/Charlotte Brontë|Jane Eyre/Charlotte Brontë",
  hitchhiker: "The Hitchhiker's Guide to the Galaxy/Douglas Adams|Путівник Галактикою для космотуристів/Дуглас Адамс|Autostopem przez Galaktykę/Douglas Adams|Автостопом по галактике/Дуглас Адамс|Per Anhalter durch die Galaxis/Douglas Adams|Le Guide du voyageur galactique/Douglas Adams",
  ender: "Ender's Game/Orson Scott Card|Гра Ендера/Орсон Скотт Кард|Gra Endera/Orson Scott Card|Игра Эндера/Орсон Скотт Кард|Enders Spiel/Orson Scott Card|La Stratégie Ender/Orson Scott Card",
  dune: "Dune/Frank Herbert|Дюна/Френк Герберт|Diuna/Frank Herbert|Дюна/Фрэнк Герберт|Der Wüstenplanet/Frank Herbert|Dune/Frank Herbert",
  thrones: "A Game of Thrones/George R. R. Martin|Гра престолів/Джордж Мартін|Gra o tron/George R. R. Martin|Игра престолов/Джордж Мартин|Die Herren von Winterfell/George R. R. Martin|Le Trône de fer/George R. R. Martin",
  y1984: "Nineteen Eighty-Four/George Orwell|1984/Джордж Орвелл|Rok 1984/George Orwell|1984/Джордж Оруэлл|1984/George Orwell|1984/George Orwell",
  f451: "Fahrenheit 451/Ray Bradbury|451 градус за Фаренгейтом/Рей Бредбері|451 stopni Fahrenheita/Ray Bradbury|451 градус по Фаренгейту/Рэй Брэдбери|Fahrenheit 451/Ray Bradbury|Fahrenheit 451/Ray Bradbury",
  foundation: "Foundation/Isaac Asimov|Фундація/Айзек Азімов|Fundacja/Isaac Asimov|Основание/Айзек Азимов|Foundation/Isaac Asimov|Fondation/Isaac Asimov",
  brave: "Brave New World/Aldous Huxley|Прекрасний новий світ/Олдос Гакслі|Nowy wspaniały świat/Aldous Huxley|О дивный новый мир/Олдос Хаксли|Schöne neue Welt/Aldous Huxley|Le Meilleur des mondes/Aldous Huxley",
  gods: "American Gods/Neil Gaiman|Американські боги/Ніл Ґейман|Amerykańscy bogowie/Neil Gaiman|Американские боги/Нил Гейман|American Gods/Neil Gaiman|American Gods/Neil Gaiman",
  lambs: "The Silence of the Lambs/Thomas Harris|Мовчання ягнят/Томас Гарріс|Milczenie owiec/Thomas Harris|Молчание ягнят/Томас Харрис|Das Schweigen der Lämmer/Thomas Harris|Le Silence des agneaux/Thomas Harris",
  tattoo: "The Girl with the Dragon Tattoo/Stieg Larsson|Чоловіки, що ненавидять жінок/Стіґ Ларссон|Mężczyźni, którzy nienawidzą kobiet/Stieg Larsson|Девушка с татуировкой дракона/Стиг Ларссон|Verblendung/Stieg Larsson|Les Hommes qui n'aimaient pas les femmes/Stieg Larsson",
  kiss: "Kiss the Girls/James Patterson|Цілуйте дівчаток/Джеймс Паттерсон|Kolekcjoner/James Patterson|Целуя девушек/Джеймс Паттерсон|...denn zum Küssen sind sie da/James Patterson|Et tombent les filles/James Patterson",
  bourne: "The Bourne Identity/Robert Ludlum|Ідентифікація Борна/Роберт Ладлем|Tożsamość Bourne'a/Robert Ludlum|Идентификация Борна/Роберт Ладлэм|Die Bourne Identität/Robert Ludlum|La Mémoire dans la peau/Robert Ludlum",
  blood: "In Cold Blood/Truman Capote|З холодним серцем/Трумен Капоте|Z zimną krwią/Truman Capote|Хладнокровное убийство/Трумен Капоте|Kaltblütig/Truman Capote|De sang-froid/Truman Capote",
  vinci: "The Da Vinci Code/Dan Brown|Код да Вінчі/Ден Браун|Kod Leonarda da Vinci/Dan Brown|Код да Винчи/Дэн Браун|Sakrileg/Dan Brown|Da Vinci Code/Dan Brown",
  shining: "The Shining/Stephen King|Сяйво/Стівен Кінг|Lśnienie/Stephen King|Сияние/Стивен Кинг|Shining/Stephen King|Shining/Stephen King",
  none: "And Then There Were None/Agatha Christie|І не лишилось жодного/Агата Крісті|I nie było już nikogo/Agatha Christie|И никого не стало/Агата Кристи|Und dann gab's keines mehr/Agatha Christie|Ils étaient dix/Agatha Christie",
  october: "The Hunt for Red October/Tom Clancy|Полювання за «Червоним Жовтнем»/Том Кленсі|Polowanie na Czerwony Październik/Tom Clancy|Охота за «Красным Октябрём»/Том Клэнси|Jagd auf Roter Oktober/Tom Clancy|À la poursuite d'Octobre Rouge/Tom Clancy",
  hound: "The Hound of the Baskervilles/Arthur Conan Doyle|Собака Баскервілів/Артур Конан Дойл|Pies Baskerville'ów/Arthur Conan Doyle|Собака Баскервилей/Артур Конан Дойл|Der Hund der Baskervilles/Arthur Conan Doyle|Le Chien des Baskerville/Arthur Conan Doyle",
  stranger: "The Stranger/Albert Camus|Сторонній/Альбер Камю|Obcy/Albert Camus|Посторонний/Альбер Камю|Der Fremde/Albert Camus|L'Étranger/Albert Camus",
  proust: "In Search of Lost Time/Marcel Proust|У пошуках утраченого часу/Марсель Пруст|W poszukiwaniu straconego czasu/Marcel Proust|В поисках утраченного времени/Марсель Пруст|Auf der Suche nach der verlorenen Zeit/Marcel Proust|À la recherche du temps perdu/Marcel Proust",
  trial: "The Trial/Franz Kafka|Процес/Франц Кафка|Proces/Franz Kafka|Процесс/Франц Кафка|Der Prozess/Franz Kafka|Le Procès/Franz Kafka",
  prince: "The Little Prince/Antoine de Saint-Exupéry|Маленький принц/Антуан де Сент-Екзюпері|Mały Książę/Antoine de Saint-Exupéry|Маленький принц/Антуан де Сент-Экзюпери|Der kleine Prinz/Antoine de Saint-Exupéry|Le Petit Prince/Antoine de Saint-Exupéry",
  fate: "Man's Fate/André Malraux|Доля людська/Андре Мальро|Dola człowiecza/André Malraux|Удел человеческий/Андре Мальро|So lebt der Mensch/André Malraux|La Condition humaine/André Malraux",
  night: "Journey to the End of the Night/Louis-Ferdinand Céline|Подорож на край ночі/Луї-Фердинан Селін|Podróż do kresu nocy/Louis-Ferdinand Céline|Путешествие на край ночи/Луи-Фердинан Селин|Reise ans Ende der Nacht/Louis-Ferdinand Céline|Voyage au bout de la nuit/Louis-Ferdinand Céline",
  grapes: "The Grapes of Wrath/John Steinbeck|Грона гніву/Джон Стейнбек|Grona gniewu/John Steinbeck|Гроздья гнева/Джон Стейнбек|Früchte des Zorns/John Steinbeck|Les Raisins de la colère/John Steinbeck",
  bell: "For Whom the Bell Tolls/Ernest Hemingway|По кому подзвін/Ернест Гемінґвей|Komu bije dzwon/Ernest Hemingway|По ком звонит колокол/Эрнест Хемингуэй|Wem die Stunde schlägt/Ernest Hemingway|Pour qui sonne le glas/Ernest Hemingway",
  meaulnes: "Le Grand Meaulnes/Alain-Fournier|Великий Мольн/Ален-Фурньє|Mój przyjaciel Meaulnes/Alain-Fournier|Большой Мольн/Ален-Фурнье|Der große Meaulnes/Alain-Fournier|Le Grand Meaulnes/Alain-Fournier",
  froth: "Froth on the Daydream/Boris Vian|Піна днів/Борис Віан|Piana dni/Boris Vian|Пена дней/Борис Виан|Der Schaum der Tage/Boris Vian|L'Écume des jours/Boris Vian",
  wild: "Where the Wild Things Are/Maurice Sendak|Там, де живуть чудовиська/Моріс Сендак|Tam, gdzie żyją dzikie stwory/Maurice Sendak|Там, где живут чудовища/Морис Сендак|Wo die wilden Kerle wohnen/Maurice Sendak|Max et les Maximonstres/Maurice Sendak",
  alice: "Alice's Adventures in Wonderland/Lewis Carroll|Аліса в Країні див/Льюїс Керролл|Alicja w Krainie Czarów/Lewis Carroll|Алиса в Стране чудес/Льюис Кэрролл|Alice im Wunderland/Lewis Carroll|Alice au pays des merveilles/Lewis Carroll",
  pippi: "Pippi Longstocking/Astrid Lindgren|Пеппі Довгапанчоха/Астрід Ліндгрен|Pippi Pończoszanka/Astrid Lindgren|Пеппи Длинныйчулок/Астрид Линдгрен|Pippi Langstrumpf/Astrid Lindgren|Fifi Brindacier/Astrid Lindgren",
  hobbit: "The Hobbit/J. R. R. Tolkien|Гобіт/Дж. Р. Р. Толкін|Hobbit/J. R. R. Tolkien|Хоббит/Дж. Р. Р. Толкин|Der Hobbit/J. R. R. Tolkien|Le Hobbit/J. R. R. Tolkien",
  lights: "Northern Lights/Philip Pullman|Північне сяйво/Філіп Пулман|Zorza północna/Philip Pullman|Северное сияние/Филип Пулман|Der goldene Kompass/Philip Pullman|Les Royaumes du Nord/Philip Pullman",
  pooh: "Winnie-the-Pooh/A. A. Milne|Вінні-Пух/А. А. Мілн|Kubuś Puchatek/A. A. Milne|Винни-Пух/А. А. Милн|Pu der Bär/A. A. Milne|Winnie l'ourson/A. A. Milne",
  matilda: "Matilda/Roald Dahl|Матильда/Роальд Дал|Matylda/Roald Dahl|Матильда/Роальд Даль|Matilda/Roald Dahl|Matilda/Roald Dahl",
  gounelle: "God Always Travels Incognito/Laurent Gounelle|Бог завжди подорожує інкогніто/Лоран Гунель|Bóg zawsze podróżuje incognito/Laurent Gounelle|Бог всегда путешествует инкогнито/Лоран Гунель|Gott reist immer inkognito/Laurent Gounelle|Dieu voyage toujours incognito/Laurent Gounelle",
  monk: "The Monk Who Sold His Ferrari/Robin Sharma|Монах, який продав свій «феррарі»/Робін Шарма|Mnich, który sprzedał swoje ferrari/Robin Sharma|Монах, который продал свой «феррари»/Робин Шарма|Der Mönch, der seinen Ferrari verkaufte/Robin Sharma|Le moine qui vendit sa Ferrari/Robin Sharma",
  think: "Think and Grow Rich/Napoleon Hill|Думай і багатій/Наполеон Гілл|Myśl i bogać się/Napoleon Hill|Думай и богатей/Наполеон Хилл|Denke nach und werde reich/Napoleon Hill|Réfléchissez et devenez riche/Napoleon Hill",
  friends: "How to Win Friends and Influence People/Dale Carnegie|Як здобувати друзів і впливати на людей/Дейл Карнегі|Jak zdobyć przyjaciół i zjednać sobie ludzi/Dale Carnegie|Как завоёвывать друзей и оказывать влияние на людей/Дейл Карнеги|Wie man Freunde gewinnt/Dale Carnegie|Comment se faire des amis/Dale Carnegie",
  habits: "The 7 Habits of Highly Effective People/Stephen R. Covey|7 звичок надзвичайно ефективних людей/Стівен Кові|7 nawyków skutecznego działania/Stephen R. Covey|7 навыков высокоэффективных людей/Стивен Кови|Die 7 Wege zur Effektivität/Stephen R. Covey|Les 7 habitudes de ceux qui réalisent tout ce qu'ils entreprennent/Stephen R. Covey",
  atomic: "Atomic Habits/James Clear|Атомні звички/Джеймс Клір|Atomowe nawyki/James Clear|Атомные привычки/Джеймс Клир|Die 1%-Methode/James Clear|Un rien peut tout changer/James Clear",
  richdad: "Rich Dad Poor Dad/Robert Kiyosaki|Багатий тато, бідний тато/Роберт Кійосакі|Bogaty ojciec, biedny ojciec/Robert Kiyosaki|Богатый папа, бедный папа/Роберт Кийосаки|Rich Dad Poor Dad/Robert Kiyosaki|Père riche, père pauvre/Robert Kiyosaki",
  alchemist: "The Alchemist/Paulo Coelho|Алхімік/Пауло Коельйо|Alchemik/Paulo Coelho|Алхимик/Пауло Коэльо|Der Alchimist/Paulo Coelho|L'Alchimiste/Paulo Coelho",
  now: "The Power of Now/Eckhart Tolle|Сила моменту Тепер/Екгарт Толле|Potęga teraźniejszości/Eckhart Tolle|Сила настоящего/Экхарт Толле|Jetzt! Die Kraft der Gegenwart/Eckhart Tolle|Le Pouvoir du moment présent/Eckhart Tolle",
  meaning: "Man's Search for Meaning/Viktor Frankl|Людина в пошуках справжнього сенсу/Віктор Франкл|Człowiek w poszukiwaniu sensu/Viktor Frankl|Сказать жизни «Да!»/Виктор Франкл|...trotzdem Ja zum Leben sagen/Viktor Frankl|Découvrir un sens à sa vie/Viktor Frankl",
  essential: "Essentialism/Greg McKeown|Есенціалізм/Ґреґ Маккеон|Esencjalista/Greg McKeown|Эссенциализм/Грег МакКеон|Essentialismus/Greg McKeown|L'Essentialisme/Greg McKeown",
  secret: "The Secret/Rhonda Byrne|Таємниця/Ронда Берн|Sekret/Rhonda Byrne|Тайна/Ронда Берн|The Secret/Rhonda Byrne|Le Secret/Rhonda Byrne",
  purpose: "The Purpose Driven Life/Rick Warren|Цілеспрямоване життя/Рік Воррен|Życie świadome celu/Rick Warren|Целеустремлённая жизнь/Рик Уоррен|Leben mit Vision/Rick Warren|Une vie motivée par l'essentiel/Rick Warren",
  agreements: "The Four Agreements/Don Miguel Ruiz|Чотири угоди/Дон Мігель Руїс|Cztery umowy/Don Miguel Ruiz|Четыре соглашения/Дон Мигель Руис|Die vier Versprechen/Don Miguel Ruiz|Les Quatre Accords toltèques/Don Miguel Ruiz",
  worry: "How to Stop Worrying and Start Living/Dale Carnegie|Як перестати турбуватися і почати жити/Дейл Карнегі|Jak przestać się martwić i zacząć żyć/Dale Carnegie|Как перестать беспокоиться и начать жить/Дейл Карнеги|Sorge dich nicht – lebe!/Dale Carnegie|Triomphez de vos soucis/Dale Carnegie",
} as const;
export type BookKey = keyof typeof b;
export const isBook = (key: string): key is BookKey => Object.hasOwn(b, key);
// Edition numbers from publishers' and shops' pages, for books the catalogues miss by title.
const numbers: Partial<Record<BookKey, Partial<Record<Locale, string>>>> = {
  mockingbird: { uk: "9786177409525", ru: "9785171047214" },
  outlander: { uk: "9786175484845", pl: "9788365928405" },
  pride: { uk: "9786178383855" },
  wind: { uk: "9786178286675", pl: "9788383610146", fr: "9782072902291" },
  narnia: { uk: "9786171511804" },
  rings: { uk: "9786176642107", de: "9783608988000", fr: "9782267013160" },
  charlotte: { ru: "9785170676187", pl: "9788308061800", en: "9780063448155" },
  potter: { de: "9783551559227", fr: "9782075187541" },
};
export const bestBook = (key: BookKey, locale: Locale) => {
  const [title, author] = b[key].split("|")[bookOrder.indexOf(locale)].split("/");
  return { title, author, isbn: numbers[key]?.[locale] };
};

export const lists: BookKey[][] = [
  ["mockingbird", "outlander", "potter", "pride", "rings", "wind", "charlotte", "women", "narnia", "eyre"],
  ["rings", "hitchhiker", "ender", "dune", "thrones", "y1984", "f451", "foundation", "brave", "gods"],
  ["lambs", "tattoo", "kiss", "bourne", "blood", "vinci", "shining", "none", "october", "hound"],
  ["stranger", "proust", "trial", "prince", "fate", "night", "grapes", "bell", "meaulnes", "froth"],
  ["wild", "alice", "pippi", "prince", "hobbit", "lights", "narnia", "pooh", "charlotte", "matilda"],
  ["habits", "friends", "secret", "think", "purpose", "agreements", "meaning", "now", "worry", "alchemist"],
  // The last one is our own selection, not a ranking: it is shown without places.
  ["gounelle", "monk", "think", "essential", "friends", "habits", "atomic", "richdad", "alchemist", "now", "meaning"],
];
export const ranked = lists.length - 1;

// Covers the catalogues do not have, kept with the app in public/covers/<language>/.
const own: Partial<Record<Locale, readonly BookKey[]>> = {
  uk: ["mockingbird", "outlander", "wind", "narnia", "hitchhiker", "f451", "foundation", "brave", "gods", "tattoo", "blood", "proust", "night", "grapes", "meaulnes", "froth", "pippi", "lights", "agreements", "now", "worry", "alchemist"],
};
export const coverFor = (key: BookKey, locale: Locale) => (own[locale]?.includes(key) ? `/covers/${locale}/${key}.webp` : `/cover/of?b=${key}&l=${locale}&v=6`);

// For each language: the list's name and, under it, whose ranking it is, in the order of `lists`.
export const listWords: Record<Locale, { pick: string; add: string; profile: string; settings: string; names: string[]; notes: string[] }> = {
  uk: { pick: "Список", add: "Натисніть на книгу, щоб додати її.", profile: "Мій профіль", settings: "Налаштування профілю", names: ["Топ-10 у світі", "Фантастика і фентезі", "Трилери й детективи", "Книги XX століття", "Дитячі", "Саморозвиток", "Наш вибір: саморозвиток"], notes: ["Голосування читачів PBS, США, 2018.", "Голосування читачів NPR, США, 2011.", "Голосування читачів NPR, США, 2011.", "Опитування читачів Le Monde і Fnac, Франція, 1999.", "Опитування експертів BBC Culture, 2023.", "Голосування читачів Goodreads, без маловідомих книг.", "Добірка BamBookClub."] },
  pl: { pick: "Lista", add: "Kliknij książkę, aby ją dodać.", profile: "Mój profil", settings: "Ustawienia profilu", names: ["Top 10 na świecie", "Fantastyka i fantasy", "Thrillery i kryminały", "Książki XX wieku", "Dla dzieci", "Rozwój osobisty", "Nasz wybór: rozwój"], notes: ["Głosowanie czytelników PBS, USA, 2018.", "Głosowanie czytelników NPR, USA, 2011.", "Głosowanie czytelników NPR, USA, 2011.", "Ankieta czytelników Le Monde i Fnac, Francja, 1999.", "Ankieta ekspertów BBC Culture, 2023.", "Głosowanie czytelników Goodreads, bez mało znanych książek.", "Wybór BamBookClub."] },
  en: { pick: "List", add: "Tap a book to add it.", profile: "My profile", settings: "Profile settings", names: ["World top 10", "Science fiction and fantasy", "Thrillers and crime", "Books of the 20th century", "Children's", "Self-development", "Our picks: self-development"], notes: ["PBS readers' vote, USA, 2018.", "NPR readers' vote, USA, 2011.", "NPR readers' vote, USA, 2011.", "Le Monde and Fnac readers' poll, France, 1999.", "BBC Culture poll of experts, 2023.", "Goodreads readers' vote, little-known books left out.", "A BamBookClub selection."] },
  ru: { pick: "Список", add: "Нажмите на книгу, чтобы добавить её.", profile: "Мой профиль", settings: "Настройки профиля", names: ["Топ-10 в мире", "Фантастика и фэнтези", "Триллеры и детективы", "Книги XX века", "Детские", "Саморазвитие", "Наш выбор: саморазвитие"], notes: ["Голосование читателей PBS, США, 2018.", "Голосование читателей NPR, США, 2011.", "Голосование читателей NPR, США, 2011.", "Опрос читателей Le Monde и Fnac, Франция, 1999.", "Опрос экспертов BBC Culture, 2023.", "Голосование читателей Goodreads, без малоизвестных книг.", "Подборка BamBookClub."] },
  de: { pick: "Liste", add: "Tippe auf ein Buch, um es hinzuzufügen.", profile: "Mein Profil", settings: "Profileinstellungen", names: ["Top 10 weltweit", "Science-Fiction und Fantasy", "Thriller und Krimis", "Bücher des 20. Jahrhunderts", "Kinderbücher", "Persönliche Entwicklung", "Unsere Auswahl: Entwicklung"], notes: ["Leserabstimmung von PBS, USA, 2018.", "Leserabstimmung von NPR, USA, 2011.", "Leserabstimmung von NPR, USA, 2011.", "Leserumfrage von Le Monde und Fnac, Frankreich, 1999.", "Expertenumfrage von BBC Culture, 2023.", "Leserabstimmung auf Goodreads, ohne wenig bekannte Bücher.", "Auswahl von BamBookClub."] },
  fr: { pick: "Liste", add: "Touchez un livre pour l'ajouter.", profile: "Mon profil", settings: "Réglages du profil", names: ["Top 10 mondial", "Science-fiction et fantasy", "Thrillers et polars", "Livres du XXe siècle", "Jeunesse", "Développement personnel", "Notre choix : développement"], notes: ["Vote des lecteurs de PBS, États-Unis, 2018.", "Vote des lecteurs de NPR, États-Unis, 2011.", "Vote des lecteurs de NPR, États-Unis, 2011.", "Sondage des lecteurs du Monde et de la Fnac, 1999.", "Sondage d'experts de BBC Culture, 2023.", "Vote des lecteurs de Goodreads, sans les livres peu connus.", "Une sélection BamBookClub."] },
};
