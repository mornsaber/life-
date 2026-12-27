/**
 * Books people read, by year and language: a short real list of the decade's big sellers and
 * talked-about books in each major language, the penny dreadfuls, dime novels and pulps, the
 * comics (Tintin 1929, Action Comics 1938, Astro Boy 1952, Astérix 1959), and the books that
 * were banned where and when (BANS), or put on the Catholic Index (INDEX, abolished 1966).
 *
 * Data only, no imports.
 *
 * Each book: { id, year, title, author, lang, kind, world?, until? }
 *   lang   the language it was written in, as in world/Countries.js (English, French, ...)
 *   kind   novel | kids | comic | dreadful | dime | pulp | nonfiction | poetry | play
 *   world  translated widely: read everywhere from two years after it came out.
 *          Approximation: real translation dates varied from months to decades.
 *   until  a periodical's last year (the pulps, the dreadfuls, the EC horror comics).
 *
 * Approximation: "bestseller" lists only began with The Bookman (America, 1895) and
 * Publishers Weekly (1912); for earlier decades these are the books the period itself
 * talked about and bought.
 */
const B = (year, title, author, lang, kind = 'novel', opts = {}) => ({ id: slug(title), year, title, author, lang, kind, ...opts });
function slug(s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40).replace(/^-|-$/g, ''); }
const W = { world: true };

