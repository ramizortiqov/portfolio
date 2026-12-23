/* ====================================================================
   THE GARDEN BETWEEN US — everything you may want to change lives here.
   Edit the text between the quotes, save, refresh the page.
   (Инструкция на русском — в README.md)
   ==================================================================== */

const ASSETS = {
  /* CHAPTER 5 — your drawings, shown exactly as you made them.
     crop: shape of the window on the page (width / height); focus: which part it shows.
     The enlarged view always shows the whole drawing. */
  eyeDrawings: [
    { src: 'assets/images/eye-drawings/eye-03.jpg', alt: 'Pencil drawing: two eyes above a dark scarf held up by a hand with rings', note: '', crop: 1.03, focus: '50% 50%' },
    { src: 'assets/images/eye-drawings/eye-02.jpg', alt: 'Pencil drawing: two eyes glancing to the side, framed by dark fabric', note: '', crop: 1.42, focus: '45% 40%' },
    { src: 'assets/images/eye-drawings/eye-01.jpg', alt: 'Pencil drawing of a single eye with long lashes, a pencil lying beside it', note: '', crop: 0.86, focus: '50% 30%' }
  ],

  /* CHAPTER 6 — the album. Change "caption" freely; '' hides it. */
  photographs: [
    { src: 'assets/images/polaroids/photo-01.jpg', alt: 'Portrait in a dark headscarf, sunglasses lowered, a heart covering part of the face', caption: 'one look, no words left' },
    { src: 'assets/images/polaroids/photo-03.jpg', alt: 'Close-up of an eye and a small green chameleon resting on a hand', caption: 'even he forgot to hide' },
    { video: 'assets/images/polaroids/moment-05.mp4', poster: 'assets/images/polaroids/moment-05-poster.jpg', alt: 'A short silent clip: letters written in the sand, then the sea', caption: 'the sea read it first' },
    { src: 'assets/images/polaroids/photo-02.jpg', alt: 'Mirror picture, half hidden behind a phone', caption: 'half hidden, all light' },
    { src: 'assets/images/polaroids/photo-04.jpg', alt: 'Two smiling faces close together and a peace sign, in warm light', caption: 'the warmest corner' }
  ],

  /* THE SONG — her recording, playing softly through the whole site, again and again.
     The first file the browser can play is used. volume: 0 (silent) to 1 (as recorded). */
  song: {
    files: [{ src: 'assets/audio/singing-recording.mp3', type: 'audio/mpeg' }],
    volume: 1
  }
};

/* THE SECRET LETTER — in the envelope in Chapter 4. One line = one paragraph.
   Make it yours: any language works. */
const LETTER = {
  greeting: '',
  paragraphs: [
    'I am better with a pencil than with words, so I built you a garden.',
    'If an evening ever feels heavy, come back here. The roses do not close, the song does not end, and nobody will ask you anything.',
    'I only wanted you to know that somewhere, under another sky, someone thinks of you and the whole room grows warmer.'
  ],
  signature: ''
};
