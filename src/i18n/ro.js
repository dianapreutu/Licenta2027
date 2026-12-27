// ro.js
// Textele aplicației în română (limba de bază). Fiecare cheie trebuie să existe și în en.js;
// un test (i18n.test.js) verifică asta. În texte, {nume} este un loc pentru o valoare.

export const ro = {
  // Antet și navigare
  'header.about': 'Despre aplicație',
  'header.backup': 'Backup: exportă sau importă datele',
  'header.backupLabel': 'Backup',
  'language.label': 'Limba: română. Apasă pentru engleză.',
  'nav.home': 'Acasă',
  'nav.history': 'Istoric',
  'nav.evolution': 'Evoluție',
  'nav.journal': 'Jurnal',

  // Tema
  'theme.label': 'Temă: {state}. Apasă pentru a o schimba.',
  'theme.auto': 'automată',
  'theme.light': 'deschisă',
  'theme.dark': 'întunecată',

  // Unități cu singular și plural (vezi countText)
  'unit.photo.one': 'poză',
  'unit.photo.many': 'poze',
  'unit.day.one': 'zi',
  'unit.day.many': 'zile',

  // Acasă
  'home.latestAlt': 'Ultima poză a cicatricii',
  'home.latest': 'Ultima poză',
  'home.today': 'azi',
  'home.yesterday': 'ieri',
  'home.ago': 'acum {time}',
  'home.drawContour': 'Desenează conturul ›',
  'home.ongoingCare': 'Îngrijiri în curs',
  'home.careSince': 'din {date}, ziua {day}',
  'home.about': 'Despre aplicație',
  'home.step1.title': 'Fotografiezi cicatricea',
  'home.step1.text': 'Te aliniezi după poza anterioară, afișată transparent peste cameră, ca pozele să fie comparabile.',
  'home.step2.title': 'Desenezi conturul',
  'home.step2.text': 'Cu degetul, pe poză. Aplicația calculează suprafața și lungimea, în pixeli sau în milimetri, dacă ai calibrat scara.',
  'home.step3.title': 'Urmărești evoluția',
  'home.step3.text': 'Compari pozele între ele și vezi măsurătorile în timp, alături de îngrijiri și simptome.',
  'home.privacy': 'Datele rămân doar pe telefonul tău. Le poți muta pe alt dispozitiv prin backup-ul criptat.',
  'home.disclaimer': 'Aplicația nu pune diagnostice și nu înlocuiește controlul medical.',
  'home.explore': 'Explorează',
  'home.tile.photos': 'Toate pozele',
  'home.tile.compare': 'Înainte și după',
  'home.tile.compareDetail': 'compară două poze',
  'home.tile.evolution': 'Evoluția',
  'home.tile.evolutionDetail': 'măsurătorile în timp',
  'home.tile.journal': 'Jurnalul',
  'home.tile.journalDetail': 'îngrijiri și simptome',

  // Pagina de început
  'welcome.name': 'Scar Monitor',
  'welcome.title': 'Vezi cum se vindecă cicatricea, poză cu poză.',
  'welcome.lead': 'Fotografiază cicatricea periodic, notează îngrijirile și simptomele, iar aplicația îți arată evoluția în timp.',
  'welcome.f1.title': 'Poze făcute la fel de fiecare dată',
  'welcome.f1.text': 'Te aliniezi după poza anterioară, afișată transparent peste cameră.',
  'welcome.f2.title': 'Schimbări pe care te poți baza',
  'welcome.f2.text': 'Aplicația îți arată când o diferență este mai mare decât variația normală dintre poze.',
  'welcome.f3.title': 'Doar pe telefonul tău',
  'welcome.f3.text': 'Pozele, îngrijirile și simptomele nu sunt trimise nicăieri.',
  'welcome.start': 'Începe',
  'welcome.disclaimer': 'Aplicația nu pune diagnostice și nu înlocuiește controlul medical.'
};
