import express from 'express';
import { randomBytes } from 'crypto';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import db from '../config/database.js';
import Trophy from '../models/Trophy.js';
import { normalizeTrophyLink, normalizeTrophyLinkRule } from '../utils/trophy-links.js';
import { protect, checkBanStatus, isAdminOrHasAdminRank } from '../middleware/auth.js';

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const OWNER_EMAIL = 'sustmanrft@hotmail.com';
const TROPHY_IMAGE_DIR = path.join(__dirname, '../../uploads/trophies');
const ALLOWED_TROPHY_IMAGE_MIME = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif']);
const ALLOWED_TROPHY_IMAGE_EXT = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif']);
const ALLOWED_TROPHY_RULES = new Set(['manual_only', 'email_verified', 'whatsapp_confirmed', 'site_and_whatsapp']);
const WHATSAPP_TROPHY_LINK_SETTING_KEY = 'whatsapp_trophy_link_visibility';
const ALLOWED_GLOBAL_LINK_VISIBILITIES = new Set(['show', 'hide']);
const ALLOWED_USER_LINK_VISIBILITIES = new Set(['inherit', 'show', 'hide']);

if (!fs.existsSync(TROPHY_IMAGE_DIR)) {
    fs.mkdirSync(TROPHY_IMAGE_DIR, { recursive: true });
}

const trophyImageUpload = multer({
    storage: multer.diskStorage({
        destination: (_req, _file, callback) => callback(null, TROPHY_IMAGE_DIR),
        filename: (_req, file, callback) => {
            const extension = path.extname(file.originalname || '').toLowerCase();
            callback(null, `${Date.now()}-${randomBytes(8).toString('hex')}${extension}`);
        }
    }),
    limits: { fileSize: 5 * 1024 * 1024, files: 1 },
    fileFilter: (_req, file, callback) => {
        const extension = path.extname(file.originalname || '').toLowerCase();
        if (!ALLOWED_TROPHY_IMAGE_MIME.has(file.mimetype) || !ALLOWED_TROPHY_IMAGE_EXT.has(extension)) {
            callback(new Error('Use uma imagem PNG, JPG, WEBP ou GIF.'));
            return;
        }
        callback(null, true);
    }
});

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

async function getGlobalWhatsappLinkVisibility() {
    const setting = await dbGet(
        'SELECT settingValue FROM site_settings WHERE settingKey = ?',
        [WHATSAPP_TROPHY_LINK_SETTING_KEY]
    );
    return setting?.settingValue === 'hide' ? 'hide' : 'show';
}

function isWhatsappLinkVisible(globalVisibility, userVisibility) {
    if (userVisibility === 'show') return true;
    if (userVisibility === 'hide') return false;
    return globalVisibility !== 'hide';
}

function requireOwner(req, res, next) {
    dbGet('SELECT id, email FROM users WHERE id = ?', [Number(req.user?.id)])
        .then((user) => {
            const isOwner = Number(user?.id) === 1
                || String(user?.email || '').trim().toLowerCase() === OWNER_EMAIL;
            if (!isOwner) {
                return res.status(403).json({ success: false, message: 'Apenas o proprietário pode gerenciar troféus.' });
            }
            next();
        })
        .catch((error) => {
            console.error('[TROPHIES] Erro ao validar proprietário:', error);
            res.status(500).json({ success: false, message: 'Não foi possível validar a permissão.' });
        });
}

function normalizeImageUrl(value) {
    const raw = String(value || '').trim();
    if (!raw) return '';
    if (raw.startsWith('/uploads/trophies/')) return raw;
    try {
        const parsed = new URL(raw);
        return parsed.protocol === 'https:' ? parsed.href : '';
    } catch (error) {
        return '';
    }
}

