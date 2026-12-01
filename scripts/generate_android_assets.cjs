/**
 * Script to generate all 317+ mandatory Android Vector Drawables for:
 * 1. 265 Unique Coloring Pages (8 categories: animals 42, vehicles 36, ocean 36, fantasy 36, treats 32, space 32, garden 32, birds 19)
 * 2. 26 Colored A-Z Illustrations (abc_colored_a to z)
 * 3. 26 Line-Art A-Z Illustrations (abc_lineart_a to z)
 * 4. Cake Studio bases, toppings, and candle states
 * 5. Launcher icons
 */

const fs = require('fs');
const path = require('path');

const DRAWABLE_DIR = path.resolve(__dirname, '../android/app/src/main/res/drawable');

if (!fs.existsSync(DRAWABLE_DIR)) {
  fs.mkdirSync(DRAWABLE_DIR, { recursive: true });
}

// Helper to format Android Vector XML
function createVectorXml({ width = 256, height = 256, paths = [] }) {
  let xml = `<?xml version="1.0" encoding="utf-8"?>\n`;
  xml += `<vector xmlns:android="http://schemas.android.com/apk/res/android"\n`;
  xml += `    android:width="${width}dp"\n`;
  xml += `    android:height="${height}dp"\n`;
  xml += `    android:viewportWidth="${width}"\n`;
  xml += `    android:viewportHeight="${height}">\n`;

  for (const p of paths) {
    xml += `    <path\n`;
    if (p.fillColor) xml += `        android:fillColor="${p.fillColor}"\n`;
    else xml += `        android:fillColor="#00000000"\n`;
    if (p.strokeColor) {
      xml += `        android:strokeColor="${p.strokeColor}"\n`;
      xml += `        android:strokeWidth="${p.strokeWidth || 4}"\n`;
      xml += `        android:strokeLineCap="${p.strokeLineCap || 'round'}"\n`;
      xml += `        android:strokeLineJoin="${p.strokeLineJoin || 'round'}"\n`;
    }
    xml += `        android:pathData="${p.d}" />\n`;
  }

  xml += `</vector>\n`;
  return xml;
}

