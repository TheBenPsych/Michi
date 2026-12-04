"""Make the small 'other fonts' files for the Reading other fonts chapter.
Each keeps only kana, punctuation and the kanji used in the course, so the app stays small and offline.
Run: python3 scripts/subset-fonts.py <folder with the @fontsource packages unpacked as <name>/package/files/...>
Needs: pip install fonttools brotli"""
import re, sys, pathlib
from fontTools import subset
src = pathlib.Path(sys.argv[1]); root = pathlib.Path(__file__).resolve().parent.parent
text = ''.join(p.read_text(encoding='utf-8') for p in (root / 'src/data').glob('*.ts'))
chars = set(chr(c) for c in range(0x3041, 0x3100)) | set(chr(c) for c in range(0x30A0, 0x3100)) | set('。、・「」ー？！')
chars |= set(re.findall(r'[一-鿿々]', text))
FONTS = {'gothic': 'zen-maru-gothic/package/files/zen-maru-gothic-japanese-500-normal.woff2', 'mincho': 'shippori-mincho/package/files/shippori-mincho-japanese-500-normal.woff2',
         'sans': 'm-plus-1p/package/files/m-plus-1p-japanese-500-normal.woff2', 'pen': 'zen-kurenaido/package/files/zen-kurenaido-japanese-400-normal.woff2',
         'brush': 'yuji-syuku/package/files/yuji-syuku-japanese-400-normal.woff2', 'pop': 'hachi-maru-pop/package/files/hachi-maru-pop-japanese-400-normal.woff2'}
for name, f in FONTS.items():
    o = subset.Options(); o.flavor = 'woff2'; o.layout_features = ['*']
    font = subset.load_font(str(src / f), o); s = subset.Subsetter(o); s.populate(text=''.join(chars)); s.subset(font)
    out = root / f'src/assets/fonts/v-{name}.woff2'; subset.save_font(font, str(out), o); print(out.name, out.stat().st_size // 1024, 'KB')
