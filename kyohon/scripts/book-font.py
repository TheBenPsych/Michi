"""Make src/assets/fonts/v-book.woff2: Shippori Mincho (OFL, @fontsource/shippori-mincho) cut down to kana and every kanji
in the course, for vertical 'book' reading (src/reuse.ts tate()). Run from kyohon:
    npm pack @fontsource/shippori-mincho && tar xzf fontsource-shippori-mincho-*.tgz -C /tmp/sm && python3 scripts/book-font.py /tmp/sm
Needs: pip install fonttools brotli"""
import re, sys
from fontTools import subset
text = open('src/data/lines.json', encoding='utf-8').read() + open('src/data/kana.ts', encoding='utf-8').read()
chars = set(chr(c) for c in range(0x3041, 0x3100)) | set(chr(c) for c in range(0x30A0, 0x3100)) | set('。、・「」『』ー？！（）〜…０１２３４５６７８９') | set(re.findall(r'[一-鿿々]', text))
o = subset.Options(); o.flavor = 'woff2'; o.layout_features = ['*']
f = subset.load_font(sys.argv[1] + '/package/files/shippori-mincho-japanese-500-normal.woff2', o)
s = subset.Subsetter(o); s.populate(text=''.join(chars)); s.subset(f)
subset.save_font(f, 'src/assets/fonts/v-book.woff2', o)