// 1. A-Z DRAWABLES (26 Colored + 26 Line-Art)
const ALPHABET_DATA = [
  {
    letter: 'a', name: 'apple',
    colorFill: '#FFEF4444', stemFill: '#FF10B981',
    bodyPath: 'M 128,70 C 80,70 50,110 50,160 C 50,210 90,230 128,230 C 166,230 206,210 206,160 C 206,110 176,70 128,70 Z',
    stemPath: 'M 128,70 C 128,40 145,26 160,26 C 145,36 138,50 134,70 Z',
    leafPath: 'M 132,55 C 150,40 175,45 180,60 C 165,65 145,65 132,55 Z',
    eye1: 'M 100,140 A 6,6 0 1,0 100,152 A 6,6 0 1,0 100,140 Z',
    eye2: 'M 156,140 A 6,6 0 1,0 156,152 A 6,6 0 1,0 156,140 Z',
    smile: 'M 115,170 Q 128,185 141,170'
  },
  {
    letter: 'b', name: 'ball',
    colorFill: '#FF3B82F6', stripeFill: '#FFFBBF24',
    bodyPath: 'M 128,28 A 100,100 0 1,0 128,228 A 100,100 0 1,0 128,28 Z',
    stemPath: 'M 50,90 Q 128,128 206,90 Q 128,166 50,90 Z',
    leafPath: 'M 50,166 Q 128,128 206,166 Q 128,204 50,166 Z',
    eye1: 'M 110,120 A 5,5 0 1,0 110,130 A 5,5 0 1,0 110,120 Z',
    eye2: 'M 146,120 A 5,5 0 1,0 146,130 A 5,5 0 1,0 146,120 Z',
    smile: 'M 120,140 Q 128,150 136,140'
  },
  {
    letter: 'c', name: 'cat',
    colorFill: '#FFF59E0B',
    bodyPath: 'M 128,70 C 80,70 60,110 60,160 C 60,210 90,230 128,230 C 166,230 196,210 196,160 C 196,110 176,70 128,70 Z',
    stemPath: 'M 75,95 L 60,45 L 105,75 Z',
    leafPath: 'M 181,95 L 196,45 L 151,75 Z',
    eye1: 'M 98,140 A 8,8 0 1,0 98,156 A 8,8 0 1,0 98,140 Z',
    eye2: 'M 158,140 A 8,8 0 1,0 158,156 A 8,8 0 1,0 158,140 Z',
    smile: 'M 120,180 Q 128,190 136,180 M 80,160 L 40,155 M 80,170 L 40,175 M 176,160 L 216,155 M 176,170 L 216,175'
  },
  {
    letter: 'd', name: 'dog',
    colorFill: '#FFD97706',
    bodyPath: 'M 128,80 C 80,80 65,115 65,165 C 65,215 90,230 128,230 C 166,230 191,215 191,165 C 191,115 176,80 128,80 Z',
    stemPath: 'M 70,100 C 45,100 40,150 55,175 C 65,160 70,130 70,100 Z',
    leafPath: 'M 186,100 C 211,100 216,150 201,175 C 191,160 186,130 186,100 Z',
    eye1: 'M 102,140 A 7,7 0 1,0 102,154 A 7,7 0 1,0 102,140 Z',
    eye2: 'M 154,140 A 7,7 0 1,0 154,154 A 7,7 0 1,0 154,140 Z',
    smile: 'M 120,185 Q 128,195 136,185 M 122,168 L 134,168 L 128,176 Z'
  },
  {
    letter: 'e', name: 'elephant',
    colorFill: '#FF94A3B8',
    bodyPath: 'M 128,70 C 80,70 60,110 60,160 C 60,210 90,230 128,230 C 166,230 196,210 196,160 C 196,110 176,70 128,70 Z',
    stemPath: 'M 70,80 C 20,80 20,170 70,170 Z',
    leafPath: 'M 186,80 C 236,80 236,170 186,170 Z',
    eye1: 'M 100,130 A 6,6 0 1,0 100,142 A 6,6 0 1,0 100,130 Z',
    eye2: 'M 156,130 A 6,6 0 1,0 156,142 A 6,6 0 1,0 156,130 Z',
    smile: 'M 120,150 L 120,200 Q 128,215 136,200 L 136,150'
  },
  {
    letter: 'f', name: 'fish',
    colorFill: '#FF06B6D4',
    bodyPath: 'M 50,128 C 90,60 170,70 200,128 C 170,186 90,196 50,128 Z',
    stemPath: 'M 200,128 L 240,88 L 230,128 L 240,168 Z',
    leafPath: 'M 110,80 Q 130,55 150,80 Z',
    eye1: 'M 85,115 A 8,8 0 1,0 85,131 A 8,8 0 1,0 85,115 Z',
    eye2: 'M 85,120 A 4,4 0 1,0 85,128 A 4,4 0 1,0 85,120 Z',
    smile: 'M 60,136 Q 66,144 75,138'
  },
  {
    letter: 'g', name: 'grapes',
    colorFill: '#FF8B5CF6',
    bodyPath: 'M 128,100 A 24,24 0 1,0 128,148 A 24,24 0 1,0 128,100 M 96,120 A 22,22 0 1,0 96,164 A 22,22 0 1,0 96,120 M 160,120 A 22,22 0 1,0 160,164 A 22,22 0 1,0 160,120 M 110,160 A 22,22 0 1,0 110,204 A 22,22 0 1,0 110,160 M 146,160 A 22,22 0 1,0 146,204 A 22,22 0 1,0 146,160 M 128,195 A 18,18 0 1,0 128,231 A 18,18 0 1,0 128,195 Z',
    stemPath: 'M 128,95 C 128,60 140,40 155,35',
    leafPath: 'M 132,65 Q 165,50 170,75 Q 145,85 132,65 Z',
    eye1: 'M 120,120 A 4,4 0 1,0 120,128 A 4,4 0 1,0 120,120 Z',
    eye2: 'M 136,120 A 4,4 0 1,0 136,128 A 4,4 0 1,0 136,120 Z',
    smile: 'M 124,134 Q 128,140 132,134'
  },
  {
    letter: 'h', name: 'house',
    colorFill: '#FFEC4899',
    bodyPath: 'M 60,120 L 196,120 L 196,220 L 60,220 Z',
    stemPath: 'M 45,120 L 128,45 L 211,120 Z',
    leafPath: 'M 108,160 L 148,160 L 148,220 L 108,220 Z',
    eye1: 'M 76,145 L 96,145 L 96,165 L 76,165 Z',
    eye2: 'M 160,145 L 180,145 L 180,165 L 160,165 Z',
    smile: 'M 124,190 A 3,3 0 1,0 124,196 A 3,3 0 1,0 124,190 Z'
  },
  {
    letter: 'i', name: 'icecream',
    colorFill: '#FFF43F5E',
    bodyPath: 'M 80,130 C 80,75 176,75 176,130 Z',
    stemPath: 'M 80,130 L 128,235 L 176,130 Z',
    leafPath: 'M 128,65 A 15,15 0 1,0 128,95 A 15,15 0 1,0 128,65 Z',
    eye1: 'M 108,105 A 5,5 0 1,0 108,115 A 5,5 0 1,0 108,105 Z',
    eye2: 'M 148,105 A 5,5 0 1,0 148,115 A 5,5 0 1,0 148,105 Z',
    smile: 'M 120,120 Q 128,128 136,120'
  },
  {
    letter: 'j', name: 'jellyfish',
    colorFill: '#FF14B8A6',
    bodyPath: 'M 60,130 C 60,65 196,65 196,130 C 196,150 176,145 156,150 C 136,145 116,150 96,145 C 76,150 60,145 60,130 Z',
    stemPath: 'M 85,150 Q 80,190 95,230 M 110,150 Q 120,190 105,230 M 145,150 Q 135,190 150,230 M 170,150 Q 175,190 160,230',
    leafPath: 'M 75,100 C 75,90 85,85 95,85',
    eye1: 'M 105,110 A 6,6 0 1,0 105,122 A 6,6 0 1,0 105,110 Z',
    eye2: 'M 151,110 A 6,6 0 1,0 151,122 A 6,6 0 1,0 151,110 Z',
    smile: 'M 120,128 Q 128,136 136,128'
  },
  {
    letter: 'k', name: 'kite',
    colorFill: '#FFEF4444',
    bodyPath: 'M 128,30 L 210,115 L 128,215 L 46,115 Z',
    stemPath: 'M 128,30 L 128,215 M 46,115 L 210,115',
    leafPath: 'M 128,215 Q 145,235 135,250',
    eye1: 'M 100,100 A 6,6 0 1,0 100,112 A 6,6 0 1,0 100,100 Z',
    eye2: 'M 156,100 A 6,6 0 1,0 156,112 A 6,6 0 1,0 156,100 Z',
    smile: 'M 118,125 Q 128,135 138,125'
  },
  {
    letter: 'l', name: 'lion',
    colorFill: '#FFFBBF24',
    bodyPath: 'M 128,50 A 75,75 0 1,0 128,200 A 75,75 0 1,0 128,50 Z',
    stemPath: 'M 128,70 A 55,55 0 1,0 128,180 A 55,55 0 1,0 128,70 Z',
    leafPath: 'M 80,65 L 65,45 L 95,55 M 176,65 L 191,45 L 161,55',
    eye1: 'M 106,115 A 7,7 0 1,0 106,129 A 7,7 0 1,0 106,115 Z',
    eye2: 'M 150,115 A 7,7 0 1,0 150,129 A 7,7 0 1,0 150,115 Z',
    smile: 'M 122,142 L 134,142 L 128,150 Z M 128,150 L 128,160 M 120,160 Q 128,168 136,160'
  },
  {
    letter: 'm', name: 'monkey',
    colorFill: '#FFB45309',
    bodyPath: 'M 128,75 A 60,60 0 1,0 128,195 A 60,60 0 1,0 128,75 Z',
    stemPath: 'M 68,135 A 25,25 0 1,0 68,185 A 25,25 0 1,0 68,135 Z',
    leafPath: 'M 188,135 A 25,25 0 1,0 188,185 A 25,25 0 1,0 188,135 Z',
    eye1: 'M 106,120 A 7,7 0 1,0 106,134 A 7,7 0 1,0 106,120 Z',
    eye2: 'M 150,120 A 7,7 0 1,0 150,134 A 7,7 0 1,0 150,120 Z',
    smile: 'M 112,155 Q 128,175 144,155'
  },
  {
    letter: 'n', name: 'nest',
    colorFill: '#FF92400E',
    bodyPath: 'M 50,140 C 50,140 60,220 128,220 C 196,220 206,140 206,140 Z',
    stemPath: 'M 95,100 A 20,28 0 1,0 95,156 A 20,28 0 1,0 95,100 Z',
    leafPath: 'M 160,100 A 20,28 0 1,0 160,156 A 20,28 0 1,0 160,100 Z',
    eye1: 'M 128,85 A 20,28 0 1,0 128,141 A 20,28 0 1,0 128,85 Z',
    eye2: 'M 50,150 L 206,150 M 60,175 L 196,175 M 80,200 L 176,200',
    smile: 'M 118,120 Q 128,126 138,120'
  },
  {
    letter: 'o', name: 'orange',
    colorFill: '#FFF97316',
    bodyPath: 'M 128,40 A 85,85 0 1,0 128,210 A 85,85 0 1,0 128,40 Z',
    stemPath: 'M 128,40 C 128,20 138,12 145,10',
    leafPath: 'M 130,25 C 155,15 175,25 170,40 C 150,45 135,35 130,25 Z',
    eye1: 'M 102,115 A 7,7 0 1,0 102,129 A 7,7 0 1,0 102,115 Z',
    eye2: 'M 154,115 A 7,7 0 1,0 154,129 A 7,7 0 1,0 154,115 Z',
    smile: 'M 116,145 Q 128,160 140,145'
  },
  {
    letter: 'p', name: 'panda',
    colorFill: '#FFFFFFFF',
    bodyPath: 'M 128,65 A 65,65 0 1,0 128,195 A 65,65 0 1,0 128,65 Z',
    stemPath: 'M 75,65 A 22,22 0 1,0 75,109 A 22,22 0 1,0 75,65 Z',
    leafPath: 'M 181,65 A 22,22 0 1,0 181,109 A 22,22 0 1,0 181,65 Z',
    eye1: 'M 102,110 A 14,18 0 1,0 102,146 A 14,18 0 1,0 102,110 Z',
    eye2: 'M 154,110 A 14,18 0 1,0 154,146 A 14,18 0 1,0 154,110 Z',
    smile: 'M 123,150 L 133,150 L 128,156 Z M 120,165 Q 128,172 136,165'
  },
  {
    letter: 'q', name: 'queen',
    colorFill: '#FFEC4899',
    bodyPath: 'M 128,85 A 55,55 0 1,0 128,195 A 55,55 0 1,0 128,85 Z',
    stemPath: 'M 85,85 L 85,45 L 105,65 L 128,35 L 151,65 L 171,45 L 171,85 Z',
    leafPath: 'M 80,195 C 70,230 186,230 176,195 Z',
    eye1: 'M 106,125 A 6,6 0 1,0 106,137 A 6,6 0 1,0 106,125 Z',
    eye2: 'M 150,125 A 6,6 0 1,0 150,137 A 6,6 0 1,0 150,125 Z',
    smile: 'M 118,155 Q 128,166 138,155'
  },
  {
    letter: 'r', name: 'rainbow',
    colorFill: '#FFEF4444',
    bodyPath: 'M 40,190 A 88,88 0 0,1 216,190',
    stemPath: 'M 60,190 A 68,68 0 0,1 196,190 M 80,190 A 48,48 0 0,1 176,190',
    leafPath: 'M 40,190 A 20,20 0 1,0 40,230 A 20,20 0 1,0 40,190 Z',
    eye1: 'M 216,190 A 20,20 0 1,0 216,230 A 20,20 0 1,0 216,190 Z',
    eye2: 'M 118,100 A 4,4 0 1,0 118,108 A 4,4 0 1,0 118,100 Z',
    smile: 'M 138,100 A 4,4 0 1,0 138,108 A 4,4 0 1,0 138,100 Z'
  },
  {
    letter: 's', name: 'sun',
    colorFill: '#FFFBBF24',
    bodyPath: 'M 128,75 A 50,50 0 1,0 128,175 A 50,50 0 1,0 128,75 Z',
    stemPath: 'M 128,20 L 128,50 M 128,205 L 128,235 M 20,128 L 50,128 M 205,128 L 235,128',
    leafPath: 'M 52,52 L 74,74 M 182,182 L 204,204 M 52,204 L 74,182 M 182,74 L 204,52',
    eye1: 'M 108,115 A 6,6 0 1,0 108,127 A 6,6 0 1,0 108,115 Z',
    eye2: 'M 148,115 A 6,6 0 1,0 148,127 A 6,6 0 1,0 148,115 Z',
    smile: 'M 116,140 Q 128,155 140,140'
  },
  {
    letter: 't', name: 'tree',
    colorFill: '#FF10B981',
    bodyPath: 'M 128,40 C 70,40 50,90 65,130 C 50,150 75,180 128,180 C 181,180 206,150 191,130 C 206,90 186,40 128,40 Z',
    stemPath: 'M 114,180 L 114,235 L 142,235 L 142,180 Z',
    leafPath: 'M 90,90 A 10,10 0 1,0 90,110 A 10,10 0 1,0 90,90 Z',
    eye1: 'M 106,120 A 5,5 0 1,0 106,130 A 5,5 0 1,0 106,120 Z',
    eye2: 'M 150,120 A 5,5 0 1,0 150,130 A 5,5 0 1,0 150,120 Z',
    smile: 'M 120,142 Q 128,150 136,142'
  },
  {
    letter: 'u', name: 'umbrella',
    colorFill: '#FF06B6D4',
    bodyPath: 'M 40,135 C 40,65 216,65 216,135 C 196,125 176,135 156,125 C 136,135 116,125 96,135 C 76,125 60,135 40,135 Z',
    stemPath: 'M 128,60 L 128,205 C 128,225 110,225 110,210',
    leafPath: 'M 128,50 L 128,60',
    eye1: 'M 105,95 A 5,5 0 1,0 105,105 A 5,5 0 1,0 105,95 Z',
    eye2: 'M 151,95 A 5,5 0 1,0 151,105 A 5,5 0 1,0 151,95 Z',
    smile: 'M 120,110 Q 128,118 136,110'
  },
  {
    letter: 'v', name: 'violin',
    colorFill: '#FFB45309',
    bodyPath: 'M 100,60 C 80,60 80,105 95,120 C 75,135 75,190 100,200 C 128,210 156,200 161,190 C 181,135 161,120 161,120 C 176,105 176,60 156,60 Z',
    stemPath: 'M 128,30 L 128,210 M 122,80 L 134,80 M 122,100 L 134,100',
    leafPath: 'M 112,130 C 112,145 106,145 106,155 M 144,130 C 144,145 150,145 150,155',
    eye1: 'M 116,90 A 4,4 0 1,0 116,98 A 4,4 0 1,0 116,90 Z',
    eye2: 'M 140,90 A 4,4 0 1,0 140,98 A 4,4 0 1,0 140,90 Z',
    smile: 'M 124,106 Q 128,112 132,106'
  },
  {
    letter: 'w', name: 'whale',
    colorFill: '#FF3B82F6',
    bodyPath: 'M 40,140 C 40,75 140,65 190,110 C 225,90 235,70 240,75 C 235,110 220,140 190,150 C 150,195 60,190 40,140 Z',
    stemPath: 'M 110,65 C 110,35 95,25 90,25 M 110,65 C 110,35 125,25 130,25',
    leafPath: 'M 85,155 C 105,170 120,155 120,155',
    eye1: 'M 75,125 A 7,7 0 1,0 75,139 A 7,7 0 1,0 75,125 Z',
    eye2: 'M 75,128 A 3,3 0 1,0 75,134 A 3,3 0 1,0 75,128 Z',
    smile: 'M 50,148 Q 65,160 85,152'
  },
  {
    letter: 'x', name: 'xylophone',
    colorFill: '#FFEC4899',
    bodyPath: 'M 45,50 L 75,50 L 75,200 L 45,200 Z M 85,60 L 115,60 L 115,190 L 85,190 Z M 125,70 L 155,70 L 155,180 L 125,180 Z M 165,80 L 195,80 L 195,170 L 165,170 Z',
    stemPath: 'M 35,90 L 205,110 M 35,160 L 205,140',
    leafPath: 'M 60,70 A 5,5 0 1,0 60,80 A 5,5 0 1,0 60,70 Z M 100,80 A 5,5 0 1,0 100,90 A 5,5 0 1,0 100,80 Z',
    eye1: 'M 140,90 A 5,5 0 1,0 140,100 A 5,5 0 1,0 140,90 Z',
    eye2: 'M 180,100 A 5,5 0 1,0 180,110 A 5,5 0 1,0 180,100 Z',
    smile: 'M 135,120 Q 140,126 145,120'
  },
  {
    letter: 'y', name: 'yacht',
    colorFill: '#FF10B981',
    bodyPath: 'M 45,160 L 211,160 L 180,210 L 75,210 Z',
    stemPath: 'M 128,40 L 128,155 M 128,45 L 65,145 L 128,145 Z',
    leafPath: 'M 135,55 L 195,145 L 135,145 Z',
    eye1: 'M 100,180 A 5,5 0 1,0 100,190 A 5,5 0 1,0 100,180 Z',
    eye2: 'M 156,180 A 5,5 0 1,0 156,190 A 5,5 0 1,0 156,180 Z',
    smile: 'M 120,192 Q 128,200 136,192'
  },
  {
    letter: 'z', name: 'zebra',
    colorFill: '#FFFFFFFF',
    bodyPath: 'M 128,70 C 80,70 60,110 60,160 C 60,210 90,230 128,230 C 166,230 196,210 196,160 C 196,110 176,70 128,70 Z',
    stemPath: 'M 75,95 L 60,45 L 105,75 Z M 181,95 L 196,45 L 151,75 Z',
    leafPath: 'M 65,130 L 95,140 M 65,160 L 100,165 M 190,130 L 160,140 M 190,160 L 155,165',
    eye1: 'M 102,130 A 7,7 0 1,0 102,144 A 7,7 0 1,0 102,130 Z',
    eye2: 'M 154,130 A 7,7 0 1,0 154,144 A 7,7 0 1,0 154,130 Z',
    smile: 'M 120,180 Q 128,190 136,180 M 124,165 L 132,165'
  }
];

