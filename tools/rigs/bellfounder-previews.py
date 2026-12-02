"""Encode browser-rendered frames as individual loops and a six-panel review."""
import argparse
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('frames', type=Path, help='BELLFOUNDER_FRAMES capture directory')
args = parser.parse_args()
out = Path(__file__).resolve().parents[2] / 'output/bellfounder'
out.mkdir(parents=True, exist_ok=True)
names = ['idle', 'attack', 'block', 'hit', 'temper', 'death']
frames = {name: [Image.open(p).convert('RGB') for p in sorted((args.frames/name).glob('*.png'))] for name in names}
if any(not value for value in frames.values()):
    raise ValueError('Capture all six animations before encoding previews')
for name, source in frames.items():
    sequence = list(source)
    durations = [50] * len(sequence)
    if name != 'idle':
        sequence.append(source[-1] if name == 'death' else frames['idle'][0]); durations.append(650)
    sequence[0].save(out/(name+'.webp'), save_all=True, append_images=sequence[1:], duration=durations, loop=0, quality=85, method=4)
panels = []
font = ImageFont.load_default(size=22)
for i in range(64):
    sheet = Image.new('RGB', (800, 1290), '#15191e')
    draw = ImageDraw.Draw(sheet)
    for cell, name in enumerate(names):
        x, y = (cell % 2)*400, (cell // 2)*430
        # Actions play once after a short rest; idle continues throughout.
        frame = frames['idle'][i % len(frames['idle'])] if name == 'idle' else (frames[name][i-7] if 7 <= i < 7+len(frames[name]) else (frames['death'][-1] if name == 'death' and i >= 7+len(frames[name]) else frames['idle'][0]))
        sheet.paste(frame.resize((400, 400), Image.Resampling.LANCZOS), (x, y+30))
        draw.text((x+16, y+3), {'idle':'Idle', 'attack':'Attack', 'block':'Block', 'hit':'Getting hit','temper':'Temper','death':'Death'}[name], font=font, fill='#efd5a4')
    panels.append(sheet)
panels[0].save(out/'six-animations.webp', save_all=True, append_images=panels[1:], duration=50, loop=0, quality=82, method=4)
panels[16].save(out/'six-animations.png')
print('Encoded six loops and a 3.2-second comparison preview.')
