/**
 * Hand-written half of the sample archive. The family is fictional; the places,
 * archives and historical events around them are real.
 *
 * People are keyed by ahnentafel number: 1 is the home person, 2n is the father
 * of n and 2n+1 the mother. build-sample.mjs fills in everyone in between.
 *
 * Inline markup in prose:  [[personId|label]]  links a person,  {{sourceId}}  cites a source.
 * People here are addressed as #<ahnentafel>, resolved to ids at build time.
 */

export const places = [
  ['ulvik', 'Ulvik, Hardanger', 'Norway', 60.569, 6.915, 'A fjord-end parish of steep farms. The Espeland holding sat 280 metres above the water, reached by a path the family called “the ladder”.'],
  ['voss', 'Voss', 'Norway', 60.629, 6.415, 'The market town over the mountain, where Ulvik farms sold butter and found wives.'],
  ['granvin', 'Granvin', 'Norway', 60.525, 6.722, 'Neighbouring parish on the next arm of the fjord.'],
  ['bergen', 'Bergen', 'Norway', 60.393, 5.324, 'Port of departure. The emigration protocols kept by the police here record the family leaving in April 1912.'],
  ['liverpool', 'Liverpool', 'England', 53.408, -2.992, 'A change of ship for most Scandinavian emigrants, and three nights in a boarding house for this one.'],
  ['ellis', 'Ellis Island, New York', 'United States', 40.6995, -74.0396, 'Port of arrival, 2 May 1912.'],
  ['duluth', 'Duluth, Minnesota', 'United States', 46.7867, -92.1005, 'Iron ore, timber and grain at the head of Lake Superior. Home to three generations of Halvorsens.'],
  ['cloquet', 'Cloquet, Minnesota', 'United States', 46.7216, -92.4594, 'Lumber town destroyed by the fires of 12 October 1918.'],
  ['elbeuf', 'Elbeuf, Normandy', 'France', 49.2866, 1.0028, 'Where Leif Halvorsen was killed in August 1944, twenty kilometres from the parish Jeanne Perrin left in 1669.'],
  ['strathnaver', 'Strathnaver, Sutherland', 'Scotland', 58.36, -4.23, 'A populated valley until the evictions of 1814 and 1819.'],
  ['bettyhill', 'Bettyhill, Sutherland', 'Scotland', 58.527, -4.222, 'Coastal village where many of the evicted were resettled on small crofts.'],
  ['wick', 'Wick, Caithness', 'Scotland', 58.439, -3.094, 'In the 1860s, one of the busiest herring ports in Europe.'],
  ['thurso', 'Thurso, Caithness', 'Scotland', 58.593, -3.522, 'Northernmost town of the Scottish mainland.'],
  ['halifax', 'Halifax, Nova Scotia', 'Canada', 44.649, -63.575, 'Where the Sinclairs landed in 1923, and where Margaret met Arne in 1952.'],
  ['lajes', 'Lajes do Pico, Azores', 'Portugal', 38.397, -28.255, 'Whaling village on the south coast of Pico, under the volcano.'],
  ['madalena', 'Madalena, Pico', 'Portugal', 38.535, -28.526, 'Vineyards in black lava walls, facing Faial across the channel.'],
  ['horta', 'Horta, Faial', 'Portugal', 38.536, -28.628, 'Harbour where American whalers took on Azorean crew.'],
  ['newbedford', 'New Bedford, Massachusetts', 'United States', 41.636, -70.934, 'Whaling port turned mill city. The Avilas lived within six streets for sixty years.'],
  ['quebec', 'Québec City', 'Canada', 46.814, -71.208, 'Landing place of the filles du roi, and home of the notary who wrote the 1669 marriage contract.'],
  ['riviereouelle', 'Rivière-Ouelle, Québec', 'Canada', 47.433, -70.017, 'Seigneurie on the south shore, settled in the 1670s.'],
  ['kamouraska', 'Kamouraska, Québec', 'Canada', 47.566, -69.866, 'Long-lot farms running down to the St Lawrence eel weirs.'],
  ['rouen', 'Rouen, Normandy', 'France', 49.443, 1.099, 'Parish of Saint-Maclou, birthplace of Jeanne Perrin.'],
  ['larochelle', 'La Rochelle, Aunis', 'France', 46.16, -1.151, 'Embarkation port for indentured men bound for New France.'],
  ['lowell', 'Lowell, Massachusetts', 'United States', 42.633, -71.316, 'Cotton mills and the French-speaking tenements of Little Canada.'],
  ['boston', 'Boston, Massachusetts', 'United States', 42.36, -71.058, 'Where Erik and Marianne met, in a university library, in 1984.'],
  ['portland', 'Portland, Maine', 'United States', 43.659, -70.257, 'Clara’s birthplace and home.'],
].map(([id, name, country, lat, lng, note]) => ({ id, name, country, lat, lng, note }));

export const lineages = [
  { id: 'halvorsen', label: 'Halvorsen', region: 'Hardanger, Norway', head: 4 },
  { id: 'sinclair', label: 'Sinclair', region: 'Caithness & Sutherland, Scotland', head: 5 },
  { id: 'avila', label: 'Avila', region: 'Pico, Azores', head: 6 },
  { id: 'valcourt', label: 'Valcourt', region: 'Kamouraska, Québec', head: 7 },
];

const p = (given, surname, birth, birthPlace, death, deathPlace, occupation, extra = {}) =>
  ({ given, surname, birth, birthPlace, death, deathPlace, occupation, ...extra });

