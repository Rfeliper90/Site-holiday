import db from '../config/database.js';
import { normalizeTrophyLink } from '../utils/trophy-links.js';

const MAX_VISIBLE_TROPHIES = 5;

function dbAll(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.all(sql, params, (error, rows) => {
            if (error) return reject(error);
            resolve(rows || []);
        });
    });
}

function dbGet(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.get(sql, params, (error, row) => {
            if (error) return reject(error);
            resolve(row || null);
        });
    });
}

function dbRun(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.run(sql, params, function(error) {
            if (error) return reject(error);
            resolve({ lastID: this.lastID, changes: this.changes });
        });
    });
}

function qualifiesForRule(rule, user) {
    const emailVerified = Number(user?.emailVerified) === 1;
    const whatsappConfirmed = Number(user?.whatsappGroupVerified) === 1;

    if (rule === 'email_verified') return emailVerified;
    if (rule === 'whatsapp_confirmed') return whatsappConfirmed;
    if (rule === 'site_and_whatsapp') return emailVerified && whatsappConfirmed;
    return false;
}

class Trophy {
    static async syncEntryEventAwards(userId) {
        const id = Number(userId);
        if (!Number.isInteger(id) || id <= 0) {
            throw new Error('Identificador de usuário inválido para sincronizar eventos de entrada.');
        }

        const events = await dbAll(
            `SELECT e.trophyId
             FROM trophy_entry_events e
             JOIN users u ON u.id = ?
             WHERE e.isCancelled = 0
               AND DATE(u.createdAt) BETWEEN DATE(e.startDate) AND DATE(e.endDate)`,
            [id]
        );
        const trophyIds = [...new Set(events.map((event) => Number(event.trophyId)))];
        for (const trophyId of trophyIds) {
            await dbRun(
                `INSERT INTO user_trophies (userId, trophyId, manualAwarded, autoAwarded)
                 VALUES (?, ?, 1, 0)
                 ON CONFLICT(userId, trophyId) DO UPDATE SET manualAwarded = 1`,
                [id, trophyId]
            );
        }
    }

    static async awardEntryEventParticipants(eventId) {
        const id = Number(eventId);
        const event = await dbGet(
            'SELECT trophyId, startDate, endDate FROM trophy_entry_events WHERE id = ? AND isCancelled = 0',
            [id]
        );
        if (!event) {
            throw new Error('Evento de entrada não encontrado ou cancelado.');
        }

        const eventParams = [Number(event.trophyId), event.startDate, event.endDate];
        await dbRun(
            `INSERT OR IGNORE INTO user_trophies (userId, trophyId, manualAwarded, autoAwarded)
             SELECT id, ?, 1, 0
             FROM users
             WHERE DATE(createdAt) BETWEEN DATE(?) AND DATE(?)`,
            eventParams
        );
        await dbRun(
            `UPDATE user_trophies
             SET manualAwarded = 1
             WHERE trophyId = ?
               AND userId IN (
                   SELECT id FROM users
                   WHERE DATE(createdAt) BETWEEN DATE(?) AND DATE(?)
               )`,
            eventParams
        );
        const count = await dbGet(
            `SELECT COUNT(*) AS count
             FROM users
             WHERE DATE(createdAt) BETWEEN DATE(?) AND DATE(?)`,
            [event.startDate, event.endDate]
        );
        return Number(count?.count || 0);
    }

