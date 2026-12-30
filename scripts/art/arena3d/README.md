# Mortal Rounds 3D arena: how the files in `img/fight3d/` are made

Paths in these scripts point at `/tmp/g3` (sources) and `/tmp/a3` (stills); change them to suit.

1. Clone `microsoft/Microsoft-Rocketbox` (avatars, FBX + TGA), `una-dinosauria/cmu-mocap` (BVH) and `mrdoob/three.js`.
2. `node exp.mjs`: FBX to JSON (bind pose, meshes, two standing animations).
3. `python3 pack.py`: compact `<body>.bin` meshes and WebP textures.
4. `python3 clips.py img/fight3d/clips3.bin`: CMU clips retargeted to the avatars (22 joints, 30 fps, int16).
5. `three-entry.js`: the parts of three.js bundled into `js/vendor/three.js` with esbuild.
6. `python3 assets.py fs`: portraits (`face-*.webp`) and posters (`still-*.webp`) shot from the live engine.

Robots, gloves, arenas and effects are code: `js/features/arena/`.

`outfits.py <originals> <out>` repaints the body textures (`*-body.webp` from step 1) into the fight outfits (`*-fit.webp`).