export const BOOKS = [
  // ---- English ----
  B(1800, 'Castle Rackrent', 'Maria Edgeworth', 'English'),
  B(1813, 'Pride and Prejudice', 'Jane Austen', 'English', 'novel', W),
  B(1814, 'Waverley', 'Walter Scott', 'English', 'novel', W),
  B(1818, 'Frankenstein', 'Mary Shelley', 'English', 'novel', W),
  B(1819, 'Ivanhoe', 'Walter Scott', 'English', 'novel', W),
  B(1826, 'The Last of the Mohicans', 'James Fenimore Cooper', 'English', 'novel', W),
  B(1837, 'The Pickwick Papers', 'Charles Dickens', 'English', 'novel', W),
  B(1838, 'Oliver Twist', 'Charles Dickens', 'English', 'novel', W),
  B(1843, 'A Christmas Carol', 'Charles Dickens', 'English', 'novel', W),
  B(1845, 'Varney the Vampire', 'James Malcolm Rymer', 'English', 'dreadful', { until: 1900 }),
  B(1846, 'The String of Pearls (Sweeney Todd)', 'James Malcolm Rymer and Thomas Peckett Prest', 'English', 'dreadful', { until: 1900 }),
  B(1847, 'Jane Eyre', 'Charlotte Brontë', 'English', 'novel', W),
  B(1847, 'Wuthering Heights', 'Emily Brontë', 'English'),
  B(1848, 'Vanity Fair', 'William Makepeace Thackeray', 'English'),
  B(1850, 'The Wide, Wide World', 'Susan Warner', 'English'),
  B(1850, 'The Scarlet Letter', 'Nathaniel Hawthorne', 'English'),
  B(1851, 'Moby-Dick', 'Herman Melville', 'English'),
  B(1852, 'Uncle Tom\'s Cabin', 'Harriet Beecher Stowe', 'English', 'novel', W),
  B(1853, 'Bleak House', 'Charles Dickens', 'English'),
  B(1857, 'Tom Brown\'s School Days', 'Thomas Hughes', 'English'),
  B(1860, 'The Woman in White', 'Wilkie Collins', 'English'),
  B(1860, 'Malaeska, the Indian Wife of the White Hunter', 'Ann S. Stephens', 'English', 'dime', { until: 1915 }),
  B(1861, 'Great Expectations', 'Charles Dickens', 'English', 'novel', W),
  B(1861, 'East Lynne', 'Ellen Wood', 'English'),
  B(1862, 'Lady Audley\'s Secret', 'Mary Elizabeth Braddon', 'English'),
  B(1865, 'Alice\'s Adventures in Wonderland', 'Lewis Carroll', 'English', 'kids', W),
  B(1868, 'Little Women', 'Louisa May Alcott', 'English', 'kids', W),
  B(1868, 'The Moonstone', 'Wilkie Collins', 'English'),
  B(1872, 'Middlemarch', 'George Eliot', 'English'),
  B(1877, 'Black Beauty', 'Anna Sewell', 'English', 'kids', W),
  B(1877, 'Deadwood Dick, the Prince of the Road', 'Edward L. Wheeler', 'English', 'dime', { until: 1915 }),
  B(1880, 'Ben-Hur', 'Lew Wallace', 'English'),
  B(1883, 'Treasure Island', 'Robert Louis Stevenson', 'English', 'kids', W),
  B(1885, 'Adventures of Huckleberry Finn', 'Mark Twain', 'English', 'novel', W),
  B(1885, 'King Solomon\'s Mines', 'H. Rider Haggard', 'English'),
  B(1886, 'Strange Case of Dr Jekyll and Mr Hyde', 'Robert Louis Stevenson', 'English', 'novel', W),
  B(1886, 'Little Lord Fauntleroy', 'Frances Hodgson Burnett', 'English', 'kids'),
  B(1888, 'Looking Backward', 'Edward Bellamy', 'English'),
  B(1892, 'The Adventures of Sherlock Holmes', 'Arthur Conan Doyle', 'English', 'novel', W),
  B(1894, 'The Jungle Book', 'Rudyard Kipling', 'English', 'kids', W),
  B(1894, 'Trilby', 'George du Maurier', 'English'),
  B(1897, 'Dracula', 'Bram Stoker', 'English', 'novel', W),
  B(1898, 'The War of the Worlds', 'H. G. Wells', 'English', 'novel', W),
  B(1900, 'The Wonderful Wizard of Oz', 'L. Frank Baum', 'English', 'kids'),
  B(1902, 'The Hound of the Baskervilles', 'Arthur Conan Doyle', 'English', 'novel', W),
  B(1903, 'The Call of the Wild', 'Jack London', 'English', 'novel', W),
  B(1906, 'The Jungle', 'Upton Sinclair', 'English'),
  B(1908, 'Anne of Green Gables', 'L. M. Montgomery', 'English', 'kids'),
  B(1908, 'The Wind in the Willows', 'Kenneth Grahame', 'English', 'kids'),
  B(1912, 'Tarzan of the Apes', 'Edgar Rice Burroughs', 'English'),
  B(1912, 'Riders of the Purple Sage', 'Zane Grey', 'English'),
  B(1913, 'Pollyanna', 'Eleanor H. Porter', 'English', 'kids'),
  B(1915, 'The Thirty-Nine Steps', 'John Buchan', 'English'),
  B(1919, 'The Sheik', 'E. M. Hull', 'English'),
  B(1920, 'Main Street', 'Sinclair Lewis', 'English'),
  B(1920, 'Black Mask', 'the pulp magazine', 'English', 'pulp', { until: 1951 }),
  B(1922, 'Ulysses', 'James Joyce', 'English'),
  B(1923, 'Weird Tales', 'the pulp magazine', 'English', 'pulp', { until: 1954 }),
  B(1925, 'The Great Gatsby', 'F. Scott Fitzgerald', 'English'),
  B(1926, 'Lolly Willowes', 'Sylvia Townsend Warner', 'English'),
  B(1926, 'Winnie-the-Pooh', 'A. A. Milne', 'English', 'kids', W),
  B(1926, 'Amazing Stories', 'the pulp magazine', 'English', 'pulp', { until: 1956 }),
  B(1928, 'Lady Chatterley\'s Lover', 'D. H. Lawrence', 'English'),
  B(1931, 'The Good Earth', 'Pearl S. Buck', 'English'),
  B(1932, 'Brave New World', 'Aldous Huxley', 'English', 'novel', W),
  B(1934, 'Murder on the Orient Express', 'Agatha Christie', 'English', 'novel', W),
  B(1934, 'Tropic of Cancer', 'Henry Miller', 'English'),
  B(1936, 'Gone with the Wind', 'Margaret Mitchell', 'English', 'novel', W),
  B(1936, 'How to Win Friends and Influence People', 'Dale Carnegie', 'English', 'nonfiction', W),
  B(1937, 'The Hobbit', 'J. R. R. Tolkien', 'English', 'kids', W),
  B(1938, 'Rebecca', 'Daphne du Maurier', 'English'),
  B(1938, 'Action Comics #1 (Superman)', 'Jerry Siegel and Joe Shuster', 'English', 'comic'),
  B(1938, 'The Beano', 'D. C. Thomson', 'English', 'comic'),
  B(1939, 'The Grapes of Wrath', 'John Steinbeck', 'English'),
  B(1940, 'Native Son', 'Richard Wright', 'English'),
  B(1940, 'For Whom the Bell Tolls', 'Ernest Hemingway', 'English'),
  B(1943, 'A Tree Grows in Brooklyn', 'Betty Smith', 'English'),
  B(1944, 'Forever Amber', 'Kathleen Winsor', 'English'),
  B(1945, 'Animal Farm', 'George Orwell', 'English', 'novel', W),
  B(1948, 'The Naked and the Dead', 'Norman Mailer', 'English'),
  B(1949, 'Nineteen Eighty-Four', 'George Orwell', 'English', 'novel', W),
  B(1950, 'Tales from the Crypt', 'EC Comics', 'English', 'comic', { until: 1955 }),
  B(1951, 'The Catcher in the Rye', 'J. D. Salinger', 'English'),
  B(1952, 'The Old Man and the Sea', 'Ernest Hemingway', 'English', 'novel', W),
  B(1954, 'Lord of the Flies', 'William Golding', 'English'),
  B(1954, 'The Lord of the Rings', 'J. R. R. Tolkien', 'English', 'novel', W),
  B(1955, 'Lolita', 'Vladimir Nabokov', 'English'),
  B(1956, 'Peyton Place', 'Grace Metalious', 'English'),
  B(1957, 'On the Road', 'Jack Kerouac', 'English'),
  B(1960, 'To Kill a Mockingbird', 'Harper Lee', 'English', 'novel', W),
  B(1961, 'Catch-22', 'Joseph Heller', 'English'),
  B(1962, 'Amazing Fantasy #15 (Spider-Man)', 'Stan Lee and Steve Ditko', 'English', 'comic'),
  B(1963, 'The Spy Who Came in from the Cold', 'John le Carré', 'English'),
  B(1966, 'Valley of the Dolls', 'Jacqueline Susann', 'English'),
  B(1966, 'In Cold Blood', 'Truman Capote', 'English', 'nonfiction'),
  B(1969, 'The Godfather', 'Mario Puzo', 'English', 'novel', W),
  B(1970, 'Love Story', 'Erich Segal', 'English'),
  B(1972, 'Watership Down', 'Richard Adams', 'English'),
  B(1974, 'Jaws', 'Peter Benchley', 'English'),
  B(1976, 'Roots', 'Alex Haley', 'English'),
  B(1977, 'The Thorn Birds', 'Colleen McCullough', 'English'),
  B(1979, 'Burger\'s Daughter', 'Nadine Gordimer', 'English'),
  B(1979, 'The Hitchhiker\'s Guide to the Galaxy', 'Douglas Adams', 'English'),
  B(1981, 'Midnight\'s Children', 'Salman Rushdie', 'English'),
  B(1982, 'The Color Purple', 'Alice Walker', 'English'),
  B(1986, 'It', 'Stephen King', 'English'),
  B(1986, 'Maus', 'Art Spiegelman', 'English', 'comic', W),
  B(1987, 'Watchmen', 'Alan Moore and Dave Gibbons', 'English', 'comic'),
  B(1987, 'Beloved', 'Toni Morrison', 'English'),
  B(1987, 'Spycatcher', 'Peter Wright', 'English', 'nonfiction'),
  B(1988, 'A Brief History of Time', 'Stephen Hawking', 'English', 'nonfiction', W),
  B(1988, 'The Satanic Verses', 'Salman Rushdie', 'English'),
  B(1990, 'Jurassic Park', 'Michael Crichton', 'English', 'novel', W),
  B(1992, 'The Bridges of Madison County', 'Robert James Waller', 'English'),
  B(1996, 'The Deep End of the Ocean', 'Jacquelyn Mitchard', 'English'),
  B(1996, 'Bridget Jones\'s Diary', 'Helen Fielding', 'English'),
  B(1997, 'Harry Potter and the Philosopher\'s Stone', 'J. K. Rowling', 'English', 'kids', W),
  B(1997, 'The God of Small Things', 'Arundhati Roy', 'English'),
  B(2003, 'The Da Vinci Code', 'Dan Brown', 'English', 'novel', W),
  B(2003, 'The Kite Runner', 'Khaled Hosseini', 'English'),
  B(2005, 'Twilight', 'Stephenie Meyer', 'English', 'novel', W),
  B(2006, 'The Road', 'Cormac McCarthy', 'English'),
  B(2008, 'The Hunger Games', 'Suzanne Collins', 'English', 'kids', W),
  B(2008, 'The White Tiger', 'Aravind Adiga', 'English'),
  B(2009, 'Wolf Hall', 'Hilary Mantel', 'English'),
  B(2011, 'Fifty Shades of Grey', 'E. L. James', 'English', 'novel', W),
  B(2012, 'Gone Girl', 'Gillian Flynn', 'English'),
  B(2012, 'The Fault in Our Stars', 'John Green', 'English'),
  B(2016, 'It Ends with Us', 'Colleen Hoover', 'English'),
  B(2018, 'Where the Crawdads Sing', 'Delia Owens', 'English'),
  B(2018, 'Normal People', 'Sally Rooney', 'English'),
  B(2020, 'The Midnight Library', 'Matt Haig', 'English'),
  B(2022, 'Lessons in Chemistry', 'Bonnie Garmus', 'English'),
  B(2023, 'Fourth Wing', 'Rebecca Yarros', 'English'),
  // ---- French (and Belgian) ----
  B(1830, 'Le Rouge et le Noir', 'Stendhal', 'French'),
  B(1831, 'Notre-Dame de Paris', 'Victor Hugo', 'French', 'novel', W),
  B(1843, 'Les Mystères de Paris', 'Eugène Sue', 'French', 'novel', W),
  B(1844, 'Les Trois Mousquetaires', 'Alexandre Dumas', 'French', 'novel', W),
  B(1846, 'Le Comte de Monte-Cristo', 'Alexandre Dumas', 'French', 'novel', W),
  B(1857, 'Madame Bovary', 'Gustave Flaubert', 'French', 'novel', W),
  B(1862, 'Les Misérables', 'Victor Hugo', 'French', 'novel', W),
  B(1870, 'Vingt mille lieues sous les mers', 'Jules Verne', 'French', 'novel', W),
  B(1873, 'Le Tour du monde en quatre-vingts jours', 'Jules Verne', 'French', 'novel', W),
  B(1885, 'Germinal', 'Émile Zola', 'French', 'novel', W),
  B(1885, 'Bel-Ami', 'Guy de Maupassant', 'French'),
  B(1907, 'Arsène Lupin, gentleman-cambrioleur', 'Maurice Leblanc', 'French'),
  B(1911, 'Fantômas', 'Pierre Souvestre and Marcel Allain', 'French'),
  B(1913, 'Le Grand Meaulnes', 'Alain-Fournier', 'French'),
  B(1913, 'Du côté de chez Swann', 'Marcel Proust', 'French'),
  B(1929, 'Tintin au pays des Soviets', 'Hergé', 'French', 'comic'),
  B(1942, 'L\'Étranger', 'Albert Camus', 'French', 'novel', W),
  B(1943, 'Le Petit Prince', 'Antoine de Saint-Exupéry', 'French', 'kids', W),
  B(1949, 'Le Deuxième Sexe', 'Simone de Beauvoir', 'French', 'nonfiction'),
  B(1954, 'Bonjour tristesse', 'Françoise Sagan', 'French'),
  B(1959, 'Astérix le Gaulois (in Pilote)', 'René Goscinny and Albert Uderzo', 'French', 'comic', W),
  B(1984, 'L\'Amant', 'Marguerite Duras', 'French'),
  B(2006, 'Les Bienveillantes', 'Jonathan Littell', 'French'),
  B(2010, 'La Carte et le Territoire', 'Michel Houellebecq', 'French'),
  // ---- German ----
  B(1812, 'Kinder- und Hausmärchen', 'the Brothers Grimm', 'German', 'kids', W),
  B(1845, 'Der Struwwelpeter', 'Heinrich Hoffmann', 'German', 'kids'),
  B(1855, 'Soll und Haben', 'Gustav Freytag', 'German'),
  B(1865, 'Max und Moritz', 'Wilhelm Busch', 'German', 'kids'),
  B(1893, 'Winnetou', 'Karl May', 'German'),
  B(1901, 'Buddenbrooks', 'Thomas Mann', 'German'),
  B(1924, 'Der Zauberberg', 'Thomas Mann', 'German'),
  B(1929, 'Im Westen nichts Neues', 'Erich Maria Remarque', 'German', 'novel', W),
  B(1929, 'Emil und die Detektive', 'Erich Kästner', 'German', 'kids'),
  B(1929, 'Berlin Alexanderplatz', 'Alfred Döblin', 'German'),
  B(1959, 'Die Blechtrommel', 'Günter Grass', 'German', 'novel', W),
  B(1973, 'Momo', 'Michael Ende', 'German', 'kids'),
  B(1979, 'Die unendliche Geschichte', 'Michael Ende', 'German', 'kids', W),
  B(1985, 'Das Parfum', 'Patrick Süskind', 'German', 'novel', W),
  B(1995, 'Der Vorleser', 'Bernhard Schlink', 'German'),
  B(2005, 'Die Vermessung der Welt', 'Daniel Kehlmann', 'German'),
  B(2012, 'Er ist wieder da', 'Timur Vermes', 'German'),
  // ---- Spanish ----
  B(1867, 'María', 'Jorge Isaacs', 'Spanish'),
  B(1872, 'El gaucho Martín Fierro', 'José Hernández', 'Spanish', 'poetry'),
  B(1885, 'La Regenta', 'Leopoldo Alas, "Clarín"', 'Spanish'),
  B(1887, 'Fortunata y Jacinta', 'Benito Pérez Galdós', 'Spanish'),
  B(1929, 'Doña Bárbara', 'Rómulo Gallegos', 'Spanish'),
  B(1963, 'Rayuela', 'Julio Cortázar', 'Spanish'),
  B(1963, 'La ciudad y los perros', 'Mario Vargas Llosa', 'Spanish'),
  B(1967, 'Cien años de soledad', 'Gabriel García Márquez', 'Spanish', 'novel', W),
  B(1982, 'La casa de los espíritus', 'Isabel Allende', 'Spanish', 'novel', W),
  B(1989, 'Como agua para chocolate', 'Laura Esquivel', 'Spanish'),
  B(2001, 'La sombra del viento', 'Carlos Ruiz Zafón', 'Spanish', 'novel', W),
  B(2009, 'El tiempo entre costuras', 'María Dueñas', 'Spanish'),
  // ---- Portuguese ----
  B(1857, 'O Guarani', 'José de Alencar', 'Portuguese'),
  B(1881, 'Memórias Póstumas de Brás Cubas', 'Machado de Assis', 'Portuguese'),
  B(1899, 'Dom Casmurro', 'Machado de Assis', 'Portuguese'),
  B(1902, 'Os Sertões', 'Euclides da Cunha', 'Portuguese', 'nonfiction'),
  B(1937, 'Capitães da Areia', 'Jorge Amado', 'Portuguese'),
  B(1958, 'Gabriela, Cravo e Canela', 'Jorge Amado', 'Portuguese'),
  B(1988, 'O Alquimista', 'Paulo Coelho', 'Portuguese', 'novel', W),
  B(1995, 'Ensaio sobre a Cegueira', 'José Saramago', 'Portuguese'),
  // ---- Italian ----
  B(1827, 'I promessi sposi', 'Alessandro Manzoni', 'Italian'),
  B(1883, 'Le avventure di Pinocchio', 'Carlo Collodi', 'Italian', 'kids', W),
  B(1886, 'Cuore', 'Edmondo De Amicis', 'Italian', 'kids'),
  B(1947, 'Se questo è un uomo', 'Primo Levi', 'Italian', 'nonfiction'),
  B(1958, 'Il Gattopardo', 'Giuseppe Tomasi di Lampedusa', 'Italian'),
  B(1980, 'Il nome della rosa', 'Umberto Eco', 'Italian', 'novel', W),
  B(2011, 'L\'amica geniale', 'Elena Ferrante', 'Italian', 'novel', W),
  // ---- Russian ----
  B(1833, 'Eugene Onegin', 'Alexander Pushkin', 'Russian', 'poetry'),
  B(1842, 'Dead Souls', 'Nikolai Gogol', 'Russian'),
  B(1862, 'Fathers and Sons', 'Ivan Turgenev', 'Russian'),
  B(1866, 'Crime and Punishment', 'Fyodor Dostoevsky', 'Russian', 'novel', W),
  B(1869, 'War and Peace', 'Leo Tolstoy', 'Russian', 'novel', W),
  B(1878, 'Anna Karenina', 'Leo Tolstoy', 'Russian', 'novel', W),
  B(1880, 'The Brothers Karamazov', 'Fyodor Dostoevsky', 'Russian'),
  B(1928, 'And Quiet Flows the Don', 'Mikhail Sholokhov', 'Russian'),
  B(1934, 'How the Steel Was Tempered', 'Nikolai Ostrovsky', 'Russian'),
  B(1957, 'Doctor Zhivago', 'Boris Pasternak', 'Russian', 'novel', W),
  B(1962, 'One Day in the Life of Ivan Denisovich', 'Aleksandr Solzhenitsyn', 'Russian', 'novel', W),
  B(1967, 'The Master and Margarita', 'Mikhail Bulgakov', 'Russian'),
  B(1973, 'The Gulag Archipelago', 'Aleksandr Solzhenitsyn', 'Russian', 'nonfiction', W),
  B(1999, 'Generation P', 'Victor Pelevin', 'Russian'),
  // ---- Japanese ----
  B(1887, 'Ukigumo (Drifting Clouds)', 'Futabatei Shimei', 'Japanese'),
  B(1905, 'I Am a Cat', 'Natsume Sōseki', 'Japanese'),
  B(1906, 'Botchan', 'Natsume Sōseki', 'Japanese'),
  B(1914, 'Kokoro', 'Natsume Sōseki', 'Japanese'),
  B(1937, 'Snow Country', 'Kawabata Yasunari', 'Japanese'),
  B(1948, 'No Longer Human', 'Dazai Osamu', 'Japanese'),
  B(1952, 'Tetsuwan Atomu (Astro Boy)', 'Tezuka Osamu', 'Japanese', 'comic'),
  B(1984, 'Dragon Ball', 'Toriyama Akira', 'Japanese', 'comic', W),
  B(1987, 'Norwegian Wood', 'Murakami Haruki', 'Japanese', 'novel', W),
  B(1988, 'Kitchen', 'Yoshimoto Banana', 'Japanese'),
  B(1997, 'One Piece', 'Oda Eiichirō', 'Japanese', 'comic', W),
  B(2009, '1Q84', 'Murakami Haruki', 'Japanese', 'novel', W),
  // ---- Chinese ----
  B(1800, 'Dream of the Red Chamber', 'Cao Xueqin', 'Mandarin'),
  B(1918, 'A Madman\'s Diary', 'Lu Xun', 'Mandarin'),
  B(1922, 'The True Story of Ah Q', 'Lu Xun', 'Mandarin'),
  B(1933, 'Family', 'Ba Jin', 'Mandarin'),
  B(1937, 'Rickshaw Boy', 'Lao She', 'Mandarin'),
  B(1947, 'Fortress Besieged', 'Qian Zhongshu', 'Mandarin'),
  B(1964, 'Quotations from Chairman Mao (the Little Red Book)', 'Mao Zedong', 'Mandarin', 'nonfiction'),
  B(1986, 'Red Sorghum', 'Mo Yan', 'Mandarin'),
  B(1993, 'To Live', 'Yu Hua', 'Mandarin'),
  B(2008, 'The Three-Body Problem', 'Liu Cixin', 'Mandarin', 'novel', W),
  // ---- Hindi and Bengali (India) ----
  B(1910, 'Gitanjali', 'Rabindranath Tagore', 'Hindi', 'poetry'),
  B(1917, 'Devdas', 'Sarat Chandra Chattopadhyay', 'Hindi'),
  B(1936, 'Godaan', 'Premchand', 'Hindi'),
  // ---- Arabic ----
  B(1913, 'Zaynab', 'Muhammad Husayn Haykal', 'Arabic'),
  B(1956, 'Palace Walk (the Cairo Trilogy)', 'Naguib Mahfouz', 'Arabic'),
  B(1959, 'Children of Gebelawi', 'Naguib Mahfouz', 'Arabic'),
  B(1966, 'Season of Migration to the North', 'Tayeb Salih', 'Arabic'),
  B(2002, 'The Yacoubian Building', 'Alaa Al Aswany', 'Arabic'),
];
// Gitanjali and Devdas were written in Bengali; Approximation: India's readers are one market here.

