// en.js
// The app texts in English. Every key must exist in ro.js too (checked by i18n.test.js).
// In a text, {name} is a placeholder for a value.

export const en = {
  // Header and navigation
  'header.about': 'About the app',
  'header.backup': 'Backup: export or import your data',
  'header.backupLabel': 'Backup',
  'language.label': 'Language: English. Press for Romanian.',
  'nav.home': 'Home',
  'nav.history': 'History',
  'nav.evolution': 'Progress',
  'nav.journal': 'Journal',

  // Theme
  'theme.label': 'Theme: {state}. Press to change it.',
  'theme.auto': 'automatic',
  'theme.light': 'light',
  'theme.dark': 'dark',

  // Units with singular and plural (see countText)
  'unit.photo.one': 'photo',
  'unit.photo.many': 'photos',
  'unit.day.one': 'day',
  'unit.day.many': 'days',

  // Home
  'home.latestAlt': 'Latest photo of the scar',
  'home.latest': 'Latest photo',
  'home.today': 'today',
  'home.yesterday': 'yesterday',
  'home.ago': '{time} ago',
  'home.drawContour': 'Draw the contour ›',
  'home.ongoingCare': 'Ongoing care',
  'home.careSince': 'since {date}, day {day}',
  'home.about': 'About the app',
  'home.step1.title': 'Photograph the scar',
  'home.step1.text': 'Line up with the previous photo, shown transparently over the camera, so the photos can be compared.',
  'home.step2.title': 'Draw the contour',
  'home.step2.text': 'With your finger, on the photo. The app calculates the area and length, in pixels or in millimetres if you calibrated the scale.',
  'home.step3.title': 'Follow the progress',
  'home.step3.text': 'Compare photos with each other and see the measurements over time, next to care and symptoms.',
  'home.privacy': 'Your data stays on your phone only. You can move it to another device with the encrypted backup.',
  'home.disclaimer': 'The app does not diagnose and does not replace medical follow-up.',
  'home.explore': 'Explore',
  'home.tile.photos': 'All photos',
  'home.tile.compare': 'Before and after',
  'home.tile.compareDetail': 'compare two photos',
  'home.tile.evolution': 'Progress',
  'home.tile.evolutionDetail': 'measurements over time',
  'home.tile.journal': 'Journal',
  'home.tile.journalDetail': 'care and symptoms',

  // Welcome page
  'welcome.name': 'Scar Monitor',
  'welcome.title': 'See how your scar heals, photo by photo.',
  'welcome.lead': 'Photograph the scar regularly, note your care and symptoms, and the app shows you the progress over time.',
  'welcome.f1.title': 'Photos taken the same way every time',
  'welcome.f1.text': 'Line up with the previous photo, shown transparently over the camera.',
  'welcome.f2.title': 'Changes you can rely on',
  'welcome.f2.text': 'The app shows you when a difference is larger than the normal variation between photos.',
  'welcome.f3.title': 'Only on your phone',
  'welcome.f3.text': 'Photos, care and symptoms are not sent anywhere.',
  'welcome.start': 'Start',
  'welcome.disclaimer': 'The app does not diagnose and does not replace medical follow-up.'
};
