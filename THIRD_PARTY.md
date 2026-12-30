# Third-party work in Med100

## Mortal Rounds 3D arena
- **VS screen doctors** (`img/fight3d/card-{red,cobalt,green,violet}.webp`): AI-generated with Canva, invented people, cut out with `scripts/art/cards/key.py`. The bot cards are renders of our own 3D robots (`scripts/art/cards/bots.py`).
- **Doctor characters**: Microsoft Rocketbox avatar library, https://github.com/microsoft/Microsoft-Rocketbox (MIT, below). Meshes compacted, textures resized, boxing gloves added.
- **Fight outfits**: the body textures of the four doctors (`img/fight3d/*-fit.webp`) are our own repaint of the Microsoft Rocketbox originals (MIT), made with `scripts/art/arena3d/outfits.py`; the emblems are ours.
- **Fighting motion**: the data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217. BVH conversion by Bruce Hahne. The final blows (`js/features/arena/finish.js`) also use trials 88_06, 87_04 and 90_06; their staging, cameras and a few key poses are our own.
- **Walk and one of the falls**: Universal Animation Library by Quaternius (CC0).
- **Rendering**: three.js, https://threejs.org (MIT, © 2010–2026 three.js authors).
- **Lettering**: Barlow Condensed, © 2017 The Barlow Project Authors (SIL Open Font License 1.1, `fonts/BarlowCondensed-OFL.txt`).

### MIT License (Microsoft Rocketbox)
MIT License

Copyright (c) 2020 Microsoft

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

### MIT License (three.js)
The MIT License

Copyright © 2010-2026 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
