/**
 * Adversarial "Dirty Dozen" Security Rules Test Suite for Firestore
 * Verifies all invariants documented in security_spec.md against DRAFT_firestore.rules / firestore.rules
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; token?: { email_verified?: boolean; email?: string } } | null;
  payload?: Record<string, unknown>;
  expectedOutcome: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_PAYLOADS: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unauthenticated Read/Write',
    operation: 'get',
    path: '/users/alice/progress/state',
    auth: null,
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Cross-Tenant Read/Write',
    operation: 'get',
    path: '/users/alice/artworks/art_1',
    auth: { uid: 'bob', token: { email_verified: true } },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Cross-Tenant Query Scrape',
    operation: 'list',
    path: '/users/alice/artworks',
    auth: { uid: 'bob', token: { email_verified: true } },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Shadow Field Injection on Create',
    operation: 'create',
    path: '/users/alice/settings/preferences',
    auth: { uid: 'alice', token: { email_verified: true } },
    payload: {
      userId: 'alice',
      language: 'en',
      ageGroup: 'preschool',
      screenTimeLimitMinutes: 0,
      isMuted: false,
      speechEnabled: true,
      isAdmin: true,
    },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Shadow Update Attack',
    operation: 'update',
    path: '/users/alice/progress/state',
    auth: { uid: 'alice', token: { email_verified: true } },
    payload: {
      totalStars: 999,
      vipBypass: true,
    },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Identity Spoofing',
    operation: 'create',
    path: '/users/bob/artworks/art_1',
    auth: { uid: 'bob', token: { email_verified: true } },
    payload: {
      id: 'art_1',
      userId: 'alice',
      title: 'Spoofed Art',
      timestamp: Date.now(),
      dataUrl: 'data:image/png;base64,AA==',
    },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Immutable Field Mutation',
    operation: 'update',
    path: '/users/alice',
    auth: { uid: 'alice', token: { email_verified: true } },
    payload: {
      uid: 'eve',
      email: 'eve@example.com',
    },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Client Timestamp Forgery',
    operation: 'create',
    path: '/users/alice/cakes/cake_1',
    auth: { uid: 'alice', token: { email_verified: true } },
    payload: {
      id: 'cake_1',
      userId: 'alice',
      name: 'Forged Cake',
      tiers: 2,
      shape: 'round',
      flavor: 'vanilla',
      frostingColor: '#ffffff',
      cakeStand: 'gold',
      background: 'party',
      message: 'Hi',
      decorations: [],
      createdAt: '2020-01-01T00:00:00Z',
      updatedAt: '2020-01-01T00:00:00Z',
    },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Path Variable Poisoning',
    operation: 'create',
    path: '/users/alice/artworks/..%2Fadmin..',
    auth: { uid: 'alice', token: { email_verified: true } },
    payload: {
      id: '../admin..',
      userId: 'alice',
      title: 'Poisoned',
      timestamp: Date.now(),
      dataUrl: 'data:image/png;base64,AA==',
    },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Oversized Payload Rejection',
    operation: 'create',
    path: '/users/alice/artworks/art_big',
    auth: { uid: 'alice', token: { email_verified: true } },
    payload: {
      id: 'art_big',
      userId: 'alice',
      title: 'A'.repeat(200),
      timestamp: Date.now(),
      dataUrl: 'X'.repeat(800000),
    },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Array Bound & Element Type Poisoning',
    operation: 'create',
    path: '/users/alice/progress/state',
    auth: { uid: 'alice', token: { email_verified: true } },
    payload: {
      userId: 'alice',
      abcLettersMastered: Array.from({ length: 40 }, () => 123),
    },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Unverified Email Spoofing',
    operation: 'create',
    path: '/users/alice',
    auth: { uid: 'alice', token: { email_verified: false, email: 'alice@example.com' } },
    payload: {
      uid: 'alice',
      displayName: 'Alice',
      email: 'alice@example.com',
    },
    expectedOutcome: 'PERMISSION_DENIED',
  },
];