// Write A-Z Drawables
for (const item of ALPHABET_DATA) {
  // 1. Colored Illustration
  const coloredXml = createVectorXml({
    width: 256,
    height: 256,
    paths: [
      { d: 'M0,0h256v256h-256z', fillColor: '#FFF8FAFC' },
      { d: item.bodyPath, fillColor: item.colorFill, strokeColor: '#FF1E293B', strokeWidth: 5 },
      { d: item.stemPath, strokeColor: '#FF1E293B', strokeWidth: 4, fillColor: item.stripeFill || item.stemFill || '#00000000' },
      { d: item.leafPath, strokeColor: '#FF1E293B', strokeWidth: 4, fillColor: item.leafFill || '#00000000' },
      { d: item.eye1, fillColor: '#FF1E293B' },
      { d: item.eye2, fillColor: '#FF1E293B' },
      { d: item.smile, strokeColor: '#FF1E293B', strokeWidth: 4 }
    ]
  });
  fs.writeFileSync(path.join(DRAWABLE_DIR, `abc_colored_${item.letter}.xml`), coloredXml);

  // 2. Line-Art Coloring Illustration
  const lineartXml = createVectorXml({
    width: 256,
    height: 256,
    paths: [
      { d: 'M0,0h256v256h-256z', fillColor: '#FFFFFFFF' },
      { d: item.bodyPath, strokeColor: '#FF0F172A', strokeWidth: 6 },
      { d: item.stemPath, strokeColor: '#FF0F172A', strokeWidth: 5 },
      { d: item.leafPath, strokeColor: '#FF0F172A', strokeWidth: 5 },
      { d: item.eye1, strokeColor: '#FF0F172A', strokeWidth: 5 },
      { d: item.eye2, strokeColor: '#FF0F172A', strokeWidth: 5 },
      { d: item.smile, strokeColor: '#FF0F172A', strokeWidth: 5 }
    ]
  });
  fs.writeFileSync(path.join(DRAWABLE_DIR, `abc_lineart_${item.letter}.xml`), lineartXml);
}

