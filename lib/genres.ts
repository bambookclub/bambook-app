import type { Locale } from "@/lib/i18n";

export const genres = ["fiction", "classic", "fantasy", "scifi", "detective", "thriller", "romance", "historical", "poetry", "children", "horror", "biography", "selfhelp", "business", "psychology", "science", "history", "other"] as const;
export type Genre = (typeof genres)[number];
export const isGenre = (v: unknown): v is Genre => (genres as readonly unknown[]).includes(v);

const list: Record<Locale, string> = {
  uk: "Проза|Класика|Фентезі|Фантастика|Детектив|Трилер|Романи про кохання|Історичний роман|Поезія|Дитячі|Жахи|Біографії|Саморозвиток|Бізнес|Психологія|Наука|Історія|Інше",
  pl: "Proza|Klasyka|Fantasy|Science fiction|Kryminał|Thriller|Romans|Powieść historyczna|Poezja|Dla dzieci|Horror|Biografie|Rozwój osobisty|Biznes|Psychologia|Nauka|Historia|Inne",
  en: "Fiction|Classics|Fantasy|Science fiction|Crime|Thriller|Romance|Historical fiction|Poetry|Children's|Horror|Biography|Self-help|Business|Psychology|Science|History|Other",
  ru: "Проза|Классика|Фэнтези|Фантастика|Детектив|Триллер|Романы о любви|Исторический роман|Поэзия|Детские|Ужасы|Биографии|Саморазвитие|Бизнес|Психология|Наука|История|Другое",
  de: "Belletristik|Klassiker|Fantasy|Science-Fiction|Krimi|Thriller|Liebesroman|Historischer Roman|Lyrik|Kinderbücher|Horror|Biografien|Ratgeber|Wirtschaft|Psychologie|Wissenschaft|Geschichte|Sonstiges",
  fr: "Littérature|Classiques|Fantasy|Science-fiction|Policier|Thriller|Romance|Roman historique|Poésie|Jeunesse|Horreur|Biographies|Développement personnel|Économie|Psychologie|Sciences|Histoire|Autre",
};
export const genreName = (locale: Locale, genre: Genre) => list[locale].split("|")[genres.indexOf(genre)];

type Words = { sort: string; added: string; year: string; author: string; genre: string; rating: string; title: string; none: string; detect: string; detectHint: string; yearRead: string; genreOne: string; covers: string; list: string; table: string; yearCol: string; book: string };
const w = (v: string): Words => {
  const [sort, added, year, author, genre, rating, title, none, detect, detectHint, yearRead, genreOne, covers, list, table, yearCol, book] = v.split("|");
  return { sort, added, year, author, genre, rating, title, none, detect, detectHint, yearRead, genreOne, covers, list, table, yearCol, book };
};
export const sortWords: Record<Locale, Words> = {
  uk: w("Порядок|Усі книги|За роками|За авторами|За жанрами|За оцінкою|За назвою|Не вказано|Визначити жанри|ШІ визначить жанр за назвою й автором. Помилку можна виправити на сторінці книги.|Коли прочитано (рік)|Жанр|Обкладинки|Список|Таблиця|Рік|Книга"),
  pl: w("Kolejność|Wszystkie|Według lat|Według autorów|Według gatunków|Według oceny|Według tytułu|Nie podano|Ustal gatunki|AI ustali gatunek po tytule i autorze. Błąd poprawisz na stronie książki.|Rok przeczytania|Gatunek|Okładki|Lista|Tabela|Rok|Książka"),
  en: w("Order|All books|By year|By author|By genre|By rating|By title|Not set|Find genres|AI guesses the genre from title and author. You can correct it on the book's page.|Year read|Genre|Covers|List|Table|Year|Book"),
  ru: w("Порядок|Все книги|По годам|По авторам|По жанрам|По оценке|По названию|Не указано|Определить жанры|ИИ определит жанр по названию и автору. Ошибку можно исправить на странице книги.|Когда прочитано (год)|Жанр|Обложки|Список|Таблица|Год|Книга"),
  de: w("Reihenfolge|Alle Bücher|Nach Jahr|Nach Autor|Nach Genre|Nach Bewertung|Nach Titel|Nicht angegeben|Genres bestimmen|Die KI schätzt das Genre nach Titel und Autor. Fehler kannst du auf der Buchseite korrigieren.|Gelesen im Jahr|Genre|Cover|Liste|Tabelle|Jahr|Buch"),
  fr: w("Ordre|Tous les livres|Par année|Par auteur|Par genre|Par note|Par titre|Non précisé|Trouver les genres|L'IA devine le genre d'après le titre et l'auteur. Corrigez sur la page du livre.|Année de lecture|Genre|Couvertures|Liste|Tableau|Année|Livre"),
};
