import { Font } from '@react-pdf/renderer';
import inter4 from '@fontsource/inter/files/inter-latin-400-normal.woff?url';
import inter7 from '@fontsource/inter/files/inter-latin-700-normal.woff?url';
import lora4 from '@fontsource/lora/files/lora-latin-400-normal.woff?url';
import lora7 from '@fontsource/lora/files/lora-latin-700-normal.woff?url';
import merri4 from '@fontsource/merriweather/files/merriweather-latin-400-normal.woff?url';
import merri7 from '@fontsource/merriweather/files/merriweather-latin-700-normal.woff?url';
import source4 from '@fontsource/source-sans-3/files/source-sans-3-latin-400-normal.woff?url';
import source7 from '@fontsource/source-sans-3/files/source-sans-3-latin-700-normal.woff?url';

const families = { Inter: [inter4, inter7], Lora: [lora4, lora7], Merriweather: [merri4, merri7], 'Source Sans': [source4, source7] };
for (const [family, [regular, bold]] of Object.entries(families))
  Font.register({ family, fonts: [{ src: regular }, { src: bold, fontWeight: 700 }] });

// No automatic hyphenation; only very long strings (such as URLs) may break.
Font.registerHyphenationCallback((word) => (word.length > 28 ? (word.match(/.{1,14}/g) ?? [word]) : [word]));