export const BOOK_BY_ID = Object.fromEntries(BOOKS.map((b) => [b.id, b]));

const USSR = ['RU', 'UA', 'BY', 'LT', 'LV', 'EE', 'GE', 'AM', 'AZ', 'KZ', 'UZ', 'KG', 'TJ', 'TM', 'MD'];
const BLOC = ['PL', 'CZ', 'SK', 'HU', 'RO', 'BG', 'AL'];
const SV_BANS = ['IN', 'PK', 'BD', 'IR', 'EG', 'SA', 'SD', 'LK', 'KE', 'TZ', 'ZA', 'MY', 'ID', 'QA', 'SO', 'TH', 'SG', 'VE'];

/**
 * Bans by book: [from, until (exclusive), countries, why]. The year range is when owning or
 * reading it was against the law, or the book could not be had there.
 */
export const BANS = {
  // United States v. One Book Called Ulysses (Judge Woolsey, 6 December 1933): import from 1934.
  ulysses: [[1922, 1934, ['US'], 'seized as obscene by the Post Office and Customs'], [1922, 1936, ['GB'], 'seized by Customs as obscene, until the Bodley Head edition of 1936']],
  // R v Penguin Books (November 1960); Grove Press v. Christenberry (1959); Australia until 1965.
  'lady-chatterley-s-lover': [[1928, 1960, ['GB', 'IE', 'NZ', 'ZA'], 'banned as obscene'], [1928, 1959, ['US', 'CA'], 'banned as obscene'], [1928, 1965, ['AU'], 'banned by the Customs censor']],
  // Grove Press v. Gerstein (1964).
  'tropic-of-cancer': [[1934, 1964, ['US'], 'banned as obscene'], [1934, 1961, ['GB'], 'banned as obscene']],
  // France banned the Olympia Press edition 1956–58; Weidenfeld published in London in 1959.
  lolita: [[1956, 1959, ['FR'], 'banned by the Interior Ministry'], [1955, 1959, ['GB'], 'seized by Customs']],
  // Approximation: Ireland's Censorship Board banned it in 1932; the 1967 Act lifted old bans.
  'brave-new-world': [[1932, 1967, ['IE'], 'banned by the Censorship of Publications Board']],
  // The burnings of 10 May 1933: Remarque, Döblin and the rest.
  'im-westen-nichts-neues': [[1933, 1945, ['DE'], 'burned and banned by the Nazis'], [1938, 1945, ['AT', 'CZ'], 'banned by the Nazis']],
  'berlin-alexanderplatz': [[1933, 1945, ['DE'], 'burned and banned by the Nazis'], [1938, 1945, ['AT', 'CZ'], 'banned by the Nazis']],
  // Approximation: Thomas Mann's books were banned once he was stripped of citizenship (1936).
  buddenbrooks: [[1936, 1945, ['DE', 'AT'], 'banned by the Nazis']],
  'der-zauberberg': [[1936, 1945, ['DE', 'AT'], 'banned by the Nazis']],
  // Orwell, Pasternak and Solzhenitsyn: printed in the Soviet Union only under glasnost.
  'animal-farm': [[1945, 1988, [...USSR, ...BLOC], 'banned: anti-Soviet'], [1949, 9999, ['CN', 'KP'], 'banned']],
  'nineteen-eighty-four': [[1949, 1988, [...USSR, ...BLOC], 'banned: anti-Soviet'], [1949, 9999, ['KP'], 'banned']],
  'doctor-zhivago': [[1957, 1988, [...USSR, ...BLOC], 'refused by Novy Mir and banned; published in Milan']],
  // Published in Novy Mir in 1962; withdrawn from the libraries in 1974, when Solzhenitsyn was exiled.
  'one-day-in-the-life-of-ivan-denisovich': [[1974, 1989, USSR, 'withdrawn from the libraries when its author was exiled']],
  'the-gulag-archipelago': [[1973, 1989, [...USSR, ...BLOC], 'banned: published in Paris, read in samizdat']],
  // Banned in India (October 1988) and across much of the Muslim world; the fatwa of 14 February 1989.
  'the-satanic-verses': [[1988, 9999, SV_BANS, 'banned as blasphemous']],
  // Serialised in Al-Ahram in 1959; in book form in Egypt only in 2006.
  'children-of-gebelawi': [[1959, 2006, ['EG'], 'banned at al-Azhar\'s insistence']],
  // Banned in South Africa in 1979, unbanned months later.
  'burger-s-daughter': [[1979, 1980, ['ZA'], 'banned as "undesirable" by the Directorate of Publications']],
  // The government's injunctions against the MI5 memoir (1987–88).
  spycatcher: [[1987, 1989, ['GB'], 'barred by injunction: the government said it broke the Official Secrets Act']],
};

/** The Catholic Index of Forbidden Books (Index Librorum Prohibitorum), abolished in June 1966. */
export const INDEX = { 'madame-bovary': 1864, 'les-miserables': 1864, 'notre-dame-de-paris': 1834, germinal: 1894, 'le-deuxieme-sexe': 1956, 'les-trois-mousquetaires': 1863, 'le-comte-de-monte-cristo': 1863, 'le-rouge-et-le-noir': 1864 };
export const INDEX_UNTIL = 1966;
