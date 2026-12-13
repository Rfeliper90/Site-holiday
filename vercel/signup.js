// Script para página de SIGNUP

let userEmail = '';
let verificationTimer = null;
let lastResendTime = 0;
let resendCooldownTimer = null;
let resendInFlight = false;
const RESEND_COOLDOWN = 3000; // 3 segundos entre reenvios
const VISIBILITY_ICON_EYE = `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M2 12s3.8-6 10-6 10 6 10 6-3.8 6-10 6-10-6-10-6z"></path><circle cx="12" cy="12" r="3"></circle></svg>`;
const VISIBILITY_ICON_EYE_OFF = `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 3l18 18"></path><path d="M10.6 10.6A3 3 0 0012 15a3 3 0 002.4-4.8"></path><path d="M9.9 5.1A11 11 0 0112 5c6.2 0 10 7 10 7a18.8 18.8 0 01-4 4.7"></path><path d="M6.2 6.2A18.7 18.7 0 002 12s3.8 7 10 7a10.7 10.7 0 005.1-1.2"></path></svg>`;
const SIGNUP_NICKNAME_PATTERN = /^[\p{L}\p{N}_.-]{3,20}$/u;
const SIGNUP_EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const AVAILABILITY_DEBOUNCE_MS = 450;
let nicknameAvailabilityRequestId = 0;
let emailAvailabilityRequestId = 0;

function calculateAgeFromIsoDate(isoDate) {
    const raw = String(isoDate || '').trim();
    if (!raw) return 0;
    const birth = new Date(`${raw}T00:00:00Z`);
    if (Number.isNaN(birth.getTime())) return 0;

    const now = new Date();
    let age = now.getUTCFullYear() - birth.getUTCFullYear();
    const monthDiff = now.getUTCMonth() - birth.getUTCMonth();
    if (monthDiff < 0 || (monthDiff === 0 && now.getUTCDate() < birth.getUTCDate())) {
        age -= 1;
    }

    return Math.max(0, age);
}

