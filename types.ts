
export enum AssetKind {
  BLOB = 'BLOB',
  TENSOR = 'TENSOR',
  EMBED = 'EMBED',
  ARTIFACT = 'ARTIFACT'
}

export interface Transformation {
  ritual_name: string;
  ritual_hash: string;
  input_assets: string[];
  timestamp: number;
}

export interface Coordinates {
  phi: number; // 0 to 2π
  theta: number; // 0 to π
}

export interface STRABOAsset {
  id: string;
  kind: AssetKind;
  size: number;
  created_at: number;
  metadata: {
    name: string;
    description: string;
    mime_type?: string;
    tags?: string[];
  };
  coordinates: Coordinates;
  lineage?: Transformation;
  content_preview?: string;
}

export interface RitualLog {
  timestamp: number;
  type: 'info' | 'error' | 'success' | 'ritual' | 'discovery';
  message: string;
}