/** Curated ancestors by ahnentafel number. Unlisted fields are generated. */
export const ancestors = {
  1: p('Clara', 'Halvorsen', '1991-03-14', 'portland', null, null, 'Book conservator', {
    living: true,
    story: [
      'Clara repairs old books for a living, which is how this project began. In 2016 her aunt Ingrid sent her a biscuit tin of letters to “see if anything could be done about the mould”. Under the letters was a folded sheet in her great-great-grandmother’s hand, and nobody left in the family could read it.',
      'She learned enough Norwegian to read that one letter. It took a winter. This archive is what the winter turned into: four families, five languages, and a line of paper running back to a tax list of 1645.',
    ],
    notes: ['Ingrid still holds the original tin. Ask about the unidentified photographs at the bottom before anyone tidies them.'],
  }),
  2: p('Erik', 'Halvorsen', '1958-06-02', 'duluth', null, null, 'Civil engineer', {
    living: true,
    story: [
      'Erik grew up on the hillside above Duluth harbour, close enough to tell the ore boats apart by their horns. He studied engineering in Boston and spent most of his career on bridges, a choice he blames on the Aerial Lift.',
      'He met [[#3|Marianne Avila]] in 1984 when both reached for the only copy of the same tide table. They married the following year and moved to Portland for a job that was meant to last eighteen months.',
    ],
  }),
  3: p('Marianne', 'Avila', '1961-09-23', 'newbedford', null, null, 'Marine biologist', {
    living: true,
    story: [
      'Marianne is the great-granddaughter of a whaleman and has spent her working life counting whales. She was the first of the Avilas to finish university, and the last to grow up in the house on Rivet Street.',
      'Her childhood was conducted in three languages: Portuguese with her father’s mother, French with her mother’s, English on the stairs between.',
    ],
  }),
  4: p('Arne', 'Halvorsen', '1927-01-19', 'duluth', '2004-11-08', 'duluth', 'Great Lakes ship’s engineer', {
    story: [
      'Arne was the youngest of [[#8|Nils]] and Signe’s sons, seventeen when the telegram came about his brother Leif. His mother made him promise to stay off the front lines. He kept the letter of it: he joined the merchant marine the week he turned eighteen.{{src-telegram}}',
      'In November 1952 his ship put into Halifax for a boiler repair that took nine days. On the third he cut his hand, and the nurse who stitched it was [[#5|Margaret Sinclair]]. He wrote to her from every port for seventeen months.',
      'Arne worked the ore boats out of Duluth until 1987. In retirement he built clinker rowing boats in the garage, on the pattern his grandfather had carried over in his head from Ulvik. Four still float.',
    ],
    notes: ['His engine-room notebooks (1949–1987) are with Erik. Weather, coal, and very occasionally a feeling.'],
    sources: ['src-telegram', 'src-ingrid'],
  }),
  5: p('Margaret', 'Sinclair', '1931-08-30', 'halifax', '2015-02-17', 'duluth', 'Nurse', {
    story: [
      'Margaret was born in Halifax eight years after her parents landed there from Wick. She trained at the Victoria General and could, her children said, silence a ward by entering it.',
      'She married [[#4|Arne Halvorsen]] in Halifax in April 1954, in a borrowed veil and her own shoes, and moved to a city where she knew one person. By 1960 she was running the night shift at St Luke’s in Duluth.',
      'She kept her mother’s Bible, with its record of births at Strathnaver, wrapped in a pillowcase at the top of the linen cupboard. Everything known about the Mackay line starts with that page.{{src-bible}}',
    ],
    sources: ['src-bible', 'src-ingrid'],
  }),
  6: p('Joseph', 'Avila', '1929-05-11', 'newbedford', '1998-07-04', 'newbedford', 'Scallop fisherman', {
    native: 'José Silveira de Ávila',
    story: [
      'Baptised José, enrolled in school as Joseph, and known on the docks as Joe Pico. His parents had worked in the mills so that he would not have to go to sea. He went to sea.',
      'Joseph fished scallops out of New Bedford for thirty-eight years and lost one boat and no men. When the Capelinhos volcano buried the villages of western Faial in 1957–58, he signed for two cousins under the Azorean Refugee Act and housed them in the front room until 1961.',
      'He met [[#7|Hélène Valcourt]] at a parish dance where neither spoke the other’s first language. They settled on English as neutral ground.',
    ],
    sources: ['src-rosa-recipe', 'src-marianne'],
  }),
  7: p('Hélène', 'Valcourt', '1934-12-01', 'lowell', '2019-10-22', 'newbedford', 'Schoolteacher', {
    story: [
      'Hélène grew up in Little Canada, four storeys above the Merrimack, in a building where the stairwell notices were in French. She was the first in her line to be born outside Québec in 265 years, and the first to be paid for work she liked.',
      'She taught third grade in New Bedford from 1956 to 1994. Former pupils still turn up at the door with their own children’s homework.',
      'It was Hélène who first wrote to the archives in Québec, in 1971, and received by return a photocopy of the marriage contract of [[#3584|Mathurin Valcourt]] and [[#3585|Jeanne Perrin]].{{src-contract}} She framed it and hung it over the telephone.',
    ],
    sources: ['src-contract', 'src-marianne'],
  }),
  8: p('Nils', 'Halvorsen', '1898-02-06', 'ulvik', '1971-09-12', 'duluth', 'Dock foreman', {
    native: 'Nils Halvorsen Espeland',
    story: [
      'Nils was fourteen when the family left Ulvik. In the Bergen police protocol he is “Nils Halvorsen Espeland, farm boy”. In New York the farm name was dropped, and a patronymic that should have lasted one generation became a surname for good.{{src-emigrant}}',
      'He was working on the Duluth docks before that first winter was out. On 12 October 1918, when fire took Cloquet and thirty other communities, he drove a borrowed truck into the smoke three times and came out with nineteen people. He never spoke about the fourth trip.',
      'Nils and Signe had five children. Their eldest, Leif, was killed in Normandy in 1944 serving with a battalion raised from Norwegian speakers. Nils stopped speaking Norwegian at home that autumn, which is why, seventy years later, nobody could read the letters.',
    ],
    notes: ['The figure of nineteen comes from the Duluth News Tribune of 20 October 1918 and from Ingrid independently. The fourth trip is Ingrid only.'],
    sources: ['src-emigrant', 'src-natural', 'src-ingrid'],
  }),
  9: p('Signe', 'Tveit', '1901-07-21', 'duluth', '1983-03-30', 'duluth', 'Seamstress', {
    story: [
      'Signe’s parents came from Voss a generation before the Halvorsens and considered them newcomers. She sewed sails, then awnings, then wedding dresses, and claimed the stitches were the same.',
      'She kept the telegram of September 1944 in her sewing machine drawer, where she would see it every working day.{{src-telegram}}',
    ],
    sources: ['src-telegram'],
  }),
  10: p('Duncan', 'Sinclair', '1896-10-03', 'wick', '1962-01-25', 'halifax', 'Cooper, later shipyard carpenter', {
    story: [
      'Duncan was apprenticed at thirteen to make herring barrels, a trade that had twenty good years left in it. By 1921 the German and Russian markets were gone and the curing yards at Wick stood half empty.',
      'He and [[#11|Flora]] sailed for Halifax in April 1923 with two trunks and his tools. He worked in the shipyards there until 1959. The barrel he made as his apprentice piece is an umbrella stand in Portland.',
    ],
  }),
  11: p('Flora', 'Mackay', '1899-04-15', 'bettyhill', '1978-12-09', 'halifax', 'Herring gutter', {
    story: [
      'After the war Flora followed the herring fleet down the coast each summer, Lerwick to Great Yarmouth, gutting up to sixty fish a minute with her fingers wrapped in strips of flour sack.',
      'She was raised on her great-grandfather’s account of the burning of Strathnaver, and she corrected people who called it an improvement.{{src-napier}} She spoke Gaelic to her hens and to no one else after 1950.',
    ],
    sources: ['src-napier', 'src-bible'],
  }),
  12: p('Manuel', 'Avila', '1897-11-29', 'lajes', '1969-06-16', 'newbedford', 'Weaver', {
    native: 'Manuel Silveira de Ávila',
    story: [
      'Manuel left Pico in 1915 at seventeen, one of four boys from the same street. His father had chased sperm whales in an open boat and wanted a different sort of danger for him.',
      'He found it in the weave rooms of a New Bedford cotton mill. When New Bedford’s textile workers struck in April 1928 against a ten per cent cut, he carried soup and leaflets for six months. The strike was broken in October. He was rehired in January, at the lower rate.{{src-millcard}}',
    ],
    sources: ['src-millcard'],
  }),
  13: p('Rosa', 'Machado', '1902-01-06', 'horta', '1989-08-02', 'newbedford', 'Spinner', {
    native: 'Rosa da Conceição Machado',
    story: [
      'Rosa crossed alone in 1920 to join a brother who had failed to mention he was moving to California. She found a room, a job at the spinning frames and, within eighteen months, [[#12|Manuel]].',
      'She baked massa sovada for the whole of Rivet Street every Easter. The recipe card, written down in 1962 at her daughter-in-law’s insistence, gives the flour as “enough”.{{src-rosa-recipe}}',
    ],
    sources: ['src-rosa-recipe'],
  }),
  14: p('Armand', 'Valcourt', '1903-05-27', 'kamouraska', '1974-02-11', 'lowell', 'Loom fixer', {
    story: [
      'Armand was born the seventh of nine on a strip of farm ten arpents long and too narrow to divide again. He took the train to Lowell in 1922 with a cousin’s address on the back of a holy card.',
      'He fixed looms at the Boott Mill for thirty-one years, and played fiddle at every wedding in Little Canada whether or not he had been asked.',
    ],
  }),
  15: p('Yvonne', 'Michaud', '1908-09-09', 'riviereouelle', '1991-01-30', 'lowell', 'Boarding-house keeper'),
  16: p('Halvor', 'Olsen Espeland', '1868-05-17', 'ulvik', '1941-12-19', 'duluth', 'Farmer, later boatbuilder', {
    story: [
      'Halvor was the last of his line to farm Espeland, and the one who left it. The farm fed six in a good year and there were nine at the table. In April 1912 he sold his share to a cousin for the price of seven steerage tickets.{{src-emigrant}}',
      'They sailed from Bergen on the 13th. News of the Titanic reached them in Liverpool, two days before they were due to board. [[#17|Ingeborg]] wanted to turn round. Halvor pointed out that there was nothing left to turn round to.',
      'In Duluth he built small boats in a shed on Park Point, by eye, without drawings. He is said to have disliked only two things about America: the coffee, and the flatness.',
    ],
    notes: ['The cousin’s descendants still hold the farm. Correspondence with them since 2018 has corrected several dates here.'],
    sources: ['src-emigrant', 'src-letter', 'src-ulvik'],
  }),
  17: p('Ingeborg', 'Larsdatter Hakestad', '1872-08-04', 'ulvik', '1950-02-26', 'duluth', 'Farmwife, midwife’s assistant', {
    story: [
      'The letter that started this archive is Ingeborg’s. She wrote it to her sister Brita in January 1913, during her first Minnesota winter, and it was never sent; the address is complete, the stamp is not.{{src-letter}}',
      'She writes about the cold, about Nils’s wages, about a neighbour who has lent her a stove. Then, in the middle of a paragraph about potatoes: “I do not dream of home. I dream of the ladder, and I am always going up.”',
    ],
    sources: ['src-letter', 'src-emigrant'],
  }),
  22: p('Hugh', 'Mackay', '1866-03-12', 'bettyhill', '1938-05-20', 'bettyhill', 'Crofter and fisherman'),
  24: p('António', 'Silveira de Ávila', '1865-06-13', 'lajes', '1931-09-03', 'lajes', 'Whaleman, harpooner', {
    story: [
      'António was a trancador, a harpooner, in the shore whaling of Lajes. When the lookout fired the rocket, the crews dropped whatever they were holding and ran. He is recorded in the parish as a farmer, which was also true on most days.',
      'In 1888 he married his first cousin [[#25|Maria]]. Their fathers were brothers, so the church required a dispensation. It was granted for a fee and thirty days’ labour on the chapel roof.{{src-dispensa}} Anyone descended from the pair, Clara included, reaches the same pair of fourth great-grandparents twice.',
    ],
    sources: ['src-dispensa'],
  }),
  25: p('Maria', 'de Ávila', '1869-12-08', 'lajes', '1944-04-11', 'lajes', 'Vintner', {
    story: ['Maria ran the family’s vines at the edge of the lava while her husband watched the sea. She outlived him by thirteen years and never visited America, though six of her children asked her to.{{src-dispensa}}'],
    sources: ['src-dispensa'],
  }),
  28: p('Télesphore', 'Valcourt', '1866-01-05', 'kamouraska', '1944-07-28', 'kamouraska', 'Farmer, eel fisherman'),
  32: p('Ola', 'Halvorsen Espeland', '1838-03-22', 'ulvik', '1909-10-30', 'ulvik', 'Farmer'),
  33: p('Marta', 'Nilsdatter Lindebrekke', '1841-11-11', 'ulvik', '1920-01-15', 'ulvik', 'Farmwife', {
    story: [
      'Marta was seventy when her son sold the farm, and refused a ticket. She stands at the centre of the 1898 photograph with her hands folded, the only person in it looking at the camera and not at the baby.{{src-photo-farm}}',
      'She lived out her last eight years in the small house by the boat shed. Her clothes chest went to Duluth without her.',
    ],
    sources: ['src-photo-farm', 'src-ulvik'],
  }),
  48: p('José', 'Silveira de Ávila', '1833-02-02', 'lajes', '1902-11-17', 'lajes', 'Whaleman, farmer', {
    story: [
      'In August 1851 José, aged eighteen, signed on to an American whaling bark at Horta. The crew list gives his height, his complexion (“dark”) and his share of the profits: one part in 185.{{src-crew}}',
      'He came back four years later with a sea chest, some English and fifty-one dollars. He bought a vineyard with the money and never left the island again.',
    ],
    sources: ['src-crew'],
  }),
  50: p('João', 'Silveira de Ávila', '1837-08-15', 'lajes', '1911-03-08', 'lajes', 'Farmer and wine-grower'),
  64: p('Halvor', 'Olsen Espeland', '1806-07-08', 'ulvik', '1879-04-02', 'ulvik', 'Farmer, church warden'),
  44: p('William', 'Mackay', '1838-02-02', 'bettyhill', '1911-06-29', 'bettyhill', 'Crofter'),
  96: p('Mateus', 'Silveira de Ávila', '1804-09-21', 'lajes', '1871-05-05', 'lajes', 'Farmer', {
    story: ['Mateus and his wife Ana appear twice on Clara’s chart. Two of their sons, [[#48|José]] and [[#50|João]], each had a child, and in 1888 those two children married each other. Hover over either position and both light up.{{src-dispensa}}'],
    sources: ['src-dispensa'],
  }),
  97: p('Ana', 'da Rosa', '1809-07-26', 'madalena', '1880-02-14', 'lajes', 'Farmwife'),
  128: p('Ola', 'Halvorsen Espeland', '1774-02-20', 'ulvik', '1846-12-03', 'ulvik', 'Farmer and militiaman'),
  256: p('Halvor', 'Olsen Espeland', '1741-08-20', 'ulvik', '1809-02-11', 'ulvik', 'Farmer', {
    story: ['Halvor’s baptism is the earliest entry for the family in the surviving Ulvik registers. The priest wrote it in a mixture of Danish and Latin and spilled something on the page.{{src-baptism}}'],
    sources: ['src-baptism'],
  }),
  512: p('Ola', 'Halvorsen Espeland', '1708', 'ulvik', '1772', 'ulvik', 'Farmer'),
  1024: p('Halvor', 'Olsen Espeland', '1674', 'ulvik', '1739', 'ulvik', 'Farmer'),
  2048: p('Ola', 'Halvorsen Espeland', '1640', 'ulvik', '1701', 'ulvik', 'Farmer', { confidence: 'probable' }),
  4096: p('Halvor', 'Espeland', '1603', 'ulvik', '1668', 'ulvik', 'Farmer', {
    confidence: 'probable',
    story: [
      'The oldest name in the archive. In 1645 the Danish-Norwegian crown taxed every person over fifteen, and at Espeland the bailiff counted Halvor, his wife and one maidservant, and collected twenty-four skilling.{{src-koppskatt}}',
      'The link from Halvor to the later family rests on the farm, the alternating names Halvor and Ola, and a clergy census of the 1660s that lists an “Ole Halvorsen” of the right age in the right house. That is good evidence. It is not proof, and he is marked here as probable.',
    ],
    notes: ['No probate record survives for this farm before 1690. If one surfaces, start here.'],
    sources: ['src-koppskatt'],
  }),
  18: p('Knut', 'Tveit', '1870-03-09', 'voss', '1938-10-05', 'duluth', 'Sailmaker'),
  19: p('Anna', 'Olsdatter Ringheim', '1874-12-13', 'voss', '1946-05-21', 'duluth', 'Seamstress'),
  // Strathnaver: 5 → 11 → 22 → 44 → 88 → 176
  176: p('John', 'Mackay', '1769', 'strathnaver', '1834', 'bettyhill', 'Tenant, then crofter', { sources: ['src-notice'] }),
  88: p('Donald', 'Mackay', '1802-06-10', 'strathnaver', '1887-01-19', 'bettyhill', 'Crofter', {
    story: [
      'Donald was sixteen in May 1819 when the factor’s men came up Strathnaver with a list. His family were given half an hour. The roof timbers were burned so that no one could come back to them.{{src-notice}}',
      'They were resettled on three acres of rock at the coast, where he learned to fish from people who were also learning. Sixty-four years later, when the Napier Commission sat to hear the crofters, Donald gave evidence through an interpreter. Asked whether his circumstances had improved, he is reported to have said that the view was better.{{src-napier}}',
    ],
    notes: ['The spelling varies between McKay, Mackay and MacAoidh in five documents. Donald himself signed with a cross.'],
    sources: ['src-notice', 'src-napier', 'src-bible'],
  }),
  56: p('Joseph', 'Valcourt', '1840-04-19', 'kamouraska', '1917-03-03', 'kamouraska', 'Farmer'),
  112: p('Germain', 'Valcourt', '1812-10-01', 'kamouraska', '1888-06-07', 'kamouraska', 'Farmer'),
  224: p('Pierre', 'Valcourt', '1780-02-28', 'kamouraska', '1851-09-19', 'kamouraska', 'Farmer'),
  448: p('Jean-Baptiste', 'Valcourt', '1748-06-24', 'kamouraska', '1815-01-12', 'kamouraska', 'Farmer, militia sergeant'),
  896: p('Augustin', 'Valcourt', '1716', 'riviereouelle', '1779', 'kamouraska', 'Farmer'),
  1792: p('Charles', 'Valcourt', '1684', 'riviereouelle', '1752', 'riviereouelle', 'Farmer'),
  3584: p('Mathurin', 'Valcourt', '1641', 'larochelle', '1709', 'riviereouelle', 'Indentured labourer, then farmer', {
    story: [
      'Mathurin crossed from La Rochelle in 1664 on a three-year indenture, one of the engagés who cleared land for other people in return for the chance to clear their own.',
      'By 1669 he had a concession, a cabin and an axe. In October he acquired a wife. The contract, signed before a notary eleven weeks after her ship came in, lists his property in two lines and hers in nine.{{src-contract}}',
    ],
    sources: ['src-contract'],
  }),
  3585: p('Jeanne', 'Perrin', '1650', 'rouen', '1721', 'riviereouelle', 'Fille du roi', {
    story: [
      'Jeanne was an orphan of the parish of Saint-Maclou in Rouen. In June 1669, aged about nineteen, she sailed from Dieppe with a royal dowry of fifty livres, a comb, two pairs of stockings, a hundred needles and a white thread bonnet.',
      'She was one of some eight hundred young women, the filles du roi, sent to marry settlers in New France between 1663 and 1673. They could refuse a suitor, and the notary’s files show that many did. Jeanne took eleven weeks to choose [[#3584|Mathurin Valcourt]].{{src-contract}}',
      'She had eleven children and outlived seven of them. She declared at her marriage that she could not sign her name. In 1709, as a widow, she signed a land sale in a clear round hand. At some point in those forty years, on a farm at the edge of the forest, she learned to write.',
    ],
    notes: ['The 1709 signature is the best thing in the archive. A high-resolution scan has been requested.'],
    sources: ['src-contract', 'src-landsale'],
  }),
};

/** Curated relatives who are not direct ancestors: attached as children of a couple. */
export const relatives = [
  { id: 'thomas-halvorsen', parents: 2, ...p('Thomas', 'Halvorsen', '1994-10-27', 'portland', null, null, 'Ferry pilot', { sex: 'M', living: true }) },
  { id: 'ingrid-halvorsen', parents: 4, ...p('Ingrid', 'Halvorsen', '1955-02-11', 'duluth', null, null, 'Newspaper editor', {
    sex: 'F', living: true,
    story: ['Ingrid is the keeper of the biscuit tin and the source of most of what is known about the Duluth years. Her recollections were recorded over four afternoons in 2017 and are cited throughout.{{src-ingrid}}'],
    sources: ['src-ingrid'],
  }) },
  { id: 'leif-halvorsen', parents: 8, ...p('Leif', 'Halvorsen', '1922-04-09', 'duluth', '1944-08-26', 'elbeuf', 'Soldier, 99th Infantry Battalion', {
    sex: 'M',
    story: [
      'Leif joined the 99th Infantry Battalion (Separate), raised from men who spoke Norwegian and trained on skis in Colorado for a landing in Norway that never came. They were sent to Normandy instead.',
      'He was killed at Elbeuf on 26 August 1944, aged twenty-two. The town is twenty kilometres from the church where [[#3585|Jeanne Perrin]], his nephew’s wife’s ancestor, was baptised. No one in either family could have known that until 2019, when the two halves of this tree were laid side by side.{{src-telegram}}',
    ],
    sources: ['src-telegram'],
  }) },
  { id: 'helena-avila', parents: 12, ...p('Helena', 'Avila', '1928-05-19', 'newbedford', '2009-03-02', 'newbedford', 'Union secretary', {
    sex: 'F',
    story: ['Helena was born five weeks into the 1928 strike. She said she had been on a picket line before she had been on a pavement, and in 1951 she went to work for the union.{{src-marianne}}'],
    sources: ['src-marianne'],
  }) },
  { id: 'paul-avila', parents: 6, ...p('Paul', 'Avila', '1958-08-19', 'newbedford', null, null, 'Boatyard owner', { sex: 'M', living: true }) },
];