function validateTrophyInput(body = {}) {
    const name = String(body.name || '').trim();
    const description = String(body.description || '').trim();
    const imageUrl = normalizeImageUrl(body.imageUrl);
    const autoRule = String(body.autoRule || 'manual_only').trim();
    const linkRule = normalizeTrophyLinkRule(body);
    const linkDialogTitle = String(body.linkDialogTitle || 'Link do troféu: {name}').trim();
    const linkDialogHelp = String(body.linkDialogHelp || '').trim();
    const linkInputLabel = String(body.linkInputLabel || '').trim();
    const linkValidationHint = String(body.linkValidationHint || '').trim();

    if (!name || name.length > 60) {
        return { error: 'Informe um nome com no máximo 60 caracteres.' };
    }
    if (description.length > 240) {
        return { error: 'A descrição deve ter no máximo 240 caracteres.' };
    }
    if (!imageUrl) {
        return { error: 'Envie uma imagem ou informe uma URL HTTPS válida.' };
    }
    if (!ALLOWED_TROPHY_RULES.has(autoRule)) {
        return { error: 'A regra automática selecionada é inválida.' };
    }
    if (linkRule.error) return linkRule;
    if (linkDialogTitle.length > 120) {
        return { error: 'O título do modal deve ter no máximo 120 caracteres.' };
    }
    if (linkDialogHelp.length > 240) {
        return { error: 'O texto de ajuda deve ter no máximo 240 caracteres.' };
    }
    if (linkInputLabel.length > 80) {
        return { error: 'O rótulo do campo deve ter no máximo 80 caracteres.' };
    }
    if (linkValidationHint.length > 160) {
        return { error: 'O texto de validação deve ter no máximo 160 caracteres.' };
    }

    return {
        value: {
            name,
            description,
            imageUrl,
            autoRule,
            allowUserLink: body.allowUserLink === true,
            linkDialogTitle: linkDialogTitle || 'Link do troféu: {name}',
            linkDialogHelp,
            linkInputLabel,
            linkValidationHint,
            ...linkRule.value
        }
    };
}