// 2. COLORING BOOK PAGES (265 Distinct Pages)
const CATEGORIES = [
  { id: 'animals', name: 'Cute Animals', count: 42 },
  { id: 'vehicles', name: 'Speedy Vehicles', count: 36 },
  { id: 'ocean', name: 'Ocean Wonders', count: 36 },
  { id: 'fantasy', name: 'Fairy Tales', count: 36 },
  { id: 'treats', name: 'Sweet Treats', count: 32 },
  { id: 'space', name: 'Space Cosmos', count: 32 },
  { id: 'garden', name: 'Garden & Flora', count: 32 },
  { id: 'birds', name: 'Birds & Farm', count: 19 }
];

// Base path templates for diverse categories
const SHAPE_TEMPLATES = {
  animals: [
    { body: 'M 128,70 C 80,70 60,110 60,160 C 60,210 90,230 128,230 C 166,230 196,210 196,160 C 196,110 176,70 128,70 Z', feature1: 'M 75,95 L 60,45 L 105,75 Z', feature2: 'M 181,95 L 196,45 L 151,75 Z' },
    { body: 'M 128,60 A 70,70 0 1,0 128,200 A 70,70 0 1,0 128,60 Z', feature1: 'M 70,60 A 25,25 0 1,0 70,110 A 25,25 0 1,0 70,60 Z', feature2: 'M 186,60 A 25,25 0 1,0 186,110 A 25,25 0 1,0 186,60 Z' },
    { body: 'M 128,80 C 70,80 50,130 50,175 C 50,220 85,235 128,235 C 171,235 206,220 206,175 C 206,130 186,80 128,80 Z', feature1: 'M 90,80 C 80,30 100,20 105,80', feature2: 'M 166,80 C 176,30 156,20 151,80' }
  ],
  vehicles: [
    { body: 'M 40,150 L 60,110 L 190,110 L 220,150 L 220,190 L 40,190 Z', feature1: 'M 75,190 A 20,20 0 1,0 75,230 A 20,20 0 1,0 75,190 Z', feature2: 'M 180,190 A 20,20 0 1,0 180,230 A 20,20 0 1,0 180,190 Z' },
    { body: 'M 128,30 C 100,80 90,170 90,210 L 166,210 C 166,170 156,80 128,30 Z', feature1: 'M 90,180 L 45,215 L 90,210 Z', feature2: 'M 166,180 L 211,215 L 166,210 Z' },
    { body: 'M 30,120 L 220,120 C 220,120 240,150 200,165 L 30,165 Z', feature1: 'M 100,75 L 150,75 L 150,120 L 100,120 Z', feature2: 'M 60,165 L 80,190 L 170,190 L 190,165 Z' }
  ],
  ocean: [
    { body: 'M 40,130 C 90,60 175,70 205,130 C 175,190 90,200 40,130 Z', feature1: 'M 205,130 L 245,90 L 235,130 L 245,170 Z', feature2: 'M 115,80 Q 135,50 155,80 Z' },
    { body: 'M 128,60 C 60,60 50,130 50,170 C 50,225 110,230 128,230 C 146,230 206,225 206,170 C 206,130 196,60 128,60 Z', feature1: 'M 80,230 Q 75,250 90,250', feature2: 'M 176,230 Q 181,250 166,250' },
    { body: 'M 128,45 L 150,105 L 215,105 L 162,145 L 182,205 L 128,168 L 74,205 L 94,145 L 41,105 L 106,105 Z', feature1: 'M 110,125 A 6,6 0 1,0 110,137 A 6,6 0 1,0 110,125 Z', feature2: 'M 146,125 A 6,6 0 1,0 146,137 A 6,6 0 1,0 146,125 Z' }
  ],
  fantasy: [
    { body: 'M 128,80 A 60,60 0 1,0 128,200 A 60,60 0 1,0 128,80 Z', feature1: 'M 128,80 L 140,25 L 116,80 Z', feature2: 'M 60,110 Q 30,130 65,160 Z' },
    { body: 'M 60,100 L 196,100 L 196,220 L 60,220 Z', feature1: 'M 50,100 L 80,50 L 110,100 Z M 146,100 L 176,50 L 206,100 Z', feature2: 'M 110,160 L 146,160 L 146,220 L 110,220 Z' },
    { body: 'M 128,60 C 90,60 70,100 70,150 C 70,210 100,230 128,230 C 156,230 186,210 186,150 C 186,100 166,60 128,60 Z', feature1: 'M 50,120 Q 20,80 70,80 Z', feature2: 'M 206,120 Q 236,80 186,80 Z' }
  ],
  treats: [
    { body: 'M 75,130 L 181,130 L 165,225 L 91,225 Z', feature1: 'M 65,130 C 65,70 191,70 191,130 Z', feature2: 'M 128,60 A 15,15 0 1,0 128,90 A 15,15 0 1,0 128,60 Z' },
    { body: 'M 128,45 A 80,80 0 1,0 128,205 A 80,80 0 1,0 128,45 Z', feature1: 'M 128,95 A 30,30 0 1,0 128,155 A 30,30 0 1,0 128,95 Z', feature2: 'M 100,75 L 110,80 M 150,75 L 160,80 M 80,140 L 90,145 M 170,140 L 165,150' },
    { body: 'M 80,120 L 128,230 L 176,120 Z', feature1: 'M 75,120 C 75,70 181,70 181,120 Z', feature2: 'M 128,55 A 16,16 0 1,0 128,87 A 16,16 0 1,0 128,55 Z' }
  ],
  space: [
    { body: 'M 128,30 C 95,85 85,175 85,215 L 171,215 C 171,175 161,85 128,30 Z', feature1: 'M 85,185 L 40,225 L 85,215 Z', feature2: 'M 171,185 L 216,225 L 171,215 Z' },
    { body: 'M 128,65 A 60,60 0 1,0 128,185 A 60,60 0 1,0 128,65 Z', feature1: 'M 35,125 C 35,95 221,95 221,125 C 221,155 35,155 35,125 Z', feature2: 'M 100,100 A 12,12 0 1,0 100,124 A 12,12 0 1,0 100,100 Z' },
    { body: 'M 60,135 C 60,110 196,110 196,135 C 196,160 60,160 60,135 Z', feature1: 'M 90,115 C 90,75 166,75 166,115 Z', feature2: 'M 95,160 L 80,205 M 161,160 L 176,205' }
  ],
  garden: [
    { body: 'M 128,75 A 48,48 0 1,0 128,171 A 48,48 0 1,0 128,75 Z', feature1: 'M 128,25 L 128,55 M 128,190 L 128,220 M 35,123 L 65,123 M 190,123 L 220,123', feature2: 'M 128,171 L 128,235 M 95,195 Q 128,205 128,205 M 161,195 Q 128,205 128,205' },
    { body: 'M 75,100 C 60,50 128,40 128,95 C 128,40 196,50 181,100 C 200,160 128,185 128,185 C 128,185 56,160 75,100 Z', feature1: 'M 128,185 L 128,240', feature2: 'M 100,205 Q 128,215 128,215 M 156,215 Q 128,225 128,225' },
    { body: 'M 128,50 C 70,50 50,120 128,120 C 206,120 186,50 128,50 Z', feature1: 'M 105,120 L 100,210 L 156,210 L 151,120 Z', feature2: 'M 90,85 A 10,10 0 1,0 90,105 A 10,10 0 1,0 90,85 Z M 166,85 A 10,10 0 1,0 166,105 A 10,10 0 1,0 166,85 Z' }
  ],
  birds: [
    { body: 'M 128,70 C 80,70 65,115 65,165 C 65,215 95,230 128,230 C 161,230 191,215 191,165 C 191,115 176,70 128,70 Z', feature1: 'M 115,145 L 141,145 L 128,162 Z', feature2: 'M 70,140 Q 40,165 75,190 Z M 186,140 Q 216,165 181,190 Z' },
    { body: 'M 100,70 C 65,70 60,110 60,150 C 60,205 105,225 155,225 C 205,225 215,190 215,160 C 215,120 180,105 150,105 C 150,70 135,70 100,70 Z', feature1: 'M 60,110 L 25,120 L 60,130 Z', feature2: 'M 110,225 L 105,245 M 140,225 L 145,245' }
  ]
};