/** Marriage dates for key couples, keyed by the husband's number. */
export const marriages = {
  2: ['1985-09-14', 'boston'], 4: ['1954-04-24', 'halifax'], 6: ['1957-06-29', 'newbedford'],
  8: ['1921-06-24', 'duluth'], 10: ['1922-12-29', 'wick'], 12: ['1921-10-15', 'newbedford'], 14: ['1929-05-04', 'lowell'],
  16: ['1893-06-25', 'ulvik'], 24: ['1888-11-10', 'lajes'], 32: ['1864-06-20', 'ulvik'], 3584: ['1669-10-14', 'quebec'],
};

export const sources = [
  ['src-koppskatt', 'Poll-tax list for Hardanger, 1645', 'Tax record', 'National Archives of Norway, Oslo', 'Koppskattemanntall 1645, Hardanger, Ulvik skipreide, “Espeland”.', 'Original', 'Names heads of household only; wives and servants are counted, not named.'],
  ['src-contract', 'Marriage contract, Valcourt–Perrin, 1669', 'Notarial record', 'Bibliothèque et Archives nationales du Québec', 'Contrat de mariage, 14 octobre 1669, greffe of a notary at Québec.', 'Original', 'Consulted as a photocopy (1971) and digital scan (2018).'],
  ['src-landsale', 'Sale of land by the widow Valcourt, 1709', 'Notarial record', 'Bibliothèque et Archives nationales du Québec', 'Vente de terre, Rivière-Ouelle, 3 novembre 1709.', 'Original', 'Carries Jeanne Perrin’s only known signature.'],
  ['src-baptism', 'Parish register of Ulvik, 1741', 'Church record', 'Regional State Archives of Bergen', 'Ulvik sokneprestembete, baptisms 1741, 12th Sunday after Trinity.', 'Original', 'Water damage to the lower third of the page.'],
  ['src-ulvik', 'Parish registers of Ulvik, 1815–1912', 'Church record', 'Regional State Archives of Bergen', 'Ulvik sokneprestembete, baptisms, marriages, burials and removals.', 'Original', 'Complete for the period.'],
  ['src-notice', 'Notice of removal, Strathnaver, 1819', 'Estate paper', 'Private collection; copy at Strathnaver Museum, Bettyhill', 'Printed notice with manuscript additions, dated 12 March 1819.', 'Original', 'Printed form; the tenant’s name is in a clerk’s hand.'],
  ['src-napier', 'Evidence of Donald Mackay, crofter, 1883', 'Testimony', 'National Records of Scotland, Edinburgh', 'Evidence taken at Bettyhill, July 1883.', 'Derivative', 'Translated from Gaelic at the hearing, so the wording is the interpreter’s.'],
  ['src-bible', 'Mackay family Bible', 'Family record', 'In the possession of the family, Portland', 'Family record page, entries 1802–1931 in five hands.', 'Original', 'Entries before 1838 were written retrospectively in one sitting.'],
  ['src-crew', 'Crew list of a whaling bark, 1851', 'Maritime record', 'New Bedford Whaling Museum Research Library', 'Crew list and lay book, Horta, August 1851.', 'Original', 'Portuguese names anglicised by the mate.'],
  ['src-dispensa', 'Dispensation for consanguinity, 1888', 'Church record', 'Biblioteca Pública e Arquivo Regional, Horta', 'Processo de dispensa matrimonial, Lajes do Pico, 1888.', 'Original', 'Includes a hand-drawn tree of the couple’s shared grandparents.'],
  ['src-photo-farm', 'Photograph, Espeland farm, 1898', 'Photograph', 'In the possession of the family, Ulvik', 'Albumen print, itinerant photographer, summer 1898.', 'Original', 'Identifications on the reverse by a later hand.'],
  ['src-emigrant', 'Emigration protocol, Bergen, 1912', 'Migration record', 'Regional State Archives of Bergen', 'Bergen politikammer, Emigrantprotokoll, April 1912, nos 611–617.', 'Original', 'Ages given to the nearest year.'],
  ['src-letter', 'Letter, Ingeborg Larsdatter to Brita, 1913', 'Correspondence', 'In the possession of Ingrid Halvorsen', 'Two leaves, ink, dated Duluth, 19 January 1913. Unsent.', 'Original', 'Mould damage stabilised in 2016.'],
  ['src-natural', 'Certificate of naturalization, 1921', 'Court record', 'National Archives at Chicago', 'District Court, St Louis County, Minnesota, 7 November 1921.', 'Original', 'First document to use “Halvorsen” alone.'],
  ['src-millcard', 'Employee record card, 1915–1954', 'Employment record', 'New Bedford Free Public Library', 'Personnel cards, weave room, card of Manuel Avila.', 'Original', 'Typed, with pencilled additions.'],
  ['src-telegram', 'War Department telegram, 1944', 'Correspondence', 'In the possession of Erik Halvorsen', 'Western Union, Washington DC to Duluth, 14 September 1944.', 'Original', ''],
  ['src-photo-wedding', 'Wedding photograph, Halifax, 1954', 'Photograph', 'In the possession of Ingrid Halvorsen', 'Gelatin silver print, studio stamp on the reverse.', 'Original', ''],
  ['src-rosa-recipe', 'Recipe card for massa sovada, 1962', 'Family record', 'In the possession of Marianne Avila', 'Index card, ballpoint, dictated by Rosa Machado.', 'Original', 'Dictated in Portuguese and corrected by the speaker.'],
  ['src-ingrid', 'Interviews with Ingrid Halvorsen, 2017', 'Oral history', 'Family archive', 'Four recorded sessions, Duluth, August 2017.', 'Derivative', 'First-hand for events after about 1960; reported before that.'],
  ['src-marianne', 'Interviews with Marianne Avila, 2018', 'Oral history', 'Family archive', 'Two recorded sessions, Portland, March 2018.', 'Derivative', ''],
].map(([id, title, type, repository, citation, quality, note]) => ({ id, title, type, repository, citation, quality, note }));

