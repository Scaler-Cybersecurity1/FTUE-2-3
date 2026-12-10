const REDIS_KEY = 'agentsec:arena:learners:v1';
const TTL_SECONDS = 60 * 60 * 24 * 14; // Keep cohort progress for 14 days across Class 2 -> Class 3 sessions

// In-memory fallback when Upstash Redis / Vercel KV is not yet attached
const memoryStore = new Map();

function getRedisConfig() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return { url: url.replace(/\/+$/, ''), token };
}

async function redisPipeline(config, commands) {
  const response = await fetch(`${config.url}/pipeline`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(commands),
  });
  if (!response.ok) {
    throw new Error(`Redis error: ${response.status}`);
  }
  return response.json();
}

function getExpectedPasscode() {
  return (
    process.env.INSTRUCTOR_PASSCODE ||
    process.env.VITE_INSTRUCTOR_PASSCODE ||
    'kartnest-instructor'
  );
}

function isAuthorizedInstructor(req) {
  const headerCode = req.headers['x-instructor-passcode'];
  const provided = Array.isArray(headerCode) ? headerCode[0] : headerCode;
  return typeof provided === 'string' && provided.trim() === getExpectedPasscode();
}

function sanitizeStepFlags(rawSteps) {
  const keys = [
    'c2Apps',
    'c2Findings',
    'c2Priority',
    'c2Fix',
    'c2Servers',
    'cisoChallenge',
    'c3Playground',
    'c3AttackLab',
    'c3Controls',
    'enterpriseFinal',
  ];
  const clean = {};
  for (const key of keys) {
    clean[key] = Boolean(rawSteps && rawSteps[key]);
  }
  return clean;
}

function sanitizePayload(body) {
  if (!body || typeof body !== 'object') return null;
  const learnerId =
    typeof body.learnerId === 'string'
      ? body.learnerId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64)
      : '';
  const name =
    typeof body.name === 'string'
      ? body.name.replace(/[\r\n<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60)
      : '';

  if (!learnerId || !name) return null;

  const currentSection =
    typeof body.currentSection === 'string'
      ? body.currentSection.replace(/[^a-z0-9-]/gi, '').slice(0, 32)
      : 'overview';

  const skippedSteps = Array.isArray(body.skippedSteps)
    ? body.skippedSteps
        .filter((s) => typeof s === 'string')
        .map((s) => s.slice(0, 32))
        .slice(0, 12)
    : [];

  return {
    learnerId,
    name,
    currentSection,
    steps: sanitizeStepFlags(body.steps),
    skippedSteps,
    updatedAt: new Date().toISOString(),
  };
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const redis = getRedisConfig();

  if (req.method === 'POST') {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body;
    const record = sanitizePayload(body);
    if (!record) {
      return res.status(400).json({ ok: false, error: 'Valid learnerId and display name required.' });
    }

    if (redis) {
      await redisPipeline(redis, [
        ['HSET', REDIS_KEY, record.learnerId, JSON.stringify(record)],
        ['EXPIRE', REDIS_KEY, TTL_SECONDS],
      ]);
      return res.status(200).json({ ok: true, storageMode: 'redis' });
    }

    memoryStore.set(record.learnerId, record);
    return res.status(200).json({ ok: true, storageMode: 'memory' });
  }

  if (req.method === 'GET') {
    if (!isAuthorizedInstructor(req)) {
      return res.status(401).json({ ok: false, error: 'Instructor passcode required.' });
    }

    if (redis) {
      const results = await redisPipeline(redis, [['HGETALL', REDIS_KEY]]);
      const rawPairs = results?.[0]?.result;
      const learners = [];

      if (Array.isArray(rawPairs)) {
        for (let i = 0; i < rawPairs.length; i += 2) {
          try {
            learners.push(JSON.parse(rawPairs[i + 1]));
          } catch {
            // Skip invalid JSON entry
          }
        }
      } else if (rawPairs && typeof rawPairs === 'object') {
        for (const val of Object.values(rawPairs)) {
          try {
            learners.push(JSON.parse(String(val)));
          } catch {
            // Skip invalid JSON entry
          }
        }
      }

      learners.sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
      return res.status(200).json({ ok: true, storageMode: 'redis', learners });
    }

    const learners = Array.from(memoryStore.values()).sort((a, b) =>
      (b.updatedAt || '').localeCompare(a.updatedAt || '')
    );
    return res.status(200).json({ ok: true, storageMode: 'memory', learners });
  }

  if (req.method === 'DELETE') {
    if (!isAuthorizedInstructor(req)) {
      return res.status(401).json({ ok: false, error: 'Instructor passcode required.' });
    }

    const reqUrl = new URL(req.url || '/api/progress', 'http://localhost');
    const targetId = reqUrl.searchParams.get('learnerId')?.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);

    if (targetId) {
      if (redis) {
        await redisPipeline(redis, [['HDEL', REDIS_KEY, targetId]]);
        return res.status(200).json({ ok: true, storageMode: 'redis', deletedId: targetId });
      }
      memoryStore.delete(targetId);
      return res.status(200).json({ ok: true, storageMode: 'memory', deletedId: targetId });
    }

    if (redis) {
      await redisPipeline(redis, [['DEL', REDIS_KEY]]);
      return res.status(200).json({ ok: true, storageMode: 'redis' });
    }

    memoryStore.clear();
    return res.status(200).json({ ok: true, storageMode: 'memory' });
  }

  return res.status(405).json({ ok: false, error: 'Method not allowed' });
}
