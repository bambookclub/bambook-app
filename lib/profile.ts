import type { Locale } from "@/lib/i18n";

// Age is asked as a group, never as a date of birth. 16 is the lowest allowed.
export const ages = ["16-17", "18-24", "25-34", "35-44", "45-54", "55+"] as const;

export const countries = ("AD AE AL AM AR AT AU AZ BA BD BE BG BR BY CA CH CL CN CO CY CZ DE DK DZ EE EG ES FI FR GB GE GR HR HU " +
  "ID IE IL IN IS IT JP KE KG KR KZ LI LT LU LV MA MC MD ME MK MT MX MY NG NL NO NZ PE PH PK PL PT RO RS RU SA SE SG SI SK " +
  "SM TH TJ TM TN TR TW UA US UZ VN ZA").split(" ");

/** What the person told us; kept with the sign-in record, so it is deleted and exported with the account. */
export type About = { country: string; city: string; age: string; rules?: string; rulesAt?: string };
export const about = (metadata: Record<string, unknown> | undefined) => (metadata?.bb_profile ?? null) as About | null;

/** Only our own pages in the same language may be a destination after saving. */
export const safeNext = (value: string, locale: string) =>
  new RegExp(`^/${locale}/((friend|join)/[0-9a-f-]{36}|books|books/top|year|swap|friends|clubs|profile)$`, "i").test(value) ? value : `/${locale}/books`;

type Words = { title: string; nickname: string; nicknameHint: string; country: string; city: string; optional: string; age: string; adult: string; save: string; why: string; fill: string; edit: string };
const w = (v: string[]): Words => ({ title: v[0], nickname: v[1], nicknameHint: v[2], country: v[3], city: v[4], optional: v[5], age: v[6], adult: v[7], save: v[8], why: v[9], fill: v[10], edit: v[11] });

export const profileWords: Record<Locale, Words> = {
  uk: w(["Мій профіль", "Нікнейм", "Його бачать друзі та учасники клубів.", "Країна", "Місто", "необов'язково", "Вікова група", "Мені вже виповнилося 16 років", "Зберегти", "Країна, місто та вік потрібні для загальної статистики. Іншим людям їх не показуємо.", "Спочатку заповніть профіль", "Змінити профіль"]),
  pl: w(["Mój profil", "Pseudonim", "Widzą go znajomi i członkowie klubów.", "Kraj", "Miasto", "opcjonalnie", "Grupa wiekowa", "Mam ukończone 16 lat", "Zapisz", "Kraj, miasto i wiek służą do ogólnych statystyk. Nie pokazujemy ich innym osobom.", "Najpierw uzupełnij profil", "Edytuj profil"]),
  en: w(["My profile", "Nickname", "Friends and club members see it.", "Country", "City", "optional", "Age group", "I am at least 16 years old", "Save", "Country, city and age are used for overall statistics. Other people do not see them.", "Fill in your profile first", "Edit profile"]),
  ru: w(["Мой профиль", "Никнейм", "Его видят друзья и участники клубов.", "Страна", "Город", "необязательно", "Возрастная группа", "Мне уже исполнилось 16 лет", "Сохранить", "Страна, город и возраст нужны для общей статистики. Другим людям их не показываем.", "Сначала заполните профиль", "Изменить профиль"]),
  de: w(["Mein Profil", "Spitzname", "Freunde und Clubmitglieder sehen ihn.", "Land", "Stadt", "optional", "Altersgruppe", "Ich bin mindestens 16 Jahre alt", "Speichern", "Land, Stadt und Alter dienen der allgemeinen Statistik. Andere sehen sie nicht.", "Fülle zuerst dein Profil aus", "Profil bearbeiten"]),
  fr: w(["Mon profil", "Pseudo", "Visible par vos amis et les membres des clubs.", "Pays", "Ville", "facultatif", "Tranche d'âge", "J'ai au moins 16 ans", "Enregistrer", "Le pays, la ville et l'âge servent aux statistiques générales. Les autres ne les voient pas.", "Remplissez d'abord votre profil", "Modifier le profil"]),
};