/** Narrated events. People as ahnentafel numbers or relative ids. */
export const events = [
  ['tax-1645', 'record', '1645', 'Counted at Espeland', 'A bailiff walks the fjord farms with a list. Halvor, his wife and a maid are worth twenty-four skilling to the crown, and the family enters the written record.', [4096], 'ulvik', ['poll-tax-1645'], ['src-koppskatt']],
  ['indenture-1664', 'migration', '1664', 'Three years for the passage', 'Mathurin Valcourt sails from La Rochelle under indenture. He owes his labour until 1667 and owns, at the end of it, the clothes he stands in.', [3584], 'quebec', [], ['src-contract'], 'larochelle'],
  ['jeanne-1669', 'migration', '1669-06', 'A hundred needles and a bonnet', 'Jeanne Perrin, an orphan of Rouen, leaves Dieppe with a king’s dowry. She will never see France again, and there is no sign that she wished to.', [3585], 'quebec', ['contract-1669'], ['src-contract'], 'rouen'],
  ['contract-1669', 'marriage', '1669-10-14', 'She takes eleven weeks', 'The contract between Jeanne and Mathurin is signed before a notary at Québec. He makes a mark. So does she, for now.', [3584, 3585], 'quebec', ['contract-1669'], ['src-contract']],
  ['signature-1709', 'record', '1709-11-03', 'Jeanne signs her name', 'Forty years after declaring she could not write, the widow Valcourt sells a strip of riverfront and signs the deed herself.', [3585], 'riviereouelle', ['landsale-1709'], ['src-landsale']],
  ['baptism-1741', 'birth', '1741-08-20', 'A stain on the page', 'Halvor Olsen is baptised at Ulvik. The priest records the godparents in Danish, the Sunday in Latin, and his breakfast in a brown ring at the margin.', [256], 'ulvik', ['baptism-1741'], ['src-baptism']],
  ['eviction-1819', 'hardship', '1819-05', 'Half an hour', 'The factor’s men reach the Mackay house in Strathnaver. The family carry out what they can. The roof is fired behind them. Donald is sixteen.', [88], 'strathnaver', ['notice-1819'], ['src-notice', 'src-napier']],
  ['resettle-1819', 'migration', '1819-06', 'Three acres of rock', 'Cattle people are put down on the coast and told to fish. The Mackays build a new house from stones that others have already tried to clear.', [88], 'bettyhill', [], ['src-napier'], 'strathnaver'],
  ['whaler-1851', 'work', '1851-08', 'One part in 185', 'José de Ávila, eighteen, joins an American whaler at Horta for four years. The mate writes him down as “Joseph Sylvia” and gets on with it.', [48], 'horta', ['crew-1851'], ['src-crew']],
  ['return-1855', 'home', '1855-09', 'Fifty-one dollars', 'José walks up from the harbour at Lajes with a sea chest. He buys a vineyard, plants it in lava, and does not get on another ship.', [48], 'lajes', [], ['src-crew']],
  ['testimony-1883', 'record', '1883-07', 'The view was better', 'At eighty-one, Donald Mackay tells a royal commission what happened in 1819. His answer is taken down in English, a language he did not speak.', [88], 'bettyhill', ['testimony-1883'], ['src-napier']],
  ['dispensa-1888', 'marriage', '1888-11-10', 'Cousins, with permission', 'António and Maria de Ávila share a pair of grandparents, so the bishop must agree to the wedding. He does, in return for a fee and a chapel roof.', [24, 25], 'lajes', ['dispensa-1888'], ['src-dispensa']],
  ['photo-1898', 'home', '1898-07', 'The photographer comes up the ladder', 'An itinerant photographer hauls a glass-plate camera 280 metres up to Espeland. Three generations stand still for four seconds. Nils, five months old, does not.', [33, 16, 17, 8], 'ulvik', ['photo-farm-1898'], ['src-photo-farm']],
  ['leave-1912', 'migration', '1912-04-13', 'Seven tickets', 'The Halvorsens leave Bergen. Within days, in a Liverpool boarding house, they hear that the Titanic is gone. They board their own ship on the 20th.', [16, 17, 8], 'ellis', ['protocol-1912'], ['src-emigrant'], 'bergen'],
  ['duluth-1912', 'migration', '1912-05-06', 'The end of the line', 'Four days by train from New York to the head of Lake Superior. Ingeborg notes that the lake has no far side and no salt, and distrusts it.', [16, 17, 8], 'duluth', [], ['src-letter'], 'ellis'],
  ['letter-1913', 'record', '1913-01-19', 'A letter that was never posted', 'Ingeborg writes to her sister on the coldest night of the winter. A hundred and three years later it will be the first thing her great-great-granddaughter learns to read.', [17], 'duluth', ['letter-1913'], ['src-letter']],
  ['manuel-1915', 'migration', '1915-05', 'Four boys from one street', 'Manuel de Ávila leaves Pico at seventeen for the mills of New Bedford. Two of the four go home within the year.', [12], 'newbedford', ['photo-harbour-1915'], ['src-millcard'], 'lajes'],
  ['fire-1918', 'hardship', '1918-10-12', 'Three trips into the smoke', 'Fire destroys Cloquet and kills more than 450 people across the district. Nils, twenty, drives a borrowed truck in until the road is gone.', [8], 'cloquet', [], ['src-ingrid']],
  ['rosa-1920', 'migration', '1920-03', 'Rosa crosses alone', 'She arrives to find that the brother meeting her has moved to California. She has eleven dollars and an address.', [13], 'newbedford', [], ['src-marianne'], 'horta'],
  ['natural-1921', 'record', '1921-11-07', 'A patronymic becomes a surname', 'Nils swears off allegiance to King Haakon and drops Espeland for good. Every Halvorsen since has been named after a man called Halvor who was not called Halvorsen.', [8], 'duluth', ['naturalization-1921'], ['src-natural']],
  ['armand-1922', 'migration', '1922-09', 'An address on a holy card', 'Armand Valcourt takes the train from Kamouraska to Lowell, two and a half centuries after his family arrived in Québec to stay.', [14], 'lowell', [], ['src-marianne'], 'kamouraska'],
  ['sinclair-1923', 'migration', '1923-04', 'Two trunks and a set of tools', 'With the herring trade failing, Duncan and Flora Sinclair sail for Nova Scotia. Flora packs the family Bible in the flour.', [10, 11], 'halifax', ['bible-record'], ['src-bible'], 'wick'],
  ['strike-1928', 'hardship', '1928-04-16', 'Six months on the line', 'Some 30,000 New Bedford textile workers walk out over a ten per cent wage cut. Manuel carries soup. Rosa, eight months pregnant, carries a sign.', [12, 13], 'newbedford', ['millcard-1915'], ['src-millcard']],
  ['telegram-1944', 'hardship', '1944-08-26', 'Elbeuf', 'Leif Halvorsen is killed in Normandy. The telegram takes nineteen days to reach Duluth. His father never speaks Norwegian in the house again.', ['leif-halvorsen', 8, 9], 'elbeuf', ['telegram-1944'], ['src-telegram']],
  ['halifax-1952', 'home', '1952-11', 'Nine days for a boiler', 'Arne’s ship stops at Halifax for repairs. A nurse named Margaret Sinclair puts six stitches in his hand and tells him to come back on Thursday.', [4, 5], 'halifax', [], ['src-ingrid']],
  ['wedding-1954', 'marriage', '1954-04-24', 'A borrowed veil', 'Arne and Margaret marry in Halifax. Hardanger and Strathnaver, two families put off their land for different reasons, share a photograph.', [4, 5], 'halifax', ['photo-wedding-1954'], ['src-photo-wedding']],
  ['dance-1957', 'marriage', '1957-06-29', 'English as neutral ground', 'Joseph Avila marries Hélène Valcourt. The priest manages Portuguese, French and Latin. The band manages none of them.', [6, 7], 'newbedford', [], ['src-marianne']],
  ['capelinhos-1959', 'home', '1959-08', 'Two cousins in the front room', 'After the Capelinhos eruption buries villages on Faial, Joseph sponsors two cousins under the Azorean Refugee Act. They stay two years.', [6, 7], 'newbedford', [], ['src-marianne']],
  ['recipe-1962', 'home', '1962-04', '“Enough” flour', 'Hélène finally persuades Rosa to dictate the Easter bread. Rosa reads the card back, crosses out two quantities, and declares it now worse.', [13, 7], 'newbedford', ['recipe-1962'], ['src-rosa-recipe']],
  ['archive-1971', 'record', '1971-02', 'An envelope from Québec', 'Hélène writes to the archives on a whim. A photocopy of the 1669 contract comes back. It hangs above the telephone for forty-eight years.', [7, 3585], 'newbedford', ['contract-1669'], ['src-contract']],
  ['library-1984', 'home', '1984-10', 'One tide table, two readers', 'Erik and Marianne reach for the same book in a Boston library. The library still has it. They have checked.', [2, 3], 'boston', [], ['src-marianne']],
  ['tin-2016', 'record', '2016-10', 'The biscuit tin', 'Ingrid posts her niece a tin of mouldering letters. Clara opens it on the workbench where she repairs other people’s books.', [1, 'ingrid-halvorsen'], 'portland', ['letter-1913'], ['src-ingrid']],
].map(([id, type, date, title, text, people, placeId, artifactIds, sourceIds, fromPlaceId]) =>
  ({ id, type, date, title, text, people, placeId, artifactIds, sourceIds, ...(fromPlaceId && { fromPlaceId }) }));

