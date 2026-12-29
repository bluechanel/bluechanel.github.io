export interface Photo {
  src: string;
  description: string;
  width: number;
  height: number;
  // gallay.json 里已有的多尺寸变体（800/1600/2400），网格缩略图用它选小图，
  // lightbox 仍用 src 的 2400 原图
  srcSet?: { src: string; width: number; height: number }[];
  alt?: string;
}