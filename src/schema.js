export function validateRecord(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('Record must be an object');
  const required = ['platform','post_id','published_at','content','source_url'];
  for (const key of required) if (typeof raw[key] !== 'string' || !raw[key].trim()) throw new Error(`Missing ${key}`);
  const url = new URL(raw.source_url);
  if (!['http:', 'https:'].includes(url.protocol)) throw new Error('source_url must be HTTP(S)');
  for (const key of ['published_at','collected_at']) if (raw[key] != null && !Number.isFinite(Date.parse(raw[key]))) throw new Error(`Invalid ${key}`);
  if (raw.engagement != null && (typeof raw.engagement !== 'object' || Array.isArray(raw.engagement))) throw new Error('engagement must be an object');
  if (raw.confidence != null && (typeof raw.confidence !== 'number' || !Number.isFinite(raw.confidence) || raw.confidence < 0 || raw.confidence > 1)) throw new Error('confidence must be between 0 and 1');
  const optString = k => raw[k] == null ? null : String(raw[k]);
  return {
    platform: raw.platform.trim().toLowerCase(), post_id: raw.post_id.trim(),
    published_at: new Date(raw.published_at).toISOString(),
    collected_at: raw.collected_at ? new Date(raw.collected_at).toISOString() : new Date().toISOString(),
    content: raw.content.trim(), source_url: url.toString(), language: optString('language'),
    topic: optString('topic'), reply_to: optString('reply_to'),
    engagement: JSON.stringify(raw.engagement || {}), classification: optString('classification'),
    confidence: raw.confidence ?? null
  };
}