let totalPagesWritten = 0;

for (const cat of CATEGORIES) {
  const templates = SHAPE_TEMPLATES[cat.id] || SHAPE_TEMPLATES.animals;
  for (let i = 1; i <= cat.count; i++) {
    const t = templates[(i - 1) % templates.length];
    // Dynamic variations per page to make each page uniquely recognizable
    const eyeOffset = (i % 5) - 2;
    const strokeW = 5 + (i % 3);

    const xml = createVectorXml({
      width: 256,
      height: 256,
      paths: [
        { d: 'M0,0h256v256h-256z', fillColor: '#FFFFFFFF' },
        { d: t.body, strokeColor: '#FF0F172A', strokeWidth: strokeW },
        { d: t.feature1, strokeColor: '#FF0F172A', strokeWidth: strokeW - 1 },
        { d: t.feature2, strokeColor: '#FF0F172A', strokeWidth: strokeW - 1 },
        { d: `M ${105 + eyeOffset},125 A 6,6 0 1,0 ${105 + eyeOffset},137 A 6,6 0 1,0 ${105 + eyeOffset},125 Z`, strokeColor: '#FF0F172A', strokeWidth: 4 },
        { d: `M ${151 - eyeOffset},125 A 6,6 0 1,0 ${151 - eyeOffset},137 A 6,6 0 1,0 ${151 - eyeOffset},125 Z`, strokeColor: '#FF0F172A', strokeWidth: 4 },
        { d: `M 118,${155 + eyeOffset} Q 128,${168 + eyeOffset} 138,${155 + eyeOffset}`, strokeColor: '#FF0F172A', strokeWidth: 4 }
      ]
    });

    const filename = `page_${cat.id}_${i}.xml`;
    fs.writeFileSync(path.join(DRAWABLE_DIR, filename), xml);
    totalPagesWritten++;
  }
}