function setAvailabilityStatus(elementId, state, message) {
        const element = document.getElementById(elementId);
        if (!element) return;
        element.dataset.state = state;
        element.textContent = message;
    }

    function isValidSignupNickname(value) {
        return SIGNUP_NICKNAME_PATTERN.test(String(value || '').trim());
    }

    function isValidSignupEmail(value) {
        return SIGNUP_EMAIL_PATTERN.test(String(value || '').trim());
    }

    function setupAvailabilityChecks() {
        const nicknameInput = document.getElementById('nickname');
        const emailInput = document.getElementById('email');
        let nicknameTimer = null;
        let emailTimer = null;

        const checkNickname = async () => {
            const nickname = String(nicknameInput?.value || '').trim();
            const requestId = ++nicknameAvailabilityRequestId;
            if (!nickname) {
                setAvailabilityStatus('nicknameAvailability', 'idle', '');
                return;
            }
            if (!isValidSignupNickname(nickname)) {
                setAvailabilityStatus('nicknameAvailability', 'invalid', 'Nickname impróprio. Use 3 a 20 letras, números, ponto, hífen ou sublinhado.');
                return;
            }

            setAvailabilityStatus('nicknameAvailability', 'checking', 'Verificando nickname...');
            try {
                const result = await AuthAPI.checkNicknameAvailability(nickname);
                if (requestId !== nicknameAvailabilityRequestId) return;
                if (!result?.success) {
                    setAvailabilityStatus('nicknameAvailability', 'error', 'Não foi possível verificar o nickname.');
                    return;
                }
                if (result.status === 'taken' || result.available === false) {
                    setAvailabilityStatus('nicknameAvailability', 'taken', 'Nickname já usado.');
                    return;
                }
                if (result.status === 'invalid') {
                    setAvailabilityStatus('nicknameAvailability', 'invalid', 'Nickname impróprio.');
                    return;
                }
                setAvailabilityStatus('nicknameAvailability', 'available', 'Nickname disponível.');
            } catch (error) {
                if (requestId === nicknameAvailabilityRequestId) {
                    setAvailabilityStatus('nicknameAvailability', 'error', 'Não foi possível verificar o nickname.');
                }
            }
        };

        const checkEmail = async () => {
            const email = String(emailInput?.value || '').trim();
            const requestId = ++emailAvailabilityRequestId;
            if (!email) {
                setAvailabilityStatus('emailAvailability', 'idle', '');
                return;
            }
            if (!isValidSignupEmail(email)) {
                setAvailabilityStatus('emailAvailability', 'invalid', 'E-mail inválido.');
                return;
            }

            setAvailabilityStatus('emailAvailability', 'checking', 'Verificando e-mail...');
            try {
                const result = await AuthAPI.checkEmailAvailability(email);
                if (requestId !== emailAvailabilityRequestId) return;
                if (!result?.success) {
                    setAvailabilityStatus('emailAvailability', 'error', 'Não foi possível verificar o e-mail.');
                    return;
                }
                if (result.status === 'taken' || result.available === false) {
                    setAvailabilityStatus('emailAvailability', 'taken', 'E-mail já usado.');
                    return;
                }
                if (result.status === 'invalid') {
                    setAvailabilityStatus('emailAvailability', 'invalid', 'E-mail inválido.');
                    return;
                }
                setAvailabilityStatus('emailAvailability', 'available', 'E-mail disponível.');
            } catch (error) {
                if (requestId === emailAvailabilityRequestId) {
                    setAvailabilityStatus('emailAvailability', 'error', 'Não foi possível verificar o e-mail.');
                }
            }
        };

        nicknameInput?.addEventListener('input', () => {
            clearTimeout(nicknameTimer);
            nicknameAvailabilityRequestId += 1;
            const nickname = String(nicknameInput.value || '').trim();
            if (!nickname) {
                setAvailabilityStatus('nicknameAvailability', 'idle', '');
                return;
            }
            if (!isValidSignupNickname(nickname)) {
                setAvailabilityStatus('nicknameAvailability', 'invalid', 'Nickname impróprio. Use 3 a 20 letras, números, ponto, hífen ou sublinhado.');
                return;
            }
            setAvailabilityStatus('nicknameAvailability', 'checking', 'Verificando nickname...');
            nicknameTimer = setTimeout(checkNickname, AVAILABILITY_DEBOUNCE_MS);
        });
        nicknameInput?.addEventListener('blur', () => {
            clearTimeout(nicknameTimer);
            checkNickname();
        });

        emailInput?.addEventListener('input', () => {
            clearTimeout(emailTimer);
            emailAvailabilityRequestId += 1;
            const email = String(emailInput.value || '').trim();
            if (!email) {
                setAvailabilityStatus('emailAvailability', 'idle', '');
                return;
            }
            if (!isValidSignupEmail(email)) {
                setAvailabilityStatus('emailAvailability', 'invalid', 'E-mail inválido.');
                return;
            }
            setAvailabilityStatus('emailAvailability', 'checking', 'Verificando e-mail...');
            emailTimer = setTimeout(checkEmail, AVAILABILITY_DEBOUNCE_MS);
        });
        emailInput?.addEventListener('blur', () => {
            clearTimeout(emailTimer);
            checkEmail();
        });
    }

    function getPasswordStrength(password) {
        if (!password) {
            return { state: 'empty', label: 'Use pelo menos 8 caracteres' };
        }
        if (password.length < 8) {
            return { state: 'weak', label: 'Senha fraca — use pelo menos 8 caracteres' };
        }

        let score = 1;
        if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
        if (/\d/.test(password)) score += 1;
        if (/[^A-Za-z0-9]/.test(password)) score += 1;
        if (password.length >= 12) score += 1;

        if (score >= 4) {
            return { state: 'strong', label: 'Senha forte' };
        }
        if (score === 3) {
            return { state: 'medium', label: 'Senha média' };
        }
        return { state: 'weak', label: 'Senha válida, mas fraca' };
    }

