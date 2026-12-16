const fs=require('node:fs');
const keys=['aerial_grass_rock_diff','aerial_grass_rock_nor_gl','coast_sand_rocks_02_diff','rock_face_03_diff','rock_face_03_nor_gl'];
const files=keys.map(k=>'data:image/jpeg;base64,'+fs.readFileSync('assets/'+k+'_1k.jpg').toString('base64'));
const heads=['temple','moon','spirit'].map(name=>'data:image/png;base64,'+fs.readFileSync('assets/portraits/'+name+'.png').toString('base64'));
fs.writeFileSync('assets/surfaces.js','const surveyImages='+JSON.stringify(files)+';\nconst portraitSheets='+JSON.stringify(heads)+';\n');