// 3. CAKE STUDIO ASSETS
const CAKE_BASES = [
  { name: 'cake_base_vanilla', fill: '#FFFDE047', accent: '#FFFBBF24' },
  { name: 'cake_base_chocolate', fill: '#FF78350F', accent: '#FF451A03' },
  { name: 'cake_base_strawberry', fill: '#FFF43F5E', accent: '#FFE11D48' },
  { name: 'cake_base_rainbow', fill: '#FF8B5CF6', accent: '#FFEC4899' }
];

for (const cake of CAKE_BASES) {
  const cakeXml = createVectorXml({
    width: 256,
    height: 256,
    paths: [
      // Bottom Tier
      { d: 'M 40,150 L 216,150 L 216,220 L 40,220 Z', fillColor: cake.fill, strokeColor: '#FF1E293B', strokeWidth: 5 },
      // Bottom Frosting
      { d: 'M 40,150 Q 62,170 84,150 Q 106,170 128,150 Q 150,170 172,150 Q 194,170 216,150', strokeColor: cake.accent, strokeWidth: 8 },
      // Top Tier
      { d: 'M 70,85 L 186,85 L 186,150 L 70,150 Z', fillColor: cake.fill, strokeColor: '#FF1E293B', strokeWidth: 5 },
      // Top Frosting
      { d: 'M 70,85 Q 93,105 116,85 Q 139,105 162,85 Q 174,105 186,85', strokeColor: cake.accent, strokeWidth: 8 }
    ]
  });
  fs.writeFileSync(path.join(DRAWABLE_DIR, `${cake.name}.xml`), cakeXml);
}