function isValidDateOnly(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

router.get('/me', protect, checkBanStatus, async (req, res) => {
    try {
        await Trophy.syncAutomaticAwards(req.user.id);
        const user = await dbGet(
            'SELECT whatsappPhone, whatsappGroupVerified, whatsappTrophyLinkVisibility FROM users WHERE id = ?',
            [Number(req.user.id)]
        );
        const globalVisibility = await getGlobalWhatsappLinkVisibility();
        const userVisibility = ALLOWED_USER_LINK_VISIBILITIES.has(user?.whatsappTrophyLinkVisibility)
            ? user.whatsappTrophyLinkVisibility
            : 'inherit';
        const trophies = await Trophy.getUserTrophies(req.user.id);
        res.json({
            success: true,
            whatsappPhone: user?.whatsappPhone || '',
            whatsappGroupVerified: Number(user?.whatsappGroupVerified) === 1,
            whatsappTrophyLinkVisibility: userVisibility,
            whatsappLinkVisible: isWhatsappLinkVisible(globalVisibility, userVisibility),
            trophies
        });
    } catch (error) {
        console.error('[TROPHIES] Erro ao carregar troféus do usuário:', error);
        res.status(500).json({ success: false, message: 'Não foi possível carregar seus troféus.' });
    }
});

router.put('/me/order', protect, checkBanStatus, async (req, res) => {
    try {
        const rawTrophyIds = req.body?.trophyIds;
        if (!Array.isArray(rawTrophyIds) || rawTrophyIds.length > 400) {
            return res.status(400).json({ success: false, message: 'A ordem dos troféus enviada é inválida.' });
        }

        const trophyIds = rawTrophyIds.map(Number);
        if (rawTrophyIds.some((id, index) => typeof id !== 'number' || !Number.isInteger(trophyIds[index]) || trophyIds[index] <= 0)
            || new Set(trophyIds).size !== trophyIds.length) {
            return res.status(400).json({ success: false, message: 'A ordem dos troféus contém identificadores inválidos.' });
        }

        const rawVisibleTrophyIds = req.body?.visibleTrophyIds;
        if (rawVisibleTrophyIds !== undefined
            && (!Array.isArray(rawVisibleTrophyIds) || rawVisibleTrophyIds.length > 5)) {
            return res.status(400).json({ success: false, message: 'Você pode exibir no máximo 5 troféus.' });
        }
        const visibleTrophyIds = rawVisibleTrophyIds === undefined
            ? null
            : rawVisibleTrophyIds.map(Number);
        if (visibleTrophyIds
            && (rawVisibleTrophyIds.some((id, index) => typeof id !== 'number'
                || !Number.isInteger(visibleTrophyIds[index])
                || visibleTrophyIds[index] <= 0)
                || new Set(visibleTrophyIds).size !== visibleTrophyIds.length)) {
            return res.status(400).json({ success: false, message: 'A seleção de troféus visíveis é inválida.' });
        }

        const userId = Number(req.user.id);
        const ownedRows = await dbAll(
            `SELECT trophyId, displayVisible FROM user_trophies
             WHERE userId = ? AND (manualAwarded = 1 OR autoAwarded = 1)
             ORDER BY CASE WHEN displayOrder IS NULL THEN 1 ELSE 0 END,
                      displayOrder ASC, assignedAt ASC, trophyId ASC`,
            [userId]
        );
        const ownedIds = new Set(ownedRows.map((row) => Number(row.trophyId)));
        if (trophyIds.length !== ownedIds.size || trophyIds.some((id) => !ownedIds.has(id))) {
            return res.status(400).json({ success: false, message: 'A ordem precisa incluir todos os seus troféus atuais.' });
        }

        const visibleIds = visibleTrophyIds || ownedRows
            .filter((row) => Number(row.displayVisible) === 1)
            .slice(0, 5)
            .map((row) => Number(row.trophyId));
        if (visibleIds.some((id) => !ownedIds.has(id))) {
            return res.status(400).json({ success: false, message: 'Você só pode exibir troféus que possui.' });
        }

        if (trophyIds.length > 0) {
            const orderCases = trophyIds.map(() => 'WHEN ? THEN ?').join(' ');
            const visibilityCases = trophyIds.map(() => 'WHEN ? THEN ?').join(' ');
            const visibleIdSet = new Set(visibleIds);
            const parameters = [
                ...trophyIds.flatMap((id, index) => [id, index]),
                ...trophyIds.flatMap((id) => [id, visibleIdSet.has(id) ? 1 : 0])
            ];
            parameters.push(userId);
            const update = await dbRun(
                `UPDATE user_trophies
                 SET displayOrder = CASE trophyId ${orderCases} ELSE displayOrder END,
                     displayVisible = CASE trophyId ${visibilityCases} ELSE 0 END
                 WHERE userId = ? AND (manualAwarded = 1 OR autoAwarded = 1)`,
                parameters
            );
            if (update.changes !== trophyIds.length) {
                return res.status(409).json({ success: false, message: 'Os troféus mudaram durante a operação. Atualize o perfil e tente novamente.' });
            }
        }

        res.json({ success: true, message: 'Ordem dos troféus salva.' });
    } catch (error) {
        console.error('[TROPHIES] Erro ao salvar ordem dos troféus:', error);
        res.status(500).json({ success: false, message: 'Não foi possível salvar a ordem dos troféus.' });
    }
});

router.put('/me/:trophyId/link', protect, checkBanStatus, async (req, res) => {
    try {
        const trophyId = Number(req.params.trophyId);
        if (!Number.isInteger(trophyId) || trophyId <= 0) {
            return res.status(400).json({ success: false, message: 'Identificador de troféu inválido.' });
        }
        const rawLink = String(req.body?.url || '').trim();
        if (rawLink.length > 2048) {
            return res.status(400).json({ success: false, message: 'O link deve ter no máximo 2048 caracteres.' });
        }
        const userId = Number(req.user.id);
        const trophy = await dbGet(
            `SELECT t.id, t.allowUserLink, t.linkValidationType,
                    t.linkValidationHost, t.linkValidationPath, t.linkValidationQueryParam
             FROM trophies t
             JOIN user_trophies ut ON ut.trophyId = t.id
             WHERE t.id = ? AND ut.userId = ?
               AND (ut.manualAwarded = 1 OR ut.autoAwarded = 1)`,
            [trophyId, userId]
        );
        if (!trophy) {
            return res.status(404).json({ success: false, message: 'Você não possui esse troféu.' });
        }
        if (Number(trophy.allowUserLink) !== 1) {
            return res.status(403).json({ success: false, message: 'Este troféu não permite links personalizados.' });
        }
        const linkUrl = normalizeTrophyLink(rawLink, trophy);
        if (rawLink && !linkUrl) {
            return res.status(400).json({
                success: false,
                message: 'O link não corresponde à validação configurada para este troféu.'
            });
        }
        const result = await dbRun(
            `UPDATE user_trophies SET linkUrl = ?
             WHERE userId = ? AND trophyId = ?
               AND (manualAwarded = 1 OR autoAwarded = 1)`,
            [linkUrl || null, userId, trophyId]
        );
        if (result.changes === 0) {
            return res.status(409).json({ success: false, message: 'O troféu deixou de estar disponível. Atualize o perfil e tente novamente.' });
        }
        res.json({
            success: true,
            linkUrl,
            message: linkUrl ? 'Link do troféu salvo.' : 'Link do troféu removido.'
        });
    } catch (error) {
        console.error('[TROPHIES] Erro ao salvar link do troféu:', error);
        res.status(500).json({ success: false, message: 'Não foi possível salvar o link deste troféu.' });
    }
});

router.put('/me/whatsapp', protect, checkBanStatus, async (req, res) => {
    try {
        const input = String(req.body?.phone || '').trim();
        const digits = input.replace(/\D/g, '');
        if (digits && (digits.length < 8 || digits.length > 15)) {
            return res.status(400).json({ success: false, message: 'Informe um número com 8 a 15 dígitos.' });
        }

        const phone = digits ? `+${digits}` : '';
        const currentUser = await dbGet(
            'SELECT whatsappPhone FROM users WHERE id = ?',
            [Number(req.user.id)]
        );
        const changed = String(currentUser?.whatsappPhone || '') !== phone;
        await dbRun(
            `UPDATE users
             SET whatsappPhone = ?, whatsappGroupVerified = CASE WHEN ? = 1 THEN 0 ELSE whatsappGroupVerified END
             WHERE id = ?`,
            [phone, changed ? 1 : 0, Number(req.user.id)]
        );
        await Trophy.syncAutomaticAwards(req.user.id);

        res.json({
            success: true,
            phone,
            whatsappGroupVerified: changed ? false : Number(currentUser?.whatsappGroupVerified) === 1,
            message: changed
                ? 'Número salvo. A confirmação no grupo precisa ser feita por um administrador.'
                : 'Número salvo.'
        });
    } catch (error) {
        console.error('[TROPHIES] Erro ao salvar número do WhatsApp:', error);
        res.status(500).json({ success: false, message: 'Não foi possível salvar o número.' });
    }
});

router.use('/admin', protect, isAdminOrHasAdminRank, requireOwner);

router.get('/admin/entry-events', async (_req, res) => {
    try {
        const events = await dbAll(
            `SELECT e.id, e.name, e.trophyId, e.startDate, e.endDate, e.isCancelled, e.createdAt,
                    t.name AS trophyName, t.imageUrl AS trophyImageUrl,
                    (SELECT COUNT(*)
                     FROM users u
                     WHERE DATE(u.createdAt) BETWEEN DATE(e.startDate) AND DATE(e.endDate)) AS eligibleUsers
             FROM trophy_entry_events e
             JOIN trophies t ON t.id = e.trophyId
             ORDER BY e.createdAt DESC, e.id DESC`
        );
        res.json({ success: true, events });
    } catch (error) {
        console.error('[TROPHIES] Erro ao listar eventos de entrada:', error);
        res.status(500).json({ success: false, message: 'Não foi possível carregar os eventos de entrada.' });
    }
});

router.post('/admin/entry-events', async (req, res) => {
    try {
        const name = String(req.body?.name || '').trim();
        const trophyId = Number(req.body?.trophyId);
        const startDate = String(req.body?.startDate || '').trim();
        const endDate = String(req.body?.endDate || '').trim();
        if (!name || name.length > 100) {
            return res.status(400).json({ success: false, message: 'Informe um nome de evento com até 100 caracteres.' });
        }
        if (!Number.isInteger(trophyId) || trophyId <= 0) {
            return res.status(400).json({ success: false, message: 'Selecione um troféu existente para o evento.' });
        }
        if (!isValidDateOnly(startDate) || !isValidDateOnly(endDate) || endDate < startDate) {
            return res.status(400).json({ success: false, message: 'Informe datas válidas e um fim igual ou posterior ao início.' });
        }
        const trophy = await dbGet('SELECT id FROM trophies WHERE id = ?', [trophyId]);
        if (!trophy) {
            return res.status(404).json({ success: false, message: 'O troféu selecionado não existe.' });
        }

        const created = await dbRun(
            `INSERT INTO trophy_entry_events (name, trophyId, startDate, endDate)
             VALUES (?, ?, ?, ?)`,
            [name, trophyId, startDate, endDate]
        );
        const eligibleUsers = await Trophy.awardEntryEventParticipants(created.lastID);
        res.status(201).json({
            success: true,
            eventId: created.lastID,
            eligibleUsers,
            message: `Evento criado. ${eligibleUsers} conta(s) dentro do período já recebeu/receberá o troféu.`
        });
    } catch (error) {
        console.error('[TROPHIES] Erro ao criar evento de entrada:', error);
        res.status(500).json({ success: false, message: 'Não foi possível criar o evento de entrada.' });
    }
});

router.patch('/admin/entry-events/:eventId', async (req, res) => {
    try {
        const eventId = Number(req.params.eventId);
        const action = String(req.body?.action || '').trim();
        if (!Number.isInteger(eventId) || eventId <= 0 || action !== 'cancel') {
            return res.status(400).json({ success: false, message: 'Evento ou ação inválida.' });
        }
        const event = await dbGet('SELECT id, isCancelled FROM trophy_entry_events WHERE id = ?', [eventId]);
        if (!event) {
            return res.status(404).json({ success: false, message: 'Evento de entrada não encontrado.' });
        }
        if (Number(event.isCancelled) !== 1) {
            await dbRun('UPDATE trophy_entry_events SET isCancelled = 1 WHERE id = ?', [eventId]);
        }
        res.json({ success: true, message: 'Evento cancelado. Troféus já concedidos foram mantidos.' });
    } catch (error) {
        console.error('[TROPHIES] Erro ao cancelar evento de entrada:', error);
        res.status(500).json({ success: false, message: 'Não foi possível cancelar o evento de entrada.' });
    }
});

router.get('/admin/whatsapp-link-visibility', async (_req, res) => {
    try {
        const visibility = await getGlobalWhatsappLinkVisibility();
        res.json({ success: true, visibility });
    } catch (error) {
        console.error('[TROPHIES] Erro ao carregar visibilidade global do WhatsApp:', error);
        res.status(500).json({ success: false, message: 'Não foi possível carregar a visibilidade global.' });
    }
});

router.put('/admin/whatsapp-link-visibility', async (req, res) => {
    try {
        const visibility = String(req.body?.visibility || '').trim();
        if (!ALLOWED_GLOBAL_LINK_VISIBILITIES.has(visibility)) {
            return res.status(400).json({ success: false, message: 'Selecione exibir ou ocultar como padrão global.' });
        }
        await dbRun(
            `INSERT INTO site_settings (settingKey, settingValue)
             VALUES (?, ?)
             ON CONFLICT(settingKey) DO UPDATE SET
                 settingValue = excluded.settingValue,
                 updatedAt = CURRENT_TIMESTAMP`,
            [WHATSAPP_TROPHY_LINK_SETTING_KEY, visibility]
        );
        res.json({ success: true, visibility, message: 'Visibilidade global atualizada.' });
    } catch (error) {
        console.error('[TROPHIES] Erro ao salvar visibilidade global do WhatsApp:', error);
        res.status(500).json({ success: false, message: 'Não foi possível salvar a visibilidade global.' });
    }
});

router.get('/admin', async (_req, res) => {
    try {
        const trophies = await dbAll(
            `SELECT t.id, t.name, t.description, t.imageUrl, t.autoRule,
                    t.allowUserLink, t.linkDialogTitle, t.linkDialogHelp, t.linkInputLabel,
                    t.linkValidationHint, t.linkValidationType, t.linkValidationHost,
                    t.linkValidationPath, t.linkValidationQueryParam, t.createdAt,
                    COUNT(DISTINCT CASE WHEN ut.manualAwarded = 1 OR ut.autoAwarded = 1 THEN ut.userId END) AS awardedCount
             FROM trophies t
             LEFT JOIN user_trophies ut ON ut.trophyId = t.id
             GROUP BY t.id
             ORDER BY t.createdAt DESC, t.id DESC`
        );
        res.json({ success: true, trophies });
    } catch (error) {
        console.error('[TROPHIES] Erro ao listar troféus:', error);
        res.status(500).json({ success: false, message: 'Não foi possível listar os troféus.' });
    }
});

router.get('/admin/users', async (req, res) => {
    try {
        const query = String(req.query?.q || '').trim();
        if (query.length < 2 || query.length > 80) {
            return res.status(400).json({ success: false, message: 'Digite pelo menos 2 caracteres para buscar.' });
        }

        const pattern = `%${query}%`;
        const globalVisibility = await getGlobalWhatsappLinkVisibility();
        const users = await dbAll(
            `SELECT id, nickname, firstName, lastName, emailVerified, whatsappPhone,
                    whatsappGroupVerified, whatsappTrophyLinkVisibility
             FROM users
             WHERE nickname LIKE ? OR firstName LIKE ? OR lastName LIKE ?
             ORDER BY nickname COLLATE NOCASE ASC
             LIMIT 30`,
            [pattern, pattern, pattern]
        );
        const userIds = users.map((user) => Number(user.id));
        const placeholders = userIds.map(() => '?').join(', ');
        const awards = userIds.length
            ? await dbAll(
                `SELECT userId, trophyId, manualAwarded, autoAwarded
                 FROM user_trophies
                 WHERE userId IN (${placeholders})`,
                userIds
            )
            : [];
        const awardsByUser = new Map();
        awards.forEach((award) => {
            const key = Number(award.userId);
            if (!awardsByUser.has(key)) awardsByUser.set(key, []);
            awardsByUser.get(key).push({
                trophyId: Number(award.trophyId),
                manualAwarded: Number(award.manualAwarded) === 1,
                autoAwarded: Number(award.autoAwarded) === 1
            });
        });

        res.json({
            success: true,
            users: users.map((user) => ({
                id: Number(user.id),
                nickname: user.nickname || '',
                firstName: user.firstName || '',
                lastName: user.lastName || '',
                emailVerified: Number(user.emailVerified) === 1,
                whatsappPhone: user.whatsappPhone || '',
                whatsappGroupVerified: Number(user.whatsappGroupVerified) === 1,
                whatsappTrophyLinkVisibility: ALLOWED_USER_LINK_VISIBILITIES.has(user.whatsappTrophyLinkVisibility)
                    ? user.whatsappTrophyLinkVisibility
                    : 'inherit',
                whatsappLinkVisible: isWhatsappLinkVisible(
                    globalVisibility,
                    ALLOWED_USER_LINK_VISIBILITIES.has(user.whatsappTrophyLinkVisibility)
                        ? user.whatsappTrophyLinkVisibility
                        : 'inherit'
                ),
                trophies: awardsByUser.get(Number(user.id)) || []
            }))
        });
    } catch (error) {
        console.error('[TROPHIES] Erro ao buscar usuários:', error);
        res.status(500).json({ success: false, message: 'Não foi possível buscar usuários.' });
    }
});

router.put('/admin/users/:userId/whatsapp-link-visibility', async (req, res) => {
    try {
        const userId = Number(req.params.userId);
        const visibility = String(req.body?.visibility || '').trim();
        if (!Number.isInteger(userId) || userId <= 0) {
            return res.status(400).json({ success: false, message: 'Identificador de usuário inválido.' });
        }
        if (!ALLOWED_USER_LINK_VISIBILITIES.has(visibility)) {
            return res.status(400).json({ success: false, message: 'Selecione herdar, mostrar ou ocultar.' });
        }
        const user = await dbGet('SELECT id FROM users WHERE id = ?', [userId]);
        if (!user) {
            return res.status(404).json({ success: false, message: 'Usuário não encontrado.' });
        }
        await dbRun(
            'UPDATE users SET whatsappTrophyLinkVisibility = ? WHERE id = ?',
            [visibility, userId]
        );
        res.json({ success: true, visibility, message: 'Visibilidade individual atualizada.' });
    } catch (error) {
        console.error('[TROPHIES] Erro ao salvar visibilidade individual do WhatsApp:', error);
        res.status(500).json({ success: false, message: 'Não foi possível salvar a visibilidade deste usuário.' });
    }
});

router.post('/admin/upload-image', (req, res, next) => {
    trophyImageUpload.single('image')(req, res, (error) => {
        if (error) {
            const message = error instanceof multer.MulterError && error.code === 'LIMIT_FILE_SIZE'
                ? 'A imagem deve ter no máximo 5 MB.'
                : error.message || 'Não foi possível enviar a imagem.';
            return res.status(400).json({ success: false, message });
        }
        next();
    });
}, (req, res) => {
    if (!req.file) {
        return res.status(400).json({ success: false, message: 'Selecione uma imagem PNG, JPG, WEBP ou GIF.' });
    }
    res.json({
        success: true,
        imageUrl: `/uploads/trophies/${req.file.filename}`
    });
});

router.post('/admin', async (req, res) => {
    try {
        const validation = validateTrophyInput(req.body);
        if (validation.error) {
            return res.status(400).json({ success: false, message: validation.error });
        }

        const {
            name, description, imageUrl, autoRule, allowUserLink,
            linkDialogTitle, linkDialogHelp, linkInputLabel, linkValidationHint,
            linkValidationType, linkValidationHost, linkValidationPath, linkValidationQueryParam
        } = validation.value;
        const result = await dbRun(
            `INSERT INTO trophies (
                name, description, imageUrl, autoRule, allowUserLink, linkDialogTitle, linkDialogHelp,
                linkInputLabel, linkValidationHint, linkValidationType, linkValidationHost,
                linkValidationPath, linkValidationQueryParam
             ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                name, description, imageUrl, autoRule, allowUserLink ? 1 : 0,
                linkDialogTitle, linkDialogHelp, linkInputLabel, linkValidationHint,
                linkValidationType, linkValidationHost, linkValidationPath, linkValidationQueryParam
            ]
        );
        await Trophy.syncAllAutomaticAwards();
        res.status(201).json({ success: true, trophyId: result.lastID, message: 'Troféu criado.' });
    } catch (error) {
        if (/UNIQUE constraint failed/i.test(String(error?.message || ''))) {
            return res.status(409).json({ success: false, message: 'Já existe um troféu com esse nome.' });
        }
        console.error('[TROPHIES] Erro ao criar troféu:', error);
        res.status(500).json({ success: false, message: 'Não foi possível criar o troféu.' });
    }
});

router.put('/admin/:trophyId', async (req, res) => {
    try {
        const trophyId = Number(req.params.trophyId);
        if (!Number.isInteger(trophyId) || trophyId <= 0) {
            return res.status(400).json({ success: false, message: 'Identificador de troféu inválido.' });
        }
        const validation = validateTrophyInput(req.body);
        if (validation.error) {
            return res.status(400).json({ success: false, message: validation.error });
        }
        const {
            name, description, imageUrl, autoRule, allowUserLink,
            linkDialogTitle, linkDialogHelp, linkInputLabel, linkValidationHint,
            linkValidationType, linkValidationHost, linkValidationPath, linkValidationQueryParam
        } = validation.value;
        const update = await dbRun(
            `UPDATE trophies
             SET name = ?, description = ?, imageUrl = ?, autoRule = ?, allowUserLink = ?,
                 linkDialogTitle = ?, linkDialogHelp = ?, linkInputLabel = ?, linkValidationHint = ?,
                 linkValidationType = ?, linkValidationHost = ?, linkValidationPath = ?,
                 linkValidationQueryParam = ?, updatedAt = CURRENT_TIMESTAMP
             WHERE id = ?`,
            [
                name, description, imageUrl, autoRule, allowUserLink ? 1 : 0,
                linkDialogTitle, linkDialogHelp, linkInputLabel, linkValidationHint,
                linkValidationType, linkValidationHost, linkValidationPath, linkValidationQueryParam,
                trophyId
            ]
        );
        if (update.changes === 0) {
            return res.status(404).json({ success: false, message: 'Troféu não encontrado.' });
        }
        await Trophy.syncAllAutomaticAwards();
        res.json({ success: true, message: 'Troféu atualizado.' });
    } catch (error) {
        if (/UNIQUE constraint failed/i.test(String(error?.message || ''))) {
            return res.status(409).json({ success: false, message: 'Já existe um troféu com esse nome.' });
        }
        console.error('[TROPHIES] Erro ao atualizar troféu:', error);
        res.status(500).json({ success: false, message: 'Não foi possível atualizar o troféu.' });
    }
});

router.delete('/admin/:trophyId', async (req, res) => {
    try {
        const trophyId = Number(req.params.trophyId);
        if (!Number.isInteger(trophyId) || trophyId <= 0) {
            return res.status(400).json({ success: false, message: 'Identificador de troféu inválido.' });
        }
        await dbRun('DELETE FROM trophy_entry_events WHERE trophyId = ?', [trophyId]);
        await dbRun('DELETE FROM user_trophies WHERE trophyId = ?', [trophyId]);
        const result = await dbRun('DELETE FROM trophies WHERE id = ?', [trophyId]);
        if (result.changes === 0) {
            return res.status(404).json({ success: false, message: 'Troféu não encontrado.' });
        }
        res.json({ success: true, message: 'Troféu removido.' });
    } catch (error) {
        console.error('[TROPHIES] Erro ao excluir troféu:', error);
        res.status(500).json({ success: false, message: 'Não foi possível excluir o troféu.' });
    }
});

router.put('/admin/users/:userId/whatsapp', async (req, res) => {
    try {
        const userId = Number(req.params.userId);
        const verified = req.body?.verified === true;
        if (!Number.isInteger(userId) || userId <= 0) {
            return res.status(400).json({ success: false, message: 'Identificador de usuário inválido.' });
        }
        const result = await dbRun(
            'UPDATE users SET whatsappGroupVerified = ? WHERE id = ? AND COALESCE(whatsappPhone, \'\') <> \'\'',
            [verified ? 1 : 0, userId]
        );
        if (result.changes === 0) {
            return res.status(400).json({ success: false, message: 'O usuário precisa informar um número do WhatsApp antes da confirmação.' });
        }
        await Trophy.syncAutomaticAwards(userId);
        res.json({ success: true, verified, message: verified ? 'Participação confirmada.' : 'Confirmação removida.' });
    } catch (error) {
        console.error('[TROPHIES] Erro ao confirmar WhatsApp:', error);
        res.status(500).json({ success: false, message: 'Não foi possível atualizar a confirmação.' });
    }
});

router.put('/admin/:trophyId/users/:userId', async (req, res) => {
    try {
        const trophyId = Number(req.params.trophyId);
        const userId = Number(req.params.userId);
        const awarded = req.body?.awarded === true;
        if (!Number.isInteger(trophyId) || trophyId <= 0 || !Number.isInteger(userId) || userId <= 0) {
            return res.status(400).json({ success: false, message: 'Identificador de usuário ou troféu inválido.' });
        }
        const trophy = await dbGet('SELECT id FROM trophies WHERE id = ?', [trophyId]);
        const user = await dbGet('SELECT id FROM users WHERE id = ?', [userId]);
        if (!trophy || !user) {
            return res.status(404).json({ success: false, message: 'Usuário ou troféu não encontrado.' });
        }
        await dbRun(
            `INSERT INTO user_trophies (userId, trophyId, manualAwarded, autoAwarded)
             VALUES (?, ?, ?, 0)
             ON CONFLICT(userId, trophyId) DO UPDATE SET manualAwarded = excluded.manualAwarded`,
            [userId, trophyId, awarded ? 1 : 0]
        );
        await dbRun(
            'DELETE FROM user_trophies WHERE userId = ? AND trophyId = ? AND manualAwarded = 0 AND autoAwarded = 0',
            [userId, trophyId]
        );
        res.json({ success: true, awarded, message: awarded ? 'Troféu concedido.' : 'Concessão manual removida.' });
    } catch (error) {
        console.error('[TROPHIES] Erro ao atualizar atribuição manual:', error);
        res.status(500).json({ success: false, message: 'Não foi possível atualizar o troféu do usuário.' });
    }
});

export default router;