    static async getUserTrophies(userId, { visibleOnly = false } = {}) {
        const trophies = await dbAll(
            `SELECT t.id, t.name, t.description, t.imageUrl, t.autoRule,
                    t.allowUserLink, t.linkDialogTitle, t.linkDialogHelp, t.linkInputLabel,
                    t.linkValidationHint, t.linkValidationType, t.linkValidationHost,
                    t.linkValidationPath, t.linkValidationQueryParam,
                    CASE WHEN t.allowUserLink = 1 THEN COALESCE(ut.linkUrl, '') ELSE '' END AS linkUrl,
                    COALESCE(ut.displayVisible, 1) AS displayVisible,
                    ut.assignedAt
             FROM user_trophies ut
             JOIN trophies t ON t.id = ut.trophyId
             WHERE ut.userId = ? AND (ut.manualAwarded = 1 OR ut.autoAwarded = 1)
               ${visibleOnly ? 'AND COALESCE(ut.displayVisible, 1) = 1' : ''}
             ORDER BY CASE WHEN ut.displayOrder IS NULL THEN 1 ELSE 0 END,
                      ut.displayOrder ASC, ut.assignedAt ASC, t.id ASC`,
            [Number(userId)]
        );
        const trophiesWithValidatedLinks = trophies.map((trophy) => ({
            ...trophy,
            linkUrl: Number(trophy.allowUserLink) === 1
                ? normalizeTrophyLink(trophy.linkUrl, trophy)
                : ''
        }));
        return visibleOnly
            ? trophiesWithValidatedLinks.slice(0, MAX_VISIBLE_TROPHIES)
            : trophiesWithValidatedLinks;
    }

    static async getTrophiesForUsers(userIds) {
        const ids = [...new Set((userIds || []).map(Number).filter((id) => Number.isInteger(id) && id > 0))];
        if (ids.length === 0) return [];

        const placeholders = ids.map(() => '?').join(', ');
        const rows = await dbAll(
            `SELECT ut.userId, t.id, t.name, t.description, t.imageUrl,
                    t.allowUserLink, t.linkValidationType, t.linkValidationHost,
                    t.linkValidationPath, t.linkValidationQueryParam,
                    CASE WHEN t.allowUserLink = 1 THEN COALESCE(ut.linkUrl, '') ELSE '' END AS linkUrl,
                    COALESCE(ut.displayVisible, 1) AS displayVisible,
                    ut.assignedAt
             FROM user_trophies ut
             JOIN trophies t ON t.id = ut.trophyId
             WHERE ut.userId IN (${placeholders})
               AND (ut.manualAwarded = 1 OR ut.autoAwarded = 1)
               AND COALESCE(ut.displayVisible, 1) = 1
             ORDER BY ut.userId ASC,
                      CASE WHEN ut.displayOrder IS NULL THEN 1 ELSE 0 END,
                      ut.displayOrder ASC, ut.assignedAt ASC, t.id ASC`,
            ids
        );
        const trophiesWithValidatedLinks = rows.map((trophy) => ({
            ...trophy,
            linkUrl: Number(trophy.allowUserLink) === 1
                ? normalizeTrophyLink(trophy.linkUrl, trophy)
                : ''
        }));
        const visibleCounts = new Map();
        return trophiesWithValidatedLinks.filter((trophy) => {
            const userId = Number(trophy.userId);
            const count = visibleCounts.get(userId) || 0;
            if (count >= MAX_VISIBLE_TROPHIES) return false;
            visibleCounts.set(userId, count + 1);
            return true;
        });
    }

    static async syncAutomaticAwards(userId) {
        const id = Number(userId);
        if (!Number.isInteger(id) || id <= 0) {
            throw new Error('Identificador de usuário inválido para sincronizar troféus.');
        }

        const user = await dbGet(
            'SELECT emailVerified, whatsappGroupVerified FROM users WHERE id = ?',
            [id]
        );
        if (!user) return;

        const trophies = await dbAll('SELECT id, autoRule FROM trophies');
        for (const trophy of trophies) {
            const autoAwarded = qualifiesForRule(trophy.autoRule, user) ? 1 : 0;
            await dbRun(
                `INSERT INTO user_trophies (userId, trophyId, manualAwarded, autoAwarded)
                 VALUES (?, ?, 0, ?)
                 ON CONFLICT(userId, trophyId) DO UPDATE SET autoAwarded = excluded.autoAwarded`,
                [id, Number(trophy.id), autoAwarded]
            );
        }

        await dbRun(
            'DELETE FROM user_trophies WHERE userId = ? AND manualAwarded = 0 AND autoAwarded = 0',
            [id]
        );
        await Trophy.syncEntryEventAwards(id);
    }

    static async syncAllAutomaticAwards() {
        const users = await dbAll('SELECT id FROM users');
        for (const user of users) {
            await Trophy.syncAutomaticAwards(user.id);
        }
    }
}

export default Trophy;