export const artifacts = [
  { id: 'poll-tax-1645', title: 'Poll-tax list, Hardanger', kind: 'Record', date: '1645', placeId: 'ulvik', people: [4096], sourceId: 'src-koppskatt', language: 'Danish-Norwegian',
    original: 'Espelandt\nHalluor Espelandt — 1\nHans Quinde — 1\nTienniste pige — 1\nEr personer 3\nPenge — 24 ß', translation: 'Espeland\nHalvor Espeland — 1\nHis wife — 1\nServant girl — 1\nTotal persons: 3\nMoney — 24 skilling',
    analysis: ['The wife and the maid are counted and not named. This is typical of the 1645 list and is the reason the earliest generation has no known mother.', 'The bailiff writes ll for l and u for v throughout. “Halluor” is Halvor.'] },
  { id: 'contract-1669', title: 'Marriage contract of Jeanne Perrin and Mathurin Valcourt', kind: 'Manuscript', date: '1669-10-14', placeId: 'quebec', people: [3585, 3584], sourceId: 'src-contract', language: 'French',
    original: 'Par devant le notaire royal à Québec furent présents Mathurin Valcourt, habitant, d’une part, et Jeanne Perrin, fille de défunts Nicolas Perrin et Marie Aubert, de la paroisse de Saint-Maclou de Rouen, d’autre part.\n\nLaquelle a apporté la somme de cinquante livres que Sa Majesté lui a donnée en considération de son mariage.\n\nEt ont déclaré ne savoir écrire ni signer.',
    translation: 'Before the royal notary at Québec appeared Mathurin Valcourt, settler, of the one part, and Jeanne Perrin, daughter of the late Nicolas Perrin and Marie Aubert, of the parish of Saint-Maclou in Rouen, of the other part.\n\nWho has brought the sum of fifty livres which His Majesty has given her in consideration of her marriage.\n\nAnd they have declared that they can neither write nor sign.',
    analysis: ['The fifty livres is the standard royal gift, and it is what identifies Jeanne as a fille du roi.', 'Compare the last line with the 1709 land sale, which she signs.'] },
  { id: 'landsale-1709', title: 'Land sale signed by the widow Valcourt', kind: 'Manuscript', date: '1709-11-03', placeId: 'riviereouelle', people: [3585], sourceId: 'src-landsale', language: 'French',
    original: 'Jeanne Perrin, veuve de défunt Mathurin Valcourt, a vendu et cédé deux arpents de terre de front sur le fleuve…\n\nEt a ladite veuve signé.\n\nJeanne Perrin', translation: 'Jeanne Perrin, widow of the late Mathurin Valcourt, has sold and conveyed two arpents of land fronting the river…\n\nAnd the said widow has signed.\n\nJeanne Perrin',
    analysis: ['The signature is slow and even, written by someone who learned as an adult and practised.', 'The phrase “a signé” replaces the usual “ne sait signer”. The clerk had begun writing the usual one and struck it out.'] },
  { id: 'baptism-1741', title: 'Baptism of Halvor Olsen', kind: 'Record', date: '1741-08-20', placeId: 'ulvik', people: [256, 512], sourceId: 'src-baptism', language: 'Danish, Latin',
    original: 'Dom: 12 p. Trin:\nDøbt Ole Halvorsens barn af Espeland, kaldet Halvor.\nFadd: Lars Hagestad, Niels Lindebreche, Marthe Olsdatter.', translation: '12th Sunday after Trinity.\nBaptised, the child of Ole Halvorsen of Espeland, named Halvor.\nGodparents: Lars Hakestad, Nils Lindebrekke, Marta Olsdatter.',
    analysis: ['Godparents were usually kin. The Hakestad and Lindebrekke families both marry into Espeland over the following century.', 'The mother is not mentioned.'] },
  { id: 'notice-1819', title: 'Notice of removal, Strathnaver', kind: 'Record', date: '1819-03-12', placeId: 'strathnaver', people: [176, 88], sourceId: 'src-notice', language: 'English',
    original: 'NOTICE is hereby given to\nJohn McKay, tenant\nto flit and remove himself, his wife, bairns, servants, subtenants, cottars, goods and gear, furth and from his possession in STRATHNAVER at the term of WHITSUNDAY next, and to leave the same void and redd.',
    translation: 'To “flit” is to move house. “Furth and from” means out of and away from. “Void and redd” means empty and cleared, so that the incoming tenant can take possession.',
    analysis: ['The form is printed. The name, the place and the term are filled in by hand, which gives a sense of how many were needed.', 'John McKay is Donald’s father. This is the only document that names him.'] },
  { id: 'crew-1851', title: 'Crew list of a whaling bark', kind: 'Record', date: '1851-08', placeId: 'horta', people: [48], sourceId: 'src-crew', language: 'English',
    original: 'Names — Places of birth — Age — Ft. In. — Complexion — Lay\nJoseph Sylvia — Pico — 18 — 5 6 — Dark — 1/185\nAnton King — Fayal — 22 — 5 8 — Dark — 1/170\nThos. Hathaway — Dartmouth — 19 — 5 9 — Light — 1/160',
    translation: 'A “lay” was a share of the voyage’s net profit in place of wages. The captain might receive 1/12. A green hand from the Azores received about 1/185, less the cost of clothing and tobacco bought on board.',
    analysis: ['“Joseph Sylvia” is José Silveira. “Anton King” is probably António Reis: rei is Portuguese for king.', 'Age, island and the return date match José de Ávila. The surname alone would not be enough.'] },
  { id: 'testimony-1883', title: 'Evidence of Donald Mackay, crofter', kind: 'Record', date: '1883-07', placeId: 'bettyhill', people: [88], sourceId: 'src-napier', language: 'English, from Gaelic',
    original: 'DONALD MACKAY, Crofter (81), examined through an interpreter.\n\nQ. Do you remember the removals from Strathnaver?\nA. I was in it. I carried my sister.\n\nQ. How long were you given?\nA. The time it takes to boil a pot. We took the pot.\n\nQ. Would you say your circumstances were improved?\nA. The view is better.',
    translation: 'Is fheàrr teine beag a gharas na teine mòr a loisgeas.\n\nBetter a small fire that warms than a great fire that burns.\n\nA Gaelic proverb pencilled in the margin of the family’s copy, in Flora Mackay’s hand.',
    analysis: ['The words are the interpreter’s English. The jokes are presumably Donald’s.'] },
  { id: 'dispensa-1888', title: 'Dispensation for the marriage of first cousins', kind: 'Manuscript', date: '1888-10-02', placeId: 'lajes', people: [24, 25, 96, 97], sourceId: 'src-dispensa', language: 'Portuguese',
    original: 'Dizem António Silveira de Ávila e Maria de Ávila, desta freguesia, que desejam contrair matrimónio, mas são parentes em segundo grau de consanguinidade, por serem filhos de dois irmãos.\n\nPedem a Vossa Excelência Reverendíssima a graça da dispensa.',
    translation: 'António Silveira de Ávila and Maria de Ávila, of this parish, state that they wish to contract marriage, but are related in the second degree of consanguinity, being the children of two brothers.\n\nThey ask of Your Most Reverend Excellency the grace of a dispensation.',
    analysis: ['The accompanying tree proves four relationships in a single document, and is the best source for the generation above.', '“Second degree” follows the church’s count, which is measured to the shared ancestor. In English usage they are first cousins.'] },
  { id: 'photo-farm-1898', title: 'Three generations at Espeland', kind: 'Photograph', date: '1898-07', placeId: 'ulvik', people: [33, 16, 17, 8], sourceId: 'src-photo-farm', language: 'Norwegian',
    original: 'Espeland, sommaren 1898.\nMarta, Halvor, Ingebjørg med vesle Nils.', translation: 'Espeland, summer 1898.\nMarta, Halvor, Ingeborg with little Nils.',
    analysis: ['The caption on the reverse is in Nynorsk, in a hand of the 1930s. It was probably added by the cousin who bought the farm.', 'The blur in Ingeborg’s arms is Nils.'] },
  { id: 'protocol-1912', title: 'Emigration protocol, Bergen police', kind: 'Record', date: '1912-04-12', placeId: 'bergen', people: [16, 17, 8], sourceId: 'src-emigrant', language: 'Norwegian',
    original: 'No. — Navn — Stilling — Alder — Hjemsted — Bestemmelsessted\n611 — Halvor O. Espeland — Gaardbruger — 43 — Ulvik — Duluth\n612 — Ingeborg — Hustru — 39 — do. — do.\n613 — Nils Halvorsen — Gaardsgut — 14 — do. — do.',
    translation: 'No. — Name — Occupation — Age — Home — Destination\n611 — Halvor O. Espeland — Farmer — 43 — Ulvik — Duluth\n612 — Ingeborg — Wife — 39 — ditto — ditto\n613 — Nils Halvorsen — Farm boy — 14 — ditto — ditto',
    analysis: ['The column headed “reason for emigration”, cropped here, reads “better income” for almost every line on the page.'] },
  { id: 'letter-1913', title: 'Unsent letter to Brita', kind: 'Letter', date: '1913-01-19', placeId: 'duluth', people: [17, 16, 8], sourceId: 'src-letter', language: 'Norwegian',
    original: 'Duluth, den 19. januar 1913\n\nKjære søster Brita!\n\nHer er saa koldt at blækket fryser. Nils har faaet arbeide ved bryggen og tjener mere end sin far. Potetene er gode, men de smager ikke af noget.\n\nJeg drømmer ikke om hjemmet. Jeg drømmer om stigen, og jeg er altid paa vei op.\n\nDin søster Ingeborg',
    translation: 'Duluth, 19 January 1913\n\nDear sister Brita,\n\nIt is so cold here that the ink freezes. Nils has found work at the dock and earns more than his father. The potatoes are good, but they do not taste of anything.\n\nI do not dream of home. I dream of the ladder, and I am always going up.\n\nYour sister, Ingeborg',
    analysis: ['“The ladder” is the path from the fjord to Espeland, which had wooden rungs in two places.', 'Fold lines show the letter was opened and refolded many times. She may not have sent it, but she did reread it.'] },
  { id: 'photo-harbour-1915', title: 'Waterfront, New Bedford', kind: 'Photograph', date: '1915', placeId: 'newbedford', people: [12], sourceId: 'src-millcard', language: 'English',
    original: 'Water front, N. B., where we came in.', translation: 'Written on the reverse in English by Manuel, in pencil, some years later.',
    analysis: ['The bark at the wharf is one of the last working whalers in the port. By 1915 most of the fleet had been broken up.'] },
  { id: 'naturalization-1921', title: 'Certificate of naturalization, Nils Halvorsen', kind: 'Certificate', date: '1921-11-07', placeId: 'duluth', people: [8], sourceId: 'src-natural', language: 'English',
    original: 'Be it remembered that NILS HALVORSEN, a subject of Norway, residing at Duluth, aged 23 years, having applied to be admitted a citizen of the United States of America, was so admitted this 7th day of November, 1921.',
    translation: 'Physical description on the reverse: height 5 feet 11 inches; colour, white; complexion, fair; eyes, blue; visible distinguishing marks, burn scar on left forearm.',
    analysis: ['The scar dates from the Cloquet fire of 1918.', 'First appearance of Halvorsen as a fixed surname.'] },
  { id: 'millcard-1915', title: 'Employee card, weave room', kind: 'Record', date: '1915–1954', placeId: 'newbedford', people: [12], sourceId: 'src-millcard', language: 'English',
    original: 'AVILA, MANUEL\nBorn: Azores 1897   Speaks: Port., some Eng.\n6-14-15  Bobbin boy  $6.10 wk\n3-02-20  Weaver  $24.00 wk\n4-16-28  OUT — STRIKE\n1-07-29  Rehired. Weaver  $18.40 wk\n5-28-54  Retired.',
    translation: 'The rate on rehiring in January 1929 is almost a quarter below his 1920 wage. Pencilled beside it, in another hand: “good man”.',
    analysis: ['A complete working life on one index card.'] },
  { id: 'bible-record', title: 'Family record from the Mackay Bible', kind: 'Manuscript', date: '1838–1931', placeId: 'bettyhill', people: [88, 11, 5], sourceId: 'src-bible', language: 'English',
    original: 'BIRTHS\nDonald McKay, at Strathnaver, 10 June 1802\nWilliam, 2 Feby 1838\nHugh, 12 March 1866\nFlora, 15 April 1899\nMargaret, at Halifax N.S., 30 Aug. 1931',
    translation: 'Five generations in five hands. The first two entries are in the same ink and were written together, probably in 1838.',
    analysis: ['The first line is evidence written thirty-six years after the event. It is supported by Donald’s stated age in 1883.', 'There is a dusting of flour in the gutter of the binding.'] },
  { id: 'telegram-1944', title: 'War Department telegram', kind: 'Letter', date: '1944-09-14', placeId: 'duluth', people: ['leif-halvorsen', 8, 9], sourceId: 'src-telegram', language: 'English',
    original: 'MR NILS HALVORSEN\nDULUTH MINN\n\nTHE SECRETARY OF WAR DESIRES ME TO EXPRESS HIS DEEP REGRET THAT YOUR SON PRIVATE FIRST CLASS LEIF HALVORSEN WAS KILLED IN ACTION ON TWENTY SIX AUGUST IN FRANCE. LETTER FOLLOWS.\n\nTHE ADJUTANT GENERAL',
    translation: 'The letter that followed gives the place as Elbeuf, on the Seine south of Rouen.',
    analysis: ['There is a row of needle holes along the top edge, from the drawer where Signe kept it.'] },
  { id: 'photo-wedding-1954', title: 'Arne and Margaret, Halifax', kind: 'Photograph', date: '1954-04-24', placeId: 'halifax', people: [4, 5], sourceId: 'src-photo-wedding', language: 'English',
    original: 'A. & M., 24 April 1954. Veil returned Monday.', translation: 'Inscription on the reverse, in Margaret’s hand.',
    analysis: ['A studio print. The scar on Arne’s left hand, the reason they met, is hidden behind the bouquet.'] },
  { id: 'recipe-1962', title: 'Rosa’s massa sovada', kind: 'Letter', date: '1962-04', placeId: 'newbedford', people: [13, 7], sourceId: 'src-rosa-recipe', language: 'Portuguese',
    original: 'Massa sovada da Rosa\n\n12 ovos\n1 kg de açúcar\n250 g de manteiga\nfermento\nraspa de 2 limões\nfarinha — a que baste\n\nAmassar até doerem os braços.', translation: 'Rosa’s sweet bread\n\n12 eggs\n1 kg sugar\n250 g butter\nyeast\nzest of 2 lemons\nflour — enough\n\nKnead until your arms hurt.',
    analysis: ['The handwriting is Hélène’s and the opinions are Rosa’s. By trial, “enough” is about 2.5 kg.'] },
];

