import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MongoClient } from 'mongodb';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

let mongoClient = null;
let mongoDb = null;

export async function connectStorage(defaultSeo) {
  const uri = (process.env.MONGODB_URI || '').trim();
  if (uri) {
    mongoClient = new MongoClient(uri);
    await mongoClient.connect();
    mongoDb = mongoClient.db(process.env.MONGODB_DB || 'inmy_solutions');
    // Seed default SEO doc if not present
    const seoCol = mongoDb.collection('seo');
    const existingSeo = await seoCol.findOne({ _id: 'global' });
    if (!existingSeo) {
      await seoCol.insertOne({ _id: 'global', ...defaultSeo });
    }
    const analyticsCol = mongoDb.collection('analytics');
    const existingStats = await analyticsCol.findOne({ _id: 'summary' });
    if (!existingStats) {
      await analyticsCol.insertOne({
        _id: 'summary',
        totalVisits: 0,
        dailyCounts: {},
        monthlyCounts: {},
        pageCounts: {},
      });
    }
    console.log('Connected to MongoDB Atlas database:', mongoDb.databaseName);
    return 'mongodb';
  }

  ensureLocalDb(defaultSeo);
  console.log('Using local JSON storage:', DB_PATH);
  return 'json';
}

function ensureLocalDb(defaultSeo) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(
      DB_PATH,
      JSON.stringify(
        {
          enquiries: [],
          certificates: [],
          mous: [],
          enrollments: [],
          leadEvents: [],
          analytics: {
            totalVisits: 0,
            dailyCounts: {},
            monthlyCounts: {},
            pageCounts: {},
          },
          seo: defaultSeo,
        },
        null,
        2
      ),
      'utf8'
    );
  }
}

function readLocal(defaultSeo) {
  ensureLocalDb(defaultSeo);
  try {
    const parsed = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
    return {
      enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : [],
      certificates: Array.isArray(parsed.certificates) ? parsed.certificates : [],
      mous: Array.isArray(parsed.mous) ? parsed.mous : [],
      enrollments: Array.isArray(parsed.enrollments) ? parsed.enrollments : [],
      leadEvents: Array.isArray(parsed.leadEvents) ? parsed.leadEvents : [],
      analytics: {
        totalVisits: parsed.analytics?.totalVisits || 0,
        dailyCounts: parsed.analytics?.dailyCounts || {},
        monthlyCounts: parsed.analytics?.monthlyCounts || {},
        pageCounts: parsed.analytics?.pageCounts || {},
      },
      seo: parsed.seo || defaultSeo,
    };
  } catch {
    return {
      enquiries: [],
      certificates: [],
      mous: [],
      enrollments: [],
      leadEvents: [],
      analytics: { totalVisits: 0, dailyCounts: {}, monthlyCounts: {}, pageCounts: {} },
      seo: defaultSeo,
    };
  }
}

function writeLocal(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
}

