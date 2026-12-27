// A shared year card in a Latin-script language must not carry a Cyrillic name.
// Spelling a name letter by letter gets foreign authors wrong ("Stiven King"),
// so the usual Latin form is listed here: Latin, Russian, Ukrainian.
const names = `Stephen King|Стивен Кинг|Стівен Кінг
Victor Hugo|Виктор Гюго|Віктор Гюго
John P. Strelecky|Джон П. Стрелеки,Джон Стрелеки|Джон П. Стрелекі,Джон Стрелекі
J. K. Rowling|Джоан Роулинг,Дж. К. Роулинг|Джоан Роулінг,Дж. К. Ролінг,Джоан Ролінг
George Orwell|Джордж Оруэлл|Джордж Орвелл
Erich Maria Remarque|Эрих Мария Ремарк,Эрих Ремарк|Еріх Марія Ремарк,Еріх Ремарк
Ernest Hemingway|Эрнест Хемингуэй|Ернест Гемінґвей,Ернест Хемінгуей,Ернест Гемінгвей
Agatha Christie|Агата Кристи|Агата Крісті
Arthur Conan Doyle|Артур Конан Дойл,Артур Конан Дойль|Артур Конан Дойл,Артур Конан Дойль
J. R. R. Tolkien|Джон Толкин,Дж. Р. Р. Толкин|Джон Толкін,Дж. Р. Р. Толкін
Ray Bradbury|Рэй Брэдбери|Рей Бредбері
Oscar Wilde|Оскар Уайльд|Оскар Вайлд,Оскар Уайльд
Jane Austen|Джейн Остин|Джейн Остін
Charles Dickens|Чарльз Диккенс|Чарлз Дікенс,Чарльз Діккенс
Mark Twain|Марк Твен|Марк Твен
Jules Verne|Жюль Верн|Жуль Верн
Alexandre Dumas|Александр Дюма|Александр Дюма,Олександр Дюма
Antoine de Saint-Exupéry|Антуан де Сент-Экзюпери|Антуан де Сент-Екзюпері
Jack London|Джек Лондон|Джек Лондон
F. Scott Fitzgerald|Фрэнсис Скотт Фицджеральд|Френсіс Скотт Фіцджеральд
J. D. Salinger|Джером Сэлинджер,Дж. Д. Сэлинджер|Джером Селінджер,Дж. Д. Селінджер
Daniel Keyes|Дэниел Киз|Деніел Кіз
Paulo Coelho|Пауло Коэльо|Пауло Коельйо
Gabriel García Márquez|Габриэль Гарсиа Маркес|Габріель Гарсія Маркес
Haruki Murakami|Харуки Мураками|Харукі Муракамі
Dan Brown|Дэн Браун|Ден Браун
George R. R. Martin|Джордж Мартин,Джордж Р. Р. Мартин|Джордж Мартін,Джордж Р. Р. Мартін
Andrzej Sapkowski|Анджей Сапковский|Анджей Сапковський
Franz Kafka|Франц Кафка|Франц Кафка
Aldous Huxley|Олдос Хаксли|Олдос Гакслі,Олдос Хакслі
Kurt Vonnegut|Курт Воннегут|Курт Воннегут
Harper Lee|Харпер Ли|Гарпер Лі,Харпер Лі
Khaled Hosseini|Халед Хоссейни|Халед Госсейні,Халед Хоссейні
Yuval Noah Harari|Юваль Ной Харари|Ювал Ной Харарі
Fyodor Dostoevsky|Федор Достоевский|Федір Достоєвський
Leo Tolstoy|Лев Толстой|Лев Толстой
Anton Chekhov|Антон Чехов|Антон Чехов
Mikhail Bulgakov|Михаил Булгаков|Михайло Булгаков
Taras Shevchenko|Тарас Шевченко|Тарас Шевченко
Ivan Franko|Иван Франко|Іван Франко
Lesya Ukrainka|Леся Украинка|Леся Українка
Lina Kostenko|Лина Костенко|Ліна Костенко
Serhiy Zhadan|Сергей Жадан|Сергій Жадан
Valerian Pidmohylny|Валерьян Подмогильный|Валер'ян Підмогильний
Mykhailo Kotsiubynsky|Михаил Коцюбинский|Михайло Коцюбинський`;

const key = (name: string) => name.toLowerCase().replace(/ё/g, "е").replace(/[’ʼ`]/g, "'").split(/[\s.,]+/).filter(Boolean).sort().join(" ");

const known = new Map<string, string>(names.split("\n").flatMap((line) => {
  const [latin, ...other] = line.split("|");
  return other.join(",").split(",").map((n) => [key(n), latin] as [string, string]);
}));

// Writers who are not listed are looked up in Wikidata (free, no key): a writer, novelist, poet,
// children's or science fiction author whose Russian or Ukrainian name has all the same words.
const api = "https://www.wikidata.org/w/api.php?format=json&";
const writers = "haswbstatement:P106=Q36180|P106=Q6625963|P106=Q49757|P106=Q4853732|P106=Q18844224";
type Term = { value: string };
type Entity = { labels?: Record<string, Term>; aliases?: Record<string, Term[]> };

const ask = async (query: string, load: typeof fetch) => {
  const res = await load(api + query, {
    headers: { "User-Agent": "BamBookClub (bambookclub.app@gmail.com)" },
    signal: AbortSignal.timeout(3000),
  });
  if (!res.ok) throw new Error(`wikidata ${res.status}`);
  return res.json();
};

/** Initials are left out: catalogues write them or skip them. */
const words = (name: string) => key(name).split(" ").filter((word) => word.length > 1);

async function lookUp(author: string, load: typeof fetch) {
  const found = await ask(`action=query&list=search&srlimit=1&srsearch=${encodeURIComponent(`${author} ${writers}`)}`, load) as { query?: { search?: { title: string }[] } };
  const id = found.query?.search?.[0]?.title;
  if (!id) return "";
  const data = await ask(`action=wbgetentities&ids=${id}&props=labels%7Caliases&languages=en%7Cmul%7Cru%7Cuk`, load) as { entities?: Record<string, Entity> };
  const { labels = {}, aliases = {} } = data.entities?.[id] ?? {};
  const cyrillic = ["ru", "uk"].flatMap((l) => [labels[l], ...(aliases[l] ?? [])]).filter(Boolean).map((term) => words(term.value));
  const wanted = words(author);
  if (!wanted.length || !cyrillic.some((name) => wanted.every((word) => name.includes(word)))) return "";
  const latin = (labels.en ?? labels.mul)?.value ?? "";
  return /\p{Script=Cyrillic}/u.test(latin) ? "" : latin;
}

/** The author as a card in this language may show it; "" when we do not know the Latin form. */
export async function cardAuthor(author: string, locale: string, load: typeof fetch = fetch) {
  if (locale === "uk" || locale === "ru" || !/\p{Script=Cyrillic}/u.test(author)) return author;
  return known.get(key(author)) ?? lookUp(author, load).catch(() => "");
}