export const chapters = [
  { id: 'the-ladder', title: 'The ladder', range: '1603–1898', lineageId: 'halvorsen', blocks: [
    { p: 'The oldest name in this family belongs to a man who was being taxed. In 1645 the crown wanted money for a war with Sweden, and a bailiff went from farm to farm along the Hardangerfjord counting heads. At Espeland, high above Ulvik, he found [[#4096|Halvor]], a wife and a maid.{{src-koppskatt}} He wrote down one name and two tallies.' },
    { p: 'For the next two and a half centuries almost nothing happened that anyone thought worth recording, which is another way of saying that the farm worked. The eldest son was Halvor, his eldest was Ola, and his was Halvor again. They married the neighbours. The same three farms, Espeland, Hakestad and Lindebrekke, pass godparents and brides between them like borrowed tools.{{src-baptism}}' },
    { figure: 'photo-farm-1898', caption: 'Espeland in July 1898. Marta Nilsdatter is at the centre.' },
    { p: 'What we know of the place itself comes from its one approach: a path so steep that it had rungs set into it in two places. The family called it the ladder. Everything the farm owned had gone up it on somebody’s back, including, in the summer of 1898, a glass-plate camera and the man who worked it.{{src-photo-farm}}' },
  ] },
  { id: 'eleven-weeks', title: 'Eleven weeks', range: '1641–1721', lineageId: 'valcourt', blocks: [
    { p: 'In the summer of 1669 a ship from Dieppe reached Québec carrying young women whom the king of France had agreed to provide with dowries. [[#3585|Jeanne Perrin]] was about nineteen. Both her parents were dead. She owned a comb, a hundred needles and a bonnet.' },
    { p: 'It is easy to tell this as a story about something done to her. The paperwork suggests otherwise. The women could turn a man down, and were expected to ask whether he had a house. Jeanne asked for eleven weeks. Then she chose [[#3584|Mathurin Valcourt]], who had an axe, a cabin and five years’ experience of not freezing to death.{{src-contract}}' },
    { quote: 'contract-1669', original: 'Et ont déclaré ne savoir écrire ni signer.', translation: 'And they have declared that they can neither write nor sign.' },
    { p: 'Forty years on, a widow at Rivière-Ouelle sold two arpents of riverfront. The clerk began the usual formula, that the seller could not sign. Then he crossed it out, because she was already holding the pen.{{src-landsale}}' },
    { figure: 'landsale-1709', caption: 'The land sale of November 1709, with Jeanne’s signature at the foot.' },
  ] },
  { id: 'half-an-hour', title: 'Half an hour', range: '1802–1923', lineageId: 'sinclair', blocks: [
    { p: 'The Mackays of Strathnaver kept cattle in a long green valley that belonged, on paper, to the Countess of Sutherland. By 1819 her managers had worked out that sheep would pay better. The notices were printed in bulk, with a gap for the name.{{src-notice}}' },
    { figure: 'notice-1819', caption: 'The form served on John McKay, Donald’s father.' },
    { p: '[[#88|Donald]] was sixteen. He carried his sister, and somebody carried the pot. When a royal commission finally came to ask about it he was eighty-one, and the only one in the room who had been there.{{src-napier}}' },
    { quote: 'testimony-1883', original: 'The time it takes to boil a pot. We took the pot.', translation: 'Donald Mackay, on how long the family was given' },
    { p: 'His great-granddaughter [[#11|Flora]] took the story to Nova Scotia in 1923, along with a Bible in which five generations had written themselves down.{{src-bible}} She and [[#10|Duncan Sinclair]] left because herring had stopped paying, too. By then the family had some practice at leaving.' },
  ] },
  { id: 'one-part-in-185', title: 'One part in 185', range: '1833–1931', lineageId: 'avila', blocks: [
    { p: 'American whalers left New Bedford short-handed and called at the Azores to fill the gaps. In August 1851 one of them took on [[#48|José de Ávila]], eighteen, of the island of Pico. The mate wrote “Joseph Sylvia” and offered him one part in 185 of whatever they caught.{{src-crew}}' },
    { figure: 'crew-1851', caption: 'José is the first line: Pico, 18, five foot six, dark.' },
    { p: 'He came home, which most did not. He bought a vineyard with four years’ whale oil and married. His son [[#24|António]] hunted the same animals from the same beach, in an open boat, and in 1888 fell in love with the girl next door. She was also his uncle’s daughter.{{src-dispensa}}' },
    { p: 'The bishop was asked, and paid, and agreed. The consequence for a chart like this one is a small, exact echo: a farmer named [[#96|Mateus]] and his wife Ana, who appear in it twice.' },
  ] },
  { id: 'the-crossing', title: 'The crossing', range: '1912–1923', blocks: [
    { p: 'Within eleven years, all four families moved. The Halvorsens left in 1912 because the farm would not divide by seven.{{src-emigrant}} Manuel Avila left in 1915 because his father had seen enough boats smashed. Armand Valcourt went in 1922 because he was the seventh of nine. The Sinclairs followed in 1923 because Germany had stopped buying fish.' },
    { figure: 'photo-harbour-1915', caption: 'The New Bedford waterfront in the year Manuel arrived.' },
    { p: 'None of them had heard of the others. They went to four different cities and took up four different trades. In Duluth, during the first winter, [[#17|Ingeborg Larsdatter]] sat down and wrote to her sister.{{src-letter}}' },
    { quote: 'letter-1913', original: 'Jeg drømmer ikke om hjemmet. Jeg drømmer om stigen, og jeg er altid paa vei op.', translation: 'I do not dream of home. I dream of the ladder, and I am always going up.' },
    { p: 'She addressed the envelope. She did not post it. It stayed in the house for a hundred and three years.' },
  ] },
  { id: 'the-tin', title: 'The tin', range: '1944–today', blocks: [
    { p: 'In August 1944 [[leif-halvorsen|Leif Halvorsen]] was killed at Elbeuf, in Normandy, in a battalion of Norwegian-speaking Americans who had been trained to liberate a different country.{{src-telegram}} After the telegram his father never spoke Norwegian at home again, and within a generation the family could not read its own letters.' },
    { figure: 'telegram-1944', caption: 'Signe kept the telegram in the drawer of her sewing machine.' },
    { p: 'The four lines came together two at a time. A cut hand in Halifax joined Hardanger to Strathnaver in 1954. A parish dance in New Bedford joined Pico to Kamouraska in 1957. In 1984 a tide table did the rest.' },
    { figure: 'photo-wedding-1954', caption: 'Arne Halvorsen and Margaret Sinclair, 24 April 1954.' },
    { p: 'In 2016 [[ingrid-halvorsen|Ingrid]] posted a biscuit tin to her niece. [[#1|Clara]] mends books, and the letters were mouldy. She cleaned them first and read them afterwards, slowly, with a dictionary. When both halves of the tree were finally laid side by side, she noticed that Leif had died twenty kilometres from the church where Jeanne Perrin was baptised.{{src-ingrid}} It means nothing. She has never been able to leave it alone.' },
  ] },
];