export function createStorageAdapter(defaultSeo) {
  return {
    async recordVisit(visitPath, dayKey, monthKey) {
      if (mongoDb) {
        const col = mongoDb.collection('analytics');
        await col.updateOne(
          { _id: 'summary' },
          {
            $inc: {
              totalVisits: 1,
              [`dailyCounts.${dayKey}`]: 1,
              [`monthlyCounts.${monthKey}`]: 1,
              [`pageCounts.${visitPath.replace(/\./g, '_')}`]: 1,
            },
          },
          { upsert: true }
        );
        const doc = await col.findOne({ _id: 'summary' });
        return {
          todayCount: doc?.dailyCounts?.[dayKey] || 0,
          monthCount: doc?.monthlyCounts?.[monthKey] || 0,
          totalCount: doc?.totalVisits || 0,
        };
      }
      const db = readLocal(defaultSeo);
      db.analytics.totalVisits = (db.analytics.totalVisits || 0) + 1;
      db.analytics.dailyCounts[dayKey] = (db.analytics.dailyCounts[dayKey] || 0) + 1;
      db.analytics.monthlyCounts[monthKey] = (db.analytics.monthlyCounts[monthKey] || 0) + 1;
      db.analytics.pageCounts[visitPath] = (db.analytics.pageCounts[visitPath] || 0) + 1;
      writeLocal(db);
      return {
        todayCount: db.analytics.dailyCounts[dayKey],
        monthCount: db.analytics.monthlyCounts[monthKey],
        totalCount: db.analytics.totalVisits,
      };
    },

    async getAnalytics() {
      if (mongoDb) {
        const doc = await mongoDb.collection('analytics').findOne({ _id: 'summary' });
        return {
          totalVisits: doc?.totalVisits || 0,
          dailyCounts: doc?.dailyCounts || {},
          monthlyCounts: doc?.monthlyCounts || {},
          pageCounts: doc?.pageCounts || {},
        };
      }
      return readLocal(defaultSeo).analytics;
    },

    async getSeo() {
      if (mongoDb) {
        const doc = await mongoDb.collection('seo').findOne({ _id: 'global' });
        if (!doc) return defaultSeo;
        const { _id, ...rest } = doc;
        return rest;
      }
      return readLocal(defaultSeo).seo || defaultSeo;
    },

    async saveSeo(nextSeo) {
      if (mongoDb) {
        const current = await this.getSeo();
        const merged = {
          ...current,
          ...nextSeo,
          routes: { ...(current?.routes || {}), ...(nextSeo?.routes || {}) },
        };
        await mongoDb
          .collection('seo')
          .updateOne({ _id: 'global' }, { $set: merged }, { upsert: true });
        return merged;
      }
      const db = readLocal(defaultSeo);
      db.seo = {
        ...db.seo,
        ...nextSeo,
        routes: { ...(db.seo?.routes || {}), ...(nextSeo?.routes || {}) },
      };
      writeLocal(db);
      return db.seo;
    },

    async list(collectionName) {
      if (mongoDb) {
        return mongoDb
          .collection(collectionName)
          .find({}, { projection: { _id: 0 } })
          .sort({ createdAt: -1 })
          .toArray();
      }
      return readLocal(defaultSeo)[collectionName] || [];
    },

    async insert(collectionName, doc) {
      if (mongoDb) {
        await mongoDb.collection(collectionName).insertOne({ ...doc });
        return doc;
      }
      const db = readLocal(defaultSeo);
      db[collectionName].unshift(doc);
      writeLocal(db);
      return doc;
    },

    async updateById(collectionName, id, patch) {
      if (mongoDb) {
        const res = await mongoDb
          .collection(collectionName)
          .findOneAndUpdate(
            { id },
            { $set: patch },
            { returnDocument: 'after', projection: { _id: 0 } }
          );
        return res || null;
      }
      const db = readLocal(defaultSeo);
      const idx = db[collectionName].findIndex((item) => item.id === id);
      if (idx === -1) return null;
      db[collectionName][idx] = { ...db[collectionName][idx], ...patch };
      writeLocal(db);
      return db[collectionName][idx];
    },

    async deleteById(collectionName, id) {
      if (mongoDb) {
        await mongoDb.collection(collectionName).deleteOne({ id });
        return;
      }
      const db = readLocal(defaultSeo);
      db[collectionName] = db[collectionName].filter((item) => item.id !== id);
      writeLocal(db);
    },

    async findCertificateByNumber(certNumberUpper) {
      if (mongoDb) {
        const all = await this.list('certificates');
        return (
          all.find(
            (c) => String(c.certNumber || '').trim().toUpperCase() === certNumberUpper
          ) || null
        );
      }
      const db = readLocal(defaultSeo);
      return (
        db.certificates.find(
          (c) => String(c.certNumber || '').trim().toUpperCase() === certNumberUpper
        ) || null
      );
    },

    async getIntentMesh(defaultData) {
      if (mongoDb) {
        const doc = await mongoDb.collection('intentmesh').findOne({ _id: 'global' });
        if (!doc) return defaultData || null;
        const { _id: _dropped, ...rest } = doc;
        return rest;
      }
      const db = readLocal(defaultSeo);
      return db.intentmesh || defaultData || null;
    },

    async saveIntentMesh(data) {
      if (mongoDb) {
        await mongoDb
          .collection('intentmesh')
          .updateOne({ _id: 'global' }, { $set: data }, { upsert: true });
        return data;
      }
      const db = readLocal(defaultSeo);
      db.intentmesh = { ...(db.intentmesh || {}), ...data };
      writeLocal(db);
      return db.intentmesh;
    },

    async seedIntentMesh(defaultData) {
      if (mongoDb) {
        const existing = await mongoDb.collection('intentmesh').findOne({ _id: 'global' });
        if (!existing) {
          await mongoDb.collection('intentmesh').insertOne({ _id: 'global', ...defaultData });
        }
        return;
      }
      const db = readLocal(defaultSeo);
      if (!db.intentmesh) {
        db.intentmesh = defaultData;
        writeLocal(db);
      }
    },
  };
}
