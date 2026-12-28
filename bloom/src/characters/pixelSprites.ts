// Hand-drawn pixel sprites (dog + pests) from pixel maps, same chunky
// style as the atlas animals. Native facing: right.
import { ATLAS_FRAMES } from "../assets/atlas.generated";
import { PIXI } from "../garden/pixi";
import type { TextureRegistry } from "../garden/components/SpriteFactory";

export interface PixelMap { pal: Record<string, string>; rows: string[] }
export const PIXEL_MAPS: Record<string, PixelMap> = {
dog_idle:{pal:{B:'#9a6538',D:'#5d3a1e',L:'#c98a4b',W:'#f6e5bd',K:'#1f150f',R:'#c73e1d',P:'#f4a9c0'},rows:[
'..DD......................',
'.DBBD........BBBB.........',
'.DBBBD......BBBBBB........',
'..DBBBD....BDDDBBBB.......',
'...DBBBBBBBDDDDBKBB.......',
'....BBBBBBBBDDDBWWWK......',
'...BLBBBBBBBBRRWWWP.......',
'..BLLBBBBBBBBRRR..........',
'..BLBBBBBBBBBB............',
'...BBBBBBBBBB.............',
'...BB......BB.............',
'...BB......BB.............',
'..DWW......DWW............']},
dog_walk1:{pal:{B:'#9a6538',D:'#5d3a1e',L:'#c98a4b',W:'#f6e5bd',K:'#1f150f',R:'#c73e1d',P:'#f4a9c0'},rows:[
'..DD......................',
'.DBBD........BBBB.........',
'.DBBBD......BBBBBB........',
'..DBBBD....BDDDBBBB.......',
'...DBBBBBBBDDDDBKBB.......',
'....BBBBBBBBDDDBWWWK......',
'...BLBBBBBBBBRRWWWP.......',
'..BLLBBBBBBBBRRR..........',
'..BLBBBBBBBBBB............',
'...BBBBBBBBBB.............',
'..BB........BB............',
'..BB.........BB...........',
'.DWW.........DWW..........']},
dog_walk2:{pal:{B:'#9a6538',D:'#5d3a1e',L:'#c98a4b',W:'#f6e5bd',K:'#1f150f',R:'#c73e1d',P:'#f4a9c0'},rows:[
'..DD......................',
'.DBBD........BBBB.........',
'.DBBBD......BBBBBB........',
'..DBBBD....BDDDBBBB.......',
'...DBBBBBBBDDDDBKBB.......',
'....BBBBBBBBDDDBWWWK......',
'...BLBBBBBBBBRRWWWP.......',
'..BLLBBBBBBBBRRR..........',
'..BLBBBBBBBBBB............',
'...BBBBBBBBBB.............',
'....BB....BB..............',
'.....BBBBBB...............',
'....DWW..DWW..............']},
dog_sleep:{pal:{B:'#9a6538',D:'#5d3a1e',L:'#c98a4b',W:'#f6e5bd',K:'#1f150f',R:'#c73e1d',P:'#f4a9c0'},rows:[
'..........................',
'..........................',
'......DDDDDDDD............',
'....DDBBBBBBBBDD..........',
'...DBLLBBBBBDDDBD.........',
'..DBLLBBBBBBDDDKBD........',
'..DBBBBBBBBBBWWWK.........',
'...BBBBBBRRRR.............',
'....BBBBBBBB..............',
'.....DDDDDD...............',
'..........................',
'..........................',
'..........................']},
pest_rodent:{pal:{G:'#8a8a92',D:'#5a5a62',P:'#f4a9c0',K:'#1f150f',W:'#fff8e6'},rows:[
'..............','..DD..........','.DGGD....PP...','.GGGGGGGGP....','GGKGGGGGGG....',
'.GGGGGGGGD....','..GG..GG......','..DD..DD......']},
pest_aphid:{pal:{G:'#7ba23f',D:'#405535',K:'#1f150f'},rows:[
'..........','.G..G..G..','GGGGGGGGG.','GKGKGKGKG.','.GGGGGGG..','..G.G.G...']},
pest_bird:{pal:{B:'#354b72',W:'#f6e5bd',O:'#e9b842',K:'#1f150f'},rows:[
'............','....BBB.....','...BKWBB....','..BBBBBBBO..','.BBBBBBB....','..WWWW......',
'...B.B......','..OO.OO.....']},
pest_snail:{pal:{S:'#c98a4b',D:'#8a5a33',G:'#a9b75e',K:'#1f150f'},rows:[
'............','...DDDD.....','..DSSSS D...'.replace(' ',''),'..DSKSSD.G..','...DDDD.GG..',
'.GGGGGGGGG..','............','............']},
pest_boar:{pal:{B:'#6b4a33',D:'#453022',P:'#f4a9c0',W:'#fff8e6',K:'#1f150f'},rows:[
'................','..DD......DD....','.DBBD....DBBD...','..BBBBBBBBBB....',
'.BBBBBBBBBBBW...','BBKBBBBBBBBPP...','.BBBBBBBBBB.....','..BB......BB....','..DD......DD....']},
ladybug:{pal:{R:'#c73e1d',K:'#1f150f'},rows:[
'........','.KRRK...','RRKRRR..','RKRKRR..','.RRRR...','..K.K...']},
scarecrow:{pal:{H:'#e9b842',B:'#354b72',W:'#8a5a33',K:'#1f150f'},rows:[
'....HHHH....','...HHHHHH...','.....WW.....','..BBBBBBBB..','.W.BBBBBB.W.','....BBBB....',
'.....WW.....','.....WW.....','....W..W....']}};

export function makePixelSprites(textures: TextureRegistry): void {
  for (const name in PIXEL_MAPS) {
    if (textures[name]) continue;
    const map = PIXEL_MAPS[name];
    const canvas = document.createElement("canvas");
    canvas.width = map.rows[0].length * 6;
    canvas.height = map.rows.length * 6;
    const g = canvas.getContext("2d")!;
    map.rows.forEach((row, y) => {
      [...row].forEach((ch, x) => {
        if (map.pal[ch]) { g.fillStyle = map.pal[ch]; g.fillRect(x * 6, y * 6, 6, 6); }
      });
    });
    textures[name] = PIXI.Texture.from(canvas);
    ATLAS_FRAMES[name] = [-1, 0, 0, canvas.width, canvas.height];
  }
}