function setupPasswordStrength() {
        const input = document.getElementById('password');
        const container = document.getElementById('passwordStrength');
        const label = document.getElementById('passwordStrengthLabel');
        if (!input || !container || !label) return;

        const update = () => {
            const strength = getPasswordStrength(input.value);
            container.dataset.strength = strength.state;
            label.textContent = strength.label;
        };

        input.addEventListener('input', update);
        update();
    }

function applyVisibilityToggleState(buttonEl, isVisible, showLabel, hideLabel) {
    if (!buttonEl) return;

    buttonEl.innerHTML = isVisible ? VISIBILITY_ICON_EYE_OFF : VISIBILITY_ICON_EYE;
    buttonEl.setAttribute('aria-pressed', String(isVisible));
    buttonEl.setAttribute('aria-label', isVisible ? hideLabel : showLabel);
    buttonEl.setAttribute('data-tooltip', isVisible ? hideLabel : showLabel);
}

function setupPasswordVisibilityToggles() {
    const pairs = [
        ['togglePassword', 'password'],
        ['toggleConfirmPassword', 'confirmPassword']
    ];

    pairs.forEach(([buttonId, inputId]) => {
        const buttonEl = document.getElementById(buttonId);
        const inputEl = document.getElementById(inputId);
        if (!buttonEl || !inputEl) return;

        const updateState = () => {
            const isVisible = inputEl.type === 'text';
            applyVisibilityToggleState(buttonEl, isVisible, 'Mostrar senha', 'Ocultar senha');
        };

        updateState();

        if (buttonEl.dataset.boundPasswordToggle === '1') return;
        buttonEl.dataset.boundPasswordToggle = '1';

        buttonEl.addEventListener('click', (e) => {
            e.preventDefault();
            inputEl.type = inputEl.type === 'password' ? 'text' : 'password';
            updateState();
        });
    });
}