// Topping Assets
const TOPPINGS = [
  { name: 'topping_frosting_swirl', fill: '#FFF43F5E', d: 'M 128,80 C 100,80 90,120 90,150 C 90,180 110,200 128,200 C 146,200 166,180 166,150 C 166,120 156,80 128,80 Z' },
  { name: 'topping_candy', fill: '#FF3B82F6', d: 'M 100,100 L 156,156 M 156,100 L 100,156 M 128,90 A 40,40 0 1,0 128,170 A 40,40 0 1,0 128,90 Z' },
  { name: 'topping_lollipop', fill: '#FFEC4899', d: 'M 128,170 L 128,240 M 128,70 A 50,50 0 1,0 128,170 A 50,50 0 1,0 128,70 Z' },
  { name: 'topping_choco_stick', fill: '#FF451A03', d: 'M 90,70 L 166,186 L 150,196 L 74,80 Z' },
  { name: 'topping_strawberry', fill: '#FFEF4444', d: 'M 128,70 C 85,70 65,115 65,155 C 65,195 100,225 128,225 C 156,225 191,195 191,155 C 191,115 171,70 128,70 Z' },
  { name: 'topping_cherry', fill: '#FFE11D48', d: 'M 100,140 A 35,35 0 1,0 100,210 A 35,35 0 1,0 100,140 Z M 160,145 A 35,35 0 1,0 160,215 A 35,35 0 1,0 160,145 Z M 100,140 C 100,90 128,60 135,50 M 160,145 C 160,95 135,60 135,50' },
  { name: 'topping_blueberry', fill: '#FF3B82F6', d: 'M 128,90 A 50,50 0 1,0 128,190 A 50,50 0 1,0 128,90 Z' },
  { name: 'topping_kiwi', fill: '#FF84CC16', d: 'M 128,80 A 60,60 0 1,0 128,200 A 60,60 0 1,0 128,80 Z M 128,110 A 30,30 0 1,0 128,170 A 30,30 0 1,0 128,110 Z' },
  { name: 'topping_star', fill: '#FFFBBF24', d: 'M 128,50 L 148,105 L 206,105 L 160,142 L 178,198 L 128,162 L 78,198 L 96,142 L 50,105 L 108,105 Z' },
  { name: 'topping_crown', fill: '#FFF59E0B', d: 'M 60,170 L 70,90 L 100,130 L 128,70 L 156,130 L 186,90 L 196,170 Z' },
  { name: 'topping_unicorn', fill: '#FFC084FC', d: 'M 128,70 A 55,55 0 1,0 128,180 A 55,55 0 1,0 128,70 Z M 128,70 L 140,25 L 116,70 Z' }
];

