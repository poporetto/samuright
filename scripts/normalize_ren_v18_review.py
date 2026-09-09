"""Non-generative alignment pass on shipped v18; preserve original anatomy."""
from pathlib import Path
import json
import numpy as np
from PIL import Image, ImageDraw
from build_ren_directional_v18 import body_bbox

ROOT=Path(__file__).resolve().parents[1]
SOURCE=ROOT/'artwork/mascot/ronin-pixel-single-sword-v18/frames'
OUT=ROOT/'artwork/mascot/ren-v18-consistency-review'
NAMES=['idle','slash-left','slash-right','slash-up','slash-down','slash-up-right','slash-down-right']
SIZE=352

def anatomy_bbox(f):
    l,t,r,b=body_bbox(f)
    a=np.asarray(f)
    rgb=a[:,:,:3].astype(int)
    hair=(a[:,:,3]>128)&(rgb.max(2)<110)&((rgb.max(2)-rgb.min(2))<55)
    rows=np.flatnonzero(hair.sum(1)>=22)
    # Ignore the thin overhead katana when measuring anatomical height.
    if len(rows): t=int(rows[0])
    return l,t,r,b

def main():
    groups=[]; audit={}
    raw=[Image.open(SOURCE/f'{i:02}.png').convert('RGBA') for i in range(1,29)]
    target=float(np.median([anatomy_bbox(f)[3]-anatomy_bbox(f)[1] for f in raw[:4]]))
    for row,name in enumerate(NAMES):
        frames=raw[row*4:row*4+4]
        boxes=[anatomy_bbox(f) for f in frames]
        scale=target/float(np.median([b-t for l,t,r,b in boxes]))
        dest=OUT/'frames'/name;dest.mkdir(parents=True,exist_ok=True)
        normalized=[]
        for i,(f,(l,t,r,b)) in enumerate(zip(frames,boxes)):
            # Nearest-neighbor, uniform scale only; no re-drawing or limb warping.
            scaled=f.resize((round(f.width*scale),round(f.height*scale)),Image.Resampling.NEAREST)
            canvas=Image.new('RGBA',(SIZE,SIZE))
            canvas.alpha_composite(scaled,(round(SIZE/2-(l+r)/2*scale),round(302-b*scale)))
            canvas.save(dest/f'{i+1:02}.png');normalized.append(canvas)
        groups.append(normalized)
        audit[name]={'scale':scale,'source_frames':list(range(row*4+1,row*4+5)),'output_alpha_bounds':[f.getbbox() for f in normalized]}
    # Exact horizontal copies preserve every pose, effect, and timing.
    for target_row,source_row in ((5,3),(6,4)):
        name=NAMES[target_row]
        groups[target_row]=[f.transpose(Image.Transpose.FLIP_LEFT_RIGHT) for f in groups[source_row]]
        for i,f in enumerate(groups[target_row]):
            f.save(OUT/'frames'/name/f'{i+1:02}.png')
        audit[name]={**audit[NAMES[source_row]],'mirrored_from':NAMES[source_row],'output_alpha_bounds':[f.getbbox() for f in groups[target_row]]}
    def tile(f,label):
        bg=Image.new('RGB',(SIZE,SIZE+28),(24,31,44));bg.paste(f,(0,0),f)
        ImageDraw.Draw(bg).text((14,SIZE+6),label,fill=(224,232,246));return bg
    gifs=OUT/'gifs';gifs.mkdir(exist_ok=True)
    for name,frames in zip(NAMES,groups):
        ims=[tile(f,name) for f in frames]
        ims[0].save(gifs/f'{name}.gif',save_all=True,append_images=ims[1:],duration=[160,90,90,230] if name!='idle' else [350]*4,loop=0,disposal=2)
    boards=[]
    for i in range(4):
        board=Image.new('RGB',(SIZE*3,(SIZE+28)*3),(24,31,44))
        for j,(name,frames) in enumerate(zip(NAMES,groups)):
            board.paste(tile(frames[i],name),(j%3*SIZE,j//3*(SIZE+28)))
        # References at matching anatomical body height, keeping native aspect.
        for j,(path,label) in enumerate([(SOURCE/'01.png','REFERENCE: Ren v18'),(ROOT/'artwork/characters/hana-core-smooth-v5/frames/01.png','REFERENCE: Hana')],7):
            ref=Image.open(path).convert('RGBA'); canvas=Image.new('RGBA',(SIZE,SIZE));canvas.alpha_composite(ref,(48,64))
            board.paste(tile(canvas,label),(j%3*SIZE,j//3*(SIZE+28)))
        boards.append(board)
    boards[0].save(OUT/'all-movements.gif',save_all=True,append_images=boards[1:],duration=[160,90,90,230],loop=0,disposal=2)
    boards[2].save(OUT/'comparison.png')
    sheet=Image.new('RGBA',(SIZE*4,SIZE*7))
    for j,frames in enumerate(groups):
        for i,f in enumerate(frames):sheet.alpha_composite(f,(i*SIZE,j*SIZE))
    sheet.save(OUT/'ren-v18-aligned-sheet.png')
    strip=Image.new('RGBA',(SIZE*28,SIZE))
    for j,frames in enumerate(groups):
        for i,f in enumerate(frames):strip.alpha_composite(f,((j*4+i)*SIZE,0))
    strip.save(ROOT/'public/assets/mascot/ren-v18-consistent-strip.png')
    (OUT/'audit.json').write_text(json.dumps(audit,indent=2))
    (OUT/'README.md').write_text('V18 consistency review\n\nUses original v18 artwork. Uniform scale per sequence, nearest-neighbor resampling, torso-centered alignment and shared foot baseline. Frames padded to 352px. Slash up-right is an exact horizontal mirror of normalized slash up; slash down-right is an exact horizontal mirror of normalized slash down, with identical timing. No generated character replacement, no pose warping, no new VFX. Padding cannot recover artwork already clipped in the original source. The app uses the generated 28-frame public/assets/mascot/ren-v18-consistent-strip.png; CSS compensates for padding to preserve displayed size.\n')
    print(json.dumps(audit,indent=2))

if __name__=='__main__':main()