document.addEventListener('DOMContentLoaded', function() {
    console.log('🔷 Página carregada');
    
    const signupForm = document.getElementById('signupForm');
    const verifyForm = document.getElementById('verifyForm');
    const openTermsModalLink = document.getElementById('openTermsModalLink');
    const termsModal = document.getElementById('termsModal');
    const closeTermsModalBtn = document.getElementById('closeTermsModal');
    const acceptTermsFromModalBtn = document.getElementById('acceptTermsFromModal');
    const termsAcceptedInput = document.getElementById('termsAccepted');
    
    if (!signupForm) {
        console.error('🔴 Formulário de signup não encontrado!');
        return;
    }
    
    console.log('🟢 Elementos encontrados, registrando eventos...');
    
    // Evento de submit do formulário
    signupForm.addEventListener('submit', async (e) => {
        console.log('📤 Formulário enviado');
        e.preventDefault();
        clearErrors();

        const firstName = document.getElementById('firstName').value.trim();
        const lastName = document.getElementById('lastName').value.trim();
        const nickname = document.getElementById('nickname').value.trim();
        const email = document.getElementById('email').value.trim();
        const birthDate = document.getElementById('birthDate').value.trim();
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        const termsAccepted = document.getElementById('termsAccepted')?.checked === true;

        console.log('📝 Dados:', {firstName, lastName, nickname, email, birthDate});

        if (!firstName || !lastName || !nickname || !email || !birthDate || !password || !confirmPassword) {
            document.getElementById('formError').textContent = 'Preencha todos os campos';
            console.warn('🔴 Campos vazios');
            return;
        }

        if (firstName.length < 2) {
            document.getElementById('firstNameError').textContent = 'Primeiro nome deve ter pelo menos 2 caracteras';
            return;
        }

        if (lastName.length < 2) {
            document.getElementById('lastNameError').textContent = 'Sobrenome deve ter pelo menos 2 caracteras';
            return;
        }

        if (!isValidSignupNickname(nickname)) {
            document.getElementById('nicknameError').textContent = 'Nickname impróprio. Use 3 a 20 letras, números, ponto, hífen ou sublinhado.';
            return;
        }

        if (!isValidSignupEmail(email)) {
            document.getElementById('emailError').textContent = 'E-mail inválido';
            return;
        }

        if (password.length < 8) {
            document.getElementById('passwordError').textContent = 'Senha deve ter no mínimo 8 caracteres';
            return;
        }

        if (password !== confirmPassword) {
            document.getElementById('confirmPasswordError').textContent = 'Senhas não conferem';
            return;
        }

        const age = calculateAgeFromIsoDate(birthDate);
        if (age < 18) {
            document.getElementById('birthDateError').textContent = 'Cadastro permitido apenas para maiores de 18 anos';
            return;
        }

        if (!termsAccepted) {
            document.getElementById('termsAcceptedError').textContent = 'Você precisa aceitar os termos para continuar';
            return;
        }

        console.log('📡 Enviando para servidor...');
        const result = await AuthAPI.register(firstName, lastName, nickname, email, birthDate, password, confirmPassword, termsAccepted);
        console.log('✅ Resposta do servidor:', result);

        if (result.success) {
            AuthAPI.setToken(result.token);
            userEmail = email;
            lastResendTime = Date.now();
            
            console.log('🎉 Usuário criado, mostrando modal');
            document.getElementById('verifyEmail').textContent = email;
            document.getElementById('signupForm').style.display = 'none';
            document.getElementById('verifyModal').style.display = 'flex';
            document.getElementById('verifyError').textContent = '';
            document.getElementById('verificationCode').value = '';
            
            startVerificationTimer();
        } else {
            document.getElementById('formError').textContent = result.message || 'Erro ao criar conta';
            console.error('❌ Erro:', result.message);
        }
    });

    // Evento de verificação de email
    if (verifyForm) {
        verifyForm.addEventListener('submit', async (e) => {
            console.log('✉️ Verificando email');
            e.preventDefault();
            
            const code = document.getElementById('verificationCode').value.trim();
            
            if (!code || code.length !== 6) {
                document.getElementById('verifyError').textContent = 'Insira um código válido com 6 dígitos';
                return;
            }
            
            console.log('📨 Enviando código:', code);
            const result = await AuthAPI.verifyEmail(userEmail, code);
            console.log('Resposta:', result);
            
            if (result.success) {
                clearVerificationTimer();
                window.location.href = 'profile.html';
            } else {
                document.getElementById('verifyError').textContent = result.message || 'Código inválido ou expirado';
                console.error('Erro:', result.message);
            }
        });
    }

    // Setup password visibility toggles
    setupPasswordVisibilityToggles();
    setupAvailabilityChecks();
    setupPasswordStrength();

    const openTermsModal = () => {
        if (!termsModal) return;
        termsModal.style.display = 'flex';
    };

    const closeTermsModal = () => {
        if (!termsModal) return;
        termsModal.style.display = 'none';
    };

    openTermsModalLink?.addEventListener('click', (event) => {
        event.preventDefault();
        openTermsModal();
    });

    closeTermsModalBtn?.addEventListener('click', () => {
        closeTermsModal();
    });

    acceptTermsFromModalBtn?.addEventListener('click', () => {
        if (termsAcceptedInput) termsAcceptedInput.checked = true;
        closeTermsModal();
    });

    termsModal?.addEventListener('click', (event) => {
        if (event.target === termsModal) {
            closeTermsModal();
        }
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && termsModal && termsModal.style.display === 'flex') {
            closeTermsModal();
        }
    });

    console.log('✅ Eventos registrados com sucesso');
});