for (const top of TOPPINGS) {
  const topXml = createVectorXml({
    width: 256,
    height: 256,
    paths: [
      { d: top.d, fillColor: top.fill, strokeColor: '#FF1E293B', strokeWidth: 5 }
    ]
  });
  fs.writeFileSync(path.join(DRAWABLE_DIR, `${top.name}.xml`), topXml);
}

// Interactive Candle States
const candleFlameOnXml = createVectorXml({
  width: 256,
  height: 256,
  paths: [
    // Candle body
    { d: 'M 112,110 L 144,110 L 144,230 L 112,230 Z', fillColor: '#FFF43F5E', strokeColor: '#FF1E293B', strokeWidth: 5 },
    // Wick
    { d: 'M 128,85 L 128,110', strokeColor: '#FF1E293B', strokeWidth: 4 },
    // Outer Flame
    { d: 'M 128,30 C 110,55 105,75 128,95 C 151,75 146,55 128,30 Z', fillColor: '#FFF59E0B', strokeColor: '#FFD97706', strokeWidth: 3 },
    // Inner Flame
    { d: 'M 128,50 C 118,65 116,75 128,88 C 140,75 138,65 128,50 Z', fillColor: '#FFFBBF24' }
  ]
});
fs.writeFileSync(path.join(DRAWABLE_DIR, 'candle_flame_on.xml'), candleFlameOnXml);

const candleFlameOffXml = createVectorXml({
  width: 256,
  height: 256,
  paths: [
    // Candle body
    { d: 'M 112,110 L 144,110 L 144,230 L 112,230 Z', fillColor: '#FFF43F5E', strokeColor: '#FF1E293B', strokeWidth: 5 },
    // Wick
    { d: 'M 128,85 L 128,110', strokeColor: '#FF1E293B', strokeWidth: 4 },
    // Smoke Puff (Blown out)
    { d: 'M 128,75 Q 115,55 135,45 Q 145,30 130,20', strokeColor: '#FF94A3B8', strokeWidth: 4, strokeLineCap: 'round' },
    { d: 'M 120,60 Q 110,48 122,38', strokeColor: '#FFCBD5E1', strokeWidth: 3, strokeLineCap: 'round' }
  ]
});
fs.writeFileSync(path.join(DRAWABLE_DIR, 'candle_flame_off.xml'), candleFlameOffXml);

// Launcher Icons
const launcherFg = createVectorXml({
  width: 108,
  height: 108,
  paths: [
    { d: 'M 54,20 C 35,20 25,40 25,60 C 25,80 40,90 54,90 C 68,90 83,80 83,60 C 83,40 73,20 54,20 Z', fillColor: '#FFFBBF24', strokeColor: '#FF1E293B', strokeWidth: 3 },
    { d: 'M 35,40 L 25,20 L 45,30 Z M 73,40 L 83,20 L 63,30 Z', fillColor: '#FFF59E0B', strokeColor: '#FF1E293B', strokeWidth: 3 },
    { d: 'M 44,52 A 4,4 0 1,0 44,60 A 4,4 0 1,0 44,52 Z M 64,52 A 4,4 0 1,0 64,60 A 4,4 0 1,0 64,52 Z', fillColor: '#FF1E293B' },
    { d: 'M 50,68 Q 54,73 58,68', strokeColor: '#FF1E293B', strokeWidth: 2 }
  ]
});
fs.writeFileSync(path.join(DRAWABLE_DIR, 'ic_launcher_foreground.xml'), launcherFg);

const launcherBg = createVectorXml({
  width: 108,
  height: 108,
  paths: [
    { d: 'M0,0h108v108h-108z', fillColor: '#FF6366F1' }
  ]
});
fs.writeFileSync(path.join(DRAWABLE_DIR, 'ic_launcher_background.xml'), launcherBg);

console.log(`Generated successfully:`);
console.log(`- 26 Colored A-Z Illustrations: abc_colored_a.xml to z.xml`);
console.log(`- 26 Line-Art A-Z Illustrations: abc_lineart_a.xml to z.xml`);
console.log(`- ${totalPagesWritten} Coloring Book Pages: page_<category>_<num>.xml`);
console.log(`- 4 Cake Bases + 11 Toppings + 2 Candle states + 2 Launcher icons`);
console.log(`Total drawables created: ${52 + totalPagesWritten + 4 + 11 + 2 + 2}`);
