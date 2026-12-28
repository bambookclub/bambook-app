insert into users(id,google_id,email,meta) values('u1','g1','anna@example.com','{"full_name":"Анна Читатель"}');
insert into sessions values('YotJ2W3N6XpDDdT1l3BYmeCalo95NJHktwTK4zpA3AI','u1','2030-01-01T00:00:00Z');
insert into profiles(id,display_name,locale) values('u1','Анна','ru');
insert into books(id,user_id,title,author,status,rating,finished_on,genre) values('b0','u1','Мастер и Маргарита','Автор книги','finished',5,'2026-01-10','fiction');
insert into books(id,user_id,title,author,status,rating,finished_on,genre) values('b1','u1','Солярис','Автор книги','reading',null,null,'fiction');
insert into books(id,user_id,title,author,status,rating,finished_on,genre) values('b2','u1','Лавр','Автор книги','planned',null,null,'fiction');
insert into books(id,user_id,title,author,status,rating,finished_on,genre) values('b3','u1','Дюна','Автор книги','finished',3.5,'2026-04-10','fiction');
insert into books(id,user_id,title,author,status,rating,finished_on,genre) values('b4','u1','Убить пересмешника','Автор книги','finished',5,'2026-05-10','fiction');
insert into books(id,user_id,title,author,status,rating,finished_on,genre) values('b5','u1','Сто лет одиночества','Автор книги','owned',null,null,'fiction');
insert into books(id,user_id,title,author,status,rating,finished_on,genre) values('b6','u1','Пикник на обочине','Автор книги','finished',4,'2026-07-10','fiction');
insert into books(id,user_id,title,author,status,rating,finished_on,genre) values('b7','u1','Маленький принц','Автор книги','reading',null,null,'fiction');
insert into books(id,user_id,title,author,status,rating,finished_on,genre) values('b8','u1','1984','Автор книги','planned',null,null,'fiction');
insert into books(id,user_id,title,author,status,rating,finished_on,genre) values('b9','u1','Война и мир','Автор книги','finished',4.5,'2026-10-10','fiction');
insert into books(id,user_id,title,author,status,rating,finished_on,genre) values('b10','u1','Автостопом по галактике','Автор книги','finished',4,'2026-11-10','fiction');
insert into books(id,user_id,title,author,status,rating,finished_on,genre) values('b11','u1','Имя розы','Автор книги','owned',null,null,'fiction');
insert into notes(user_id,book_id,kind,body) values('u1','b0','quote','Пример цитаты для проверки');
update users set meta='{"full_name":"Анна Читатель","bb_profile":{"rules":"2026-12-25.2","country":"PL","city":"Warszawa","age":"35-44"}}' where id='u1';
insert into users(id,google_id,email,meta) values('00000000-0000-4000-8000-000000000002','g2','oleg@example.com','{}');
insert into profiles(id,display_name,locale) values('00000000-0000-4000-8000-000000000002','Олег Книголюб-Длинноеимя','ru');
insert into friendships(requester_id,addressee_id,accepted) values('00000000-0000-4000-8000-000000000002','u1',1);
insert into sharing(user_id,counts,ratings,shelf) values('00000000-0000-4000-8000-000000000002',1,1,'all');
insert into books(id,user_id,title,author,status,rating,finished_on) values('00000000-0000-4000-8000-000000000100','00000000-0000-4000-8000-000000000002','Хоббит','Автор','finished',4.5,'2026-05-01');
insert into books(id,user_id,title,author,status,rating,finished_on) values('00000000-0000-4000-8000-000000000101','00000000-0000-4000-8000-000000000002','451 градус по Фаренгейту','Автор','finished',4.5,'2026-05-01');
insert into books(id,user_id,title,author,status,rating,finished_on) values('00000000-0000-4000-8000-000000000102','00000000-0000-4000-8000-000000000002','Очень длинное название книги, чтобы проверить перенос строк на узком экране','Автор','finished',4.5,'2026-05-01');
insert into books(id,user_id,title,author,status) values('00000000-0000-4000-8000-000000000200','u1','Обломов','Гончаров','owned');
insert into clubs(id,owner_id,name,invite_code,book,meet_at) values('00000000-0000-4000-8000-000000000300','u1','Клуб четверговых читателей','00000000-0000-4000-8000-000000000301','Мастер и Маргарита','2027-01-10T18:00');
insert into club_members(club_id,user_id,progress) values('00000000-0000-4000-8000-000000000300','00000000-0000-4000-8000-000000000002',60);
insert into club_posts(club_id,user_id,body) values('00000000-0000-4000-8000-000000000300','00000000-0000-4000-8000-000000000002','Дочитал до середины, очень нравится. Давайте встретимся в четверг вечером и обсудим первые двенадцать глав.');
insert into club_posts(club_id,user_id,body,is_spoiler) values('00000000-0000-4000-8000-000000000300','u1','Кот в конце улетает вместе со свитой.',1);
insert into offers(book_id,user_id,kind,title,author,name,lang,country,city) values('00000000-0000-4000-8000-000000000200','u1','give','Обломов','Гончаров','Анна','ru','PL','Warszawa');
insert into offer_requests(book_id,from_id,name,accepted) values('00000000-0000-4000-8000-000000000200','00000000-0000-4000-8000-000000000002','Олег',1);
insert into offer_messages(book_id,from_id,author_id,body) values('00000000-0000-4000-8000-000000000200','00000000-0000-4000-8000-000000000002','00000000-0000-4000-8000-000000000002','Здравствуйте! Книга ещё свободна?');
insert into offer_messages(book_id,from_id,author_id,body) values('00000000-0000-4000-8000-000000000200','00000000-0000-4000-8000-000000000002','u1','Да, могу отдать в субботу около метро Центрум.');
insert into offer_messages(book_id,from_id,author_id,body) values('00000000-0000-4000-8000-000000000200','00000000-0000-4000-8000-000000000002','00000000-0000-4000-8000-000000000002','Отлично, буду в 12:00. Оченьдлинноесловобезпробеловчтобыпроверитьпереносвсообщенииипузырькечата');
insert into books(id,user_id,title,author,status,rating,finished_on,genre) values('00000000-0000-4000-8000-000000000400','u1','Властелин колец: Возвращение короля','Дж. Р. Р. Толкин','finished',4.5,'2026-12-01','fantasy');
insert into notes(user_id,book_id,kind,body) values('u1','00000000-0000-4000-8000-000000000400','quote','Пример длинной цитаты для проверки того, как она переносится на разных экранах.');
insert into reading_log(book_id,user_id,day,pos,total) values('b1','u1','2026-12-20',80,320),('b1','u1','2026-12-22',98,320),('b7','u1','2026-12-24',10,100),('b1','u1','2026-12-26',122,320);
insert into users(id,google_id,email,meta) values('00000000-0000-4000-8000-000000000009','g9','sim@example.com','{"bb_profile":{"country":"PL","city":"Warszawa","age":""}}');
insert into profiles(id,display_name,locale) values('00000000-0000-4000-8000-000000000009','Книжный_кот','ru');
insert into sharing(user_id,similar) values('00000000-0000-4000-8000-000000000009',1);
insert into books(id,user_id,title,author,status,rating,finished_on) values
 ('sim1','00000000-0000-4000-8000-000000000009','Мастер и Маргарита','Автор книги','finished',5,'2026-02-01'),
 ('sim2','00000000-0000-4000-8000-000000000009','Дюна','Автор книги','finished',5,'2026-03-01'),
 ('sim3','00000000-0000-4000-8000-000000000009','Цветы для Элджернона','Дэниел Киз','finished',5,'2026-04-01'),
 ('sim4','00000000-0000-4000-8000-000000000009','Над пропастью во ржи','Джером Сэлинджер','finished',4.5,'2026-05-01'),
 ('sim5','00000000-0000-4000-8000-000000000009','Очень длинное название книги, чтобы проверить перенос строк на узком экране','Автор с очень длинной фамилией Константинопольский','finished',4,'2026-06-01');
insert into users(id,google_id,email,meta) values('00000000-0000-4000-8000-000000000019','g19','new@example.com','{"full_name":"Нина Новая"}');
insert into profiles(id,display_name,locale) values('00000000-0000-4000-8000-000000000019','Нина Новая','ru');
insert into sessions values('70aiMM-wwIf92Ig7yYmj6qJTQo-fYDMzXgzucXPEKpI','00000000-0000-4000-8000-000000000019','2030-01-01T00:00:00Z');