function startVerificationTimer() {
    let timeLeft = 600;
    const timerElement = document.getElementById('verificationTimer');
    const resendBtn = document.getElementById('resendBtn');
    
    if (!timerElement || !resendBtn) {
        console.warn('Elementos de timer não encontrados');
        return;
    }

    updateTimerDisplay(timeLeft, timerElement);
    
    verificationTimer = setInterval(() => {
        timeLeft--;
        updateTimerDisplay(timeLeft, timerElement);
        
        if (timeLeft <= 0) {
            clearVerificationTimer();
            resendBtn.disabled = false;
            timerElement.textContent = 'Código expirado';
        }
    }, 1000);
}

function updateTimerDisplay(seconds, element) {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    element.textContent = `${minutes}:${secs < 10 ? '0' : ''}${secs}`;
}

function clearVerificationTimer() {
    if (verificationTimer) {
        clearInterval(verificationTimer);
        verificationTimer = null;
    }
}

function clearErrors() {
    const errorElements = document.querySelectorAll('.error-message');
    errorElements.forEach(el => {
        el.textContent = '';
    });
}

function resendVerificationCode() {
    const now = Date.now();
    const resendBtn = document.getElementById('resendBtn');
    const verifyError = document.getElementById('verifyError');

    if (!userEmail) {
        if (verifyError) verifyError.textContent = 'E-mail não encontrado para reenviar o código.';
        return;
    }

    if (resendInFlight) return;

    const timeSinceLastResend = now - lastResendTime;
    if (timeSinceLastResend < RESEND_COOLDOWN) {
        const secondsLeft = Math.ceil((RESEND_COOLDOWN - timeSinceLastResend) / 1000);
        if (verifyError) verifyError.textContent = `Aguarde ${secondsLeft}s antes de reenviar`;
        return;
    }

    if (resendBtn) {
        resendBtn.disabled = true;
        resendBtn.style.opacity = '0.65';
        resendBtn.textContent = 'Reenviando...';
    }
    resendInFlight = true;
    if (verifyError) {
        verifyError.textContent = 'Enviando novo código...';
        verifyError.style.color = '#fbbf24';
    }

    console.log('📨 Reenviando código para:', userEmail);

    AuthAPI.resendVerification(userEmail)
        .then(result => {
            if (result.success) {
                lastResendTime = Date.now();
                if (verifyError) {
                    verifyError.textContent = 'Código reenviado com sucesso!';
                    verifyError.style.color = '#22c55e';
                }
                startResendCooldown(resendBtn);
            } else {
                if (verifyError) {
                    verifyError.textContent = result.message || 'Erro ao reenviar código';
                    verifyError.style.color = '#ef4444';
                }
                if (resendBtn) {
                    resendBtn.disabled = false;
                    resendBtn.style.opacity = '1';
                    resendBtn.textContent = 'Reenviar Código';
                }
            }
        })
        .catch(error => {
            console.error('Erro ao reenviar verificação:', error);
            if (verifyError) {
                verifyError.textContent = 'Erro ao reenviar código';
                verifyError.style.color = '#ef4444';
            }
            if (resendBtn) {
                resendBtn.disabled = false;
                resendBtn.style.opacity = '1';
                resendBtn.textContent = 'Reenviar Código';
            }
        })
        .finally(() => {
            resendInFlight = false;
        });
}

function startResendCooldown(button) {
    if (!button) return;

    clearInterval(resendCooldownTimer);
    let secondsLeft = Math.ceil(RESEND_COOLDOWN / 1000);

    const updateLabel = () => {
        button.disabled = true;
        button.style.opacity = '0.65';
        button.textContent = `Reenviar em ${secondsLeft}s`;
    };

    updateLabel();
    resendCooldownTimer = setInterval(() => {
        secondsLeft -= 1;
        if (secondsLeft <= 0) {
            clearInterval(resendCooldownTimer);
            resendCooldownTimer = null;
            button.disabled = false;
            button.style.opacity = '1';
            button.textContent = 'Reenviar Código';
            return;
        }
        updateLabel();
    }, 1000);
}
