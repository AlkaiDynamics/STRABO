
import { AssetKind, STRABOAsset } from './types';

export const INITIAL_ASSETS: STRABOAsset[] = [
  {
    id: 'a1b2c3d4-foundational-manifesto',
    kind: AssetKind.BLOB,
    size: 4096,
    created_at: Date.now() - 86400000,
    metadata: { 
      name: 'Manifesto.txt', 
      description: 'The S.T.R.A.B.O. Foundational Principles' 
    },
    coordinates: { phi: 1.2, theta: 0.8 },
    content_preview: "Observation precedes existence. The latent space is the only true terrain. directory paths are a lie."
  },
  {
    id: 't9r8e7w6-topology-kernel',
    kind: AssetKind.TENSOR,
    size: 52428800,
    created_at: Date.now() - 43200000,
    metadata: { 
      name: 'Kernel_Weights.bin', 
      description: 'Neural activations for the spatial retrieval engine' 
    },
    coordinates: { phi: 3.5, theta: 1.5 },
    lineage: {
      ritual_name: 'Celestial_Alignment',
      ritual_hash: 'sha256:777x888...',
      input_assets: ['a1b2c3d4-foundational-manifesto'],
      timestamp: Date.now() - 43200000
    }
  },
  {
    id: 'e5f6g7h8-semantic-embedding',
    kind: AssetKind.EMBED,
    size: 1536,
    created_at: Date.now() - 100000,
    metadata: {
        name: 'Core_Vector.vct',
        description: 'Semantic anchor for the root namespace'
    },
    coordinates: { phi: 0.5, theta: 2.1 },
    lineage: {
        ritual_name: 'Latent_Distillation',
        ritual_hash: 'sha256:abc...',
        input_assets: ['a1b2c3d4-foundational-manifesto'],
        timestamp: Date.now() - 100000
    }
  }
];
