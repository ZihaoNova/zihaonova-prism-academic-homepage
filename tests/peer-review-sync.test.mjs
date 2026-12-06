import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'smol-toml';
import {
  extractOrcidPeerReviewGroups,
  mergeReviewServiceWithOrcid,
  updateServicesTomlFile,
} from '../scripts/lib/peerReviewSync.mjs';

const sampleOrcid = {
  group: [
    {
      'external-ids': {
        'external-id': [{ 'external-id-value': 'issn:0034-4257' }],
      },
      'peer-review-group': [
        { 'peer-review-summary': [{ 'convening-organization': { name: 'Elsevier, Inc.' } }] },
        { 'peer-review-summary': [{ 'convening-organization': { name: 'Elsevier, Inc.' } }] },
      ],
    },
    {
      'external-ids': {
        'external-id': [{ 'external-id-value': 'issn:1866-3516' }],
      },
      'peer-review-group': [
        { 'peer-review-summary': [{ 'convening-organization': { name: 'Copernicus Publications' } }] },
      ],
    },
  ],
};

test('extractOrcidPeerReviewGroups aggregates counts by normalized ISSN', () => {
  const groups = extractOrcidPeerReviewGroups(sampleOrcid);
  assert.deepEqual(groups, [
    { issn: '0034-4257', reviewCount: 2, conveningOrg: 'Elsevier, Inc.' },
    { issn: '1866-3516', reviewCount: 1, conveningOrg: 'Copernicus Publications' },
  ]);
});

test('mergeReviewServiceWithOrcid updates existing journals and appends new verified journals', () => {
  const baseService = {
    title: 'Peer Review Service',
    summary: '20 verified manuscript reviews across 9 international SCI journals.',
    verify_label: 'ORCID Record (20 / 9)',
    verify_url: 'https://orcid.org/0000-0002-7443-6515',
    journals: [
      {
        name: 'Remote Sensing of Environment',
        short_name: 'RSE',
        category: 'Remote Sensing',
        field: 'Custom field description',
        indexing: 'SCI',
        publisher: 'Elsevier',
        reviews: '1 review',
      },
    ],
  };

  const merged = mergeReviewServiceWithOrcid({
    reviewService: baseService,
    orcidGroups: extractOrcidPeerReviewGroups(sampleOrcid),
    locale: 'en',
  });

  assert.equal(merged.verify_label, 'ORCID Record (3 / 2)');
  assert.match(merged.summary, /3 verified manuscript reviews across 2/);
  assert.equal(merged.journals[0].reviews, '2 reviews');
  assert.equal(merged.journals[0].field, 'Custom field description');
  assert.equal(merged.journals[1].name, 'Earth System Science Data');
  assert.equal(merged.journals[1].short_name, 'ESSD');
  assert.equal(merged.journals[1].reviews, '1 review');
});

test('updateServicesTomlFile preserves workflows while updating [review_service] cleanly', () => {
  const rawEn = fs.readFileSync(path.join(process.cwd(), 'content', 'services.toml'), 'utf8');
  const nextEn = updateServicesTomlFile(rawEn, extractOrcidPeerReviewGroups(sampleOrcid), 'en');
  const parsed = parse(nextEn);
  assert.equal(parsed.workflows.items.length, 4);
  assert.equal(parsed.review_service.journals.some((j) => j.name === 'Earth System Science Data'), true);
});
