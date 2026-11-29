/**
 * Unsplash photo IDs, each checked to resolve (HTTP 200) and to show Indian
 * ethnic wear. Use `img()` to build a sized URL. Detail shots are produced by
 * focal-point zooming into the same photograph.
 */
export const PHOTOS = {
  // Sarees
  pinkBlueSari: "photo-1710967074868-2041e4f44c17",
  pinkOrangeSari: "photo-1617627143750-d86bc21e42bb",
  greenSari: "photo-1679006831648-7c9ea12e5807",
  blackWhiteSaree: "photo-1572470176170-98fa8abcb741",
  purpleGoldSari: "photo-1641699862936-be9f49b1c38d",
  blueYellowSari: "photo-1610189012906-4c0aa9b9781e",
  redBrownSari: "photo-1610030469983-98e550d6193c",
  redWhiteSari: "photo-1619516388835-2b60acc4049e",
  sariWalkingPark: "photo-1739429942851-9083ee185d3d",
  sariPosing: "photo-1727430228383-aa1fb59db8bf",
  greenSariSmile: "photo-1770838447151-05a876cdee3d",
  whiteSariNecklace: "photo-1729146768775-3662af38016e",
  goldFloralSari: "photo-1610047881689-fc68ff7b2a89",
  colourfulSari: "photo-1692992193981-d3d92fabd9cb",
  redGoldSari: "photo-1610047614301-13c63f00c032",
  redWhiteFloralSari: "photo-1610047520958-b42ebcd2f6cb",

  // Lehengas & bridal
  brideRedVeil: "photo-1759906760638-eeffcb471e53",
  brideRedGoldDetail: "photo-1724856604254-f7cf4e9c8f72",
  pinkEmbroideredLehenga: "photo-1794893552686-6dcb717f20df",
  doorwayPose: "photo-1746372283841-dbb3838f9935",
  yellowMaroon: "photo-1767955694884-d4bf352c23c2",
  goldDress: "photo-1571908599538-7e1e6e92b064",
  maroonLehenga: "photo-1756483488645-5973a1a92e33",
  ornateGowns: "photo-1756483509254-3cc48a5a15b2",
  redGoldBridal: "photo-1721324807083-e9ddaa99310e",
  redBridal: "photo-1677691257005-9d69ab23f485",
  redWhiteBridal: "photo-1740674570259-a47d713a2976",
  redGoldBridal2: "photo-1654764746225-e63f5e90facd",
  redBlackSmile: "photo-1761125135357-99cbe52a6271",
  womenInRed: "photo-1569810020669-aa9d38003ea7",
  redGoldClose: "photo-1724856604403-60304b28906c",

  // Dupattas & fabrics
  greyDupatta: "photo-1773439878281-5aa23c34dcaa",
  greenPinkOutfit: "photo-1773439878577-5969ffc1b198",
  floralScarf: "photo-1717586756136-d9a3eeb1fa6f",
  clothPile: "photo-1717585679395-bbe39b5fb6bc",
  blueScarf: "photo-1694036317141-2a4f18c2067c",
  blueShawl: "photo-1694036317280-250d7ecce698",
  redWhiteBlueTextile: "photo-1588140686379-1b76a52103dc",
  tealFabric: "photo-1676696706907-0e04665b80bd",
  greenFloral: "photo-1610048869310-d889ff25c374",
  womanRedDress: "photo-1707576618343-26a1b377ca7a",

  // Extra admin-only catalogue photos
  yellowSkirtLehenga: "photo-1574847872646-abff244bbd87",
  lavenderGardenLehenga: "photo-1649930055986-ca57250a7fd4",
  greenBenchLehenga: "photo-1619715613791-89d35b51ff81",
  redBenchSaree: "photo-1618901185975-d59f7091bcfe",
  whiteFenceDupatta: "photo-1601571115502-83ca3095735b",
  beigeGoldSet: "photo-1571908599407-cdb918ed83bf",
} as const;

export type PhotoKey = keyof typeof PHOTOS;

interface ImgOptions {
  w?: number;
  h?: number;
  /** Focal point (0–1) and zoom for detail crops. */
  fx?: number;
  fy?: number;
  fz?: number;
}

export function img(key: PhotoKey, opts: ImgOptions = {}): string {
  const { w = 900, h, fx, fy, fz } = opts;
  const params = new URLSearchParams({ auto: "format", fit: "crop", w: String(w), q: "80" });
  if (h) params.set("h", String(h));
  if (fz) {
    params.set("crop", "focalpoint");
    params.set("fp-x", String(fx ?? 0.5));
    params.set("fp-y", String(fy ?? 0.4));
    params.set("fp-z", String(fz));
  }
  return `https://images.unsplash.com/${PHOTOS[key]}?${params.toString()}`;
}

/** Portrait product shot, 4:5. */
export const portrait = (key: PhotoKey, w = 900) => img(key, { w, h: Math.round(w * 1.25) });

/** Close-up detail of the same photograph. */
export const detail = (key: PhotoKey, fx = 0.5, fy = 0.45, w = 900) =>
  img(key, { w, h: Math.round(w * 1.25), fx, fy, fz: 2.6 });

export const landscape = (key: PhotoKey, w = 1600) => img(key, { w, h: Math.round(w * 0.6) });
export const square = (key: PhotoKey, w = 700) => img(key, { w, h: w });
