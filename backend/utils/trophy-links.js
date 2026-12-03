const ALLOWED_VALIDATION_TYPES = new Set(['https', 'page']);
const QUERY_PARAM_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;

export function normalizeTrophyLinkRule(input = {}) {
    const type = String(input.linkValidationType || 'https').trim();
    if (!ALLOWED_VALIDATION_TYPES.has(type)) {
        return { error: 'Selecione um tipo de validação de link válido.' };
    }

    if (type === 'https') {
        return {
            value: {
                linkValidationType: 'https',
                linkValidationHost: '',
                linkValidationPath: '',
                linkValidationQueryParam: ''
            }
        };
    }

    const host = String(input.linkValidationHost || '').trim().toLowerCase();
    const pagePath = String(input.linkValidationPath || '').trim();
    const queryParam = String(input.linkValidationQueryParam || '').trim();
    if (!host || host.length > 253 || /[\/?#@]/.test(host)) {
        return { error: 'Informe somente o domínio permitido, por exemplo account.aq.com.' };
    }
    try {
        const parsedHost = new URL(`https://${host}`);
        if (parsedHost.hostname.toLowerCase() !== host
            || parsedHost.host.toLowerCase() !== host
            || parsedHost.pathname !== '/'
            || parsedHost.search
            || parsedHost.hash) {
            return { error: 'O domínio permitido não é válido.' };
        }
    } catch (error) {
        return { error: 'O domínio permitido não é válido.' };
    }

    if (!pagePath.startsWith('/') || pagePath.length > 200 || /[?#]/.test(pagePath)) {
        return { error: 'Informe um caminho válido iniciado por /, por exemplo /CharPage.' };
    }
    try {
        const parsedPath = new URL(pagePath, 'https://validation.invalid');
        if (parsedPath.origin !== 'https://validation.invalid'
            || parsedPath.pathname !== pagePath
            || parsedPath.search
            || parsedPath.hash) {
            return { error: 'O caminho da página permitida não é válido.' };
        }
    } catch (error) {
        return { error: 'O caminho da página permitida não é válido.' };
    }

    if (queryParam && !QUERY_PARAM_PATTERN.test(queryParam)) {
        return { error: 'O parâmetro obrigatório deve conter apenas letras, números, _ ou -.' };
    }

    return {
        value: {
            linkValidationType: 'page',
            linkValidationHost: host,
            linkValidationPath: pagePath,
            linkValidationQueryParam: queryParam
        }
    };
}

export function normalizeTrophyLink(value, rule = {}) {
    const raw = String(value || '').trim();
    if (!raw) return '';

    try {
        const parsed = new URL(raw);
        if (parsed.protocol !== 'https:' || !parsed.hostname || parsed.username || parsed.password) return '';
        if (rule.linkValidationType === 'page') {
            if (parsed.host.toLowerCase() !== String(rule.linkValidationHost || '').toLowerCase()
                || parsed.pathname !== String(rule.linkValidationPath || '')) return '';
            const queryParam = String(rule.linkValidationQueryParam || '');
            if (queryParam && !parsed.searchParams.get(queryParam)?.trim()) return '';
        }
        return parsed.href;
    } catch (error) {
        return '';
    }
}
