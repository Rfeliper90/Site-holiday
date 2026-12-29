<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Downloads - HOLIDAY Guild</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Outfit:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="styles-premium.css?v=20261229-mobile-nav-1">
    <link rel="stylesheet" href="downloads-colors.css?v=20261229-download-description-modal-3">
</head>
<body>
    <div class="animated-background">
        <div class="smoke-particle smoke-particle-1"></div>
        <div class="smoke-particle smoke-particle-2"></div>
        <div class="smoke-particle smoke-particle-3"></div>
        <div class="smoke-particle smoke-particle-4"></div>
        <div class="smoke-particle smoke-particle-5"></div>
        
        <div class="light-flicker light-1"></div>
        <div class="light-flicker light-2"></div>
        <div class="light-flicker light-3"></div>
        
        <div class="cloud cloud-bg-1"></div>
        <div class="cloud cloud-bg-2"></div>
        <div class="cloud cloud-bg-3"></div>
        <div class="star star-bg-1"></div>
        <div class="star star-bg-2"></div>
        <div class="star star-bg-3"></div>
        <div class="star star-bg-4"></div>
        <div class="star star-bg-5"></div>
    </div>
    <header>
        <div class="container">
            <div class="header-content">
                <h1>GUILD HOLIDAY</h1>
                <h2 style="color: white; font-size: 28px; margin: 10px 0 5px 0; font-weight: 600; animation: fadeInUp 1s ease-out 0.2s both;">Downloads</h2>
            </div>
        </div>
    </header>

    <nav class="navbar">
        <div class="container navbar-container">
            <div class="nav-links">
                <a href="index.html" class="nav-link">In&iacute;cio</a>
                <a href="dicas.html" class="nav-link">Comandos & Dicas</a>
                <a href="lag.html" class="nav-link">Customiza&ccedil;&atilde;o</a>
                <a href="downloads.html" class="nav-link active">Downloads</a>
                <a href="members.html" class="nav-link" style="display: none;">Membros</a>
                <a href="profile.html" class="nav-link" style="display: none;">Perfil</a>
            </div>
            <div class="navbar-buttons">
                <a href="https://chat.whatsapp.com/EDqaY8udJmFCTVCTex3b5p" class="btn-navbar btn-whatsapp icon-btn tooltip-theme" target="_blank" aria-label="WhatsApp" data-tooltip="WhatsApp">
                    <img src="/imagens/wp.png" alt="WhatsApp" class="navbar-icon" width="16" height="16">
                </a>
                <a href="https://discord.gg/KEc4ZdR3" class="btn-navbar btn-discord icon-btn tooltip-theme" target="_blank" aria-label="Discord" data-tooltip="Discord">
                    <img src="/imagens/Discord.png" alt="Discord" class="navbar-icon" width="16" height="16">
                </a>
                <button id="notificationBell" class="btn-navbar btn-notifications icon-btn tooltip-theme" style="position: relative; display: none;" aria-label="Notifica&ccedil;&otilde;es" data-tooltip="Notifica&ccedil;&otilde;es">
                    <img src="/imagens/Sino.png" alt="Notifica&ccedil;&otilde;es" class="navbar-icon" width="16" height="16">
                    <span id="notificationBadge" class="notification-badge" style="display: none;"></span>
                </button>
                <a href="login.html" class="btn-navbar btn-login icon-btn tooltip-theme" aria-label="Login" data-tooltip="Login">
                    <img src="/imagens/login.png" alt="Login" class="navbar-icon" width="16" height="16">
                </a>
                <button id="profileCardBtn" class="btn-navbar icon-btn tooltip-theme" style="display: none; position: relative;" aria-label="Perfil" data-tooltip="Perfil">
                    <img id="profileCardAvatar" src="/imagens/logo.png" alt="Perfil" class="navbar-icon" width="20" height="20" style="border-radius: 50%; border: 2px solid #EC4899;">
                </button>
                <button id="logoutBtn" class="btn-navbar btn-logout icon-btn tooltip-theme" style="display: none;" aria-label="Sair" data-tooltip="Sair">
                    <img src="/imagens/Sair.png" alt="Sair" class="navbar-icon" width="16" height="16">
                </button>
            </div>
        </div>
    </nav>

    <main class="container">
        <section class="content-section">
            <p style="text-align: center; color: white; animation: fadeInUp 1s ease-out 0.4s both;">Aqui você pode compartilhar programas ou encontrar algum programa útil para você</p>
            
            <!-- Seção de busca e filtro -->
            <div style="margin: 30px auto 0; display: flex; gap: 20px; flex-wrap: wrap; align-items: center; justify-content: center; max-width: 1000px;">
                <div style="flex: 1; min-width: 250px; text-align: center;">
                    <label style="color: white;">Buscar: <input type="text" id="searchInput" placeholder="Digite para filtrar..." style="padding: 8px; width: 100%; max-width: 300px; border-radius: 5px; border: 1px solid #EC4899; background: rgba(0, 0, 0, 0.3); color: white;"></label>
                </div>
                <div style="display: flex; gap: 10px; align-items: center;">
                    <span style="color: #AAA; font-size: 0.9em;">Ordenar por:</span>
                    <select id="sortSelect" class="downloads-filter-select" style="padding: 10px 14px; background: rgba(107, 70, 193, 0.6); border: 2px solid #A78BFA; color: #FFFFFF; border-radius: 6px; cursor: pointer; font-weight: 600; transition: all 0.3s; font-size: 0.95em;">
                        <optgroup label="Temporalidade">
                            <option value="date-desc">Mais Recentes</option>
                            <option value="date-asc">Mais Antigos</option>
                        </optgroup>
                        <optgroup label="Relevância">
                            <option value="likes">Mais Populares (Likes)</option>
                            <option value="favorites">Meus Preferidos</option>
                        </optgroup>
                        <optgroup label="Alfabético">
                            <option value="name">Nome (A-Z)</option>
                            <option value="name-desc">Nome (Z-A)</option>
                        </optgroup>
                    </select>
                </div>
                <div style="display: flex; gap: 10px; align-items: center;">
                    <label for="categorySelect" style="color: #AAA; font-size: 0.9em;">Categoria:</label>
                    <select id="categorySelect" class="downloads-filter-select" style="max-width: calc(100vw - 120px); padding: 10px 14px; background: rgba(107, 70, 193, 0.6); border: 2px solid #A78BFA; color: #FFFFFF; border-radius: 6px; cursor: pointer; font-weight: 600; transition: all 0.3s; font-size: 0.95em;">
                        <option value="all">Todas as categorias</option>
                    </select>
                </div>
                <div style="display: flex; flex-direction: column; align-items: stretch; gap: 8px;">
                    <button id="btnPostDownload" type="button" style="display: none; padding: 10px 16px; background: linear-gradient(135deg, #EC4899, #6B46C1); color: white; border: none; border-radius: 6px; cursor: pointer; font-weight: 600; transition: all 0.3s;">Postar Download</button>
                    <div id="postDownloadBlockedReason" class="post-download-blocked-note" style="display: none;">
                        <span id="postDownloadBlockedReasonText"></span>
                        <button id="openProfileAccountSettingsBtn" type="button" class="post-download-blocked-action">Abrir Configurações da Conta</button>
                    </div>
                </div>
            </div>

            <!-- Seção de Postagens Suspensas -->
            <div id="suspendedSection" style="display: none; margin: 30px 0; padding: 20px; background: rgba(236, 72, 153, 0.1); border: 1px solid rgba(236, 72, 153, 0.3); border-radius: 8px;">
                <h2 style="margin-top: 0; color: #EC4899;">Suas postagens foram suspensas</h2>
                <p style="color: #AAA; margin: 10px 0;">Suas postagens abaixo foram suspensas pela moderação. Você pode editá-las e enviá-las para revisão. Leia o motivo antes de fazer alterações.</p>
                <div id="suspendedPostsUserList" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(350px, 1fr)); gap: 15px; margin-top: 15px;"></div>
            </div>

            <!-- Container para downloads/postagens -->
            <div id="downloads" class="downloads-grid"></div>
            <div id="downloadsPagination" style="display: none; margin-top: 18px; gap: 8px; flex-wrap: wrap; justify-content: center; align-items: center;"></div>
            <div id="notFound" style="text-align: center; color: #999; display: none; padding: 40px; font-size: 18px;">Nenhum download encontrado</div>
            <div id="loadingSpinner" style="text-align: center; color: #EC4899; padding: 40px; font-size: 18px;">Carregando...</div>

        </section>
    </main>

    <!-- Modal de postar download -->
    <div id="postDownloadModal" class="modal" style="display: none; position: fixed; inset: 0; z-index: 10001; background: rgba(0, 0, 0, 0.78); align-items: center; justify-content: center; padding: 20px;">
        <div id="postDownloadSection" style="width: 100%; max-width: 700px; max-height: 90vh; overflow-y: auto; background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%); border: 2px solid #EC4899; border-radius: 12px; padding: 30px; box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5);">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                <h3 style="margin: 0; color: white;">Postar Download</h3>
                <button id="closeBtnPostForm" type="button" style="background: none; border: none; color: #EC4899; font-size: 24px; cursor: pointer; font-weight: bold;">&times;</button>
            </div>
            <form id="postDownloadForm" style="display: flex; flex-direction: column; gap: 15px;">
                <div>
                    <label style="display: block; margin-bottom: 5px; font-weight: 600; color: white;">Nome do Download *</label>
                    <input type="text" id="downloadName" required style="width: 100%; padding: 10px; border: 1px solid #EC4899; border-radius: 5px; box-sizing: border-box; background: rgba(0,0,0,0.3); color: white;">
                </div>
                <div>
                    <label style="display: block; margin-bottom: 5px; font-weight: 600; color: white;">Descri&ccedil;&atilde;o</label>
                    <textarea id="downloadDesc" placeholder="Descreva o download..." style="width: 100%; padding: 10px; border: 1px solid #EC4899; border-radius: 5px; min-height: 80px; box-sizing: border-box; background: rgba(0,0,0,0.3); color: white;"></textarea>
                </div>
                <div class="post-advanced-options-wrap">
                    <button
                        type="button"
                        id="postAdvancedOptionsToggle"
                        class="post-advanced-toggle"
                        aria-expanded="false"
                        aria-controls="postAdvancedOptionsContent"
                    >
                        <span class="post-advanced-toggle-text">Mostrar op&ccedil;&otilde;es avan&ccedil;adas</span>
                        <span class="post-advanced-arrow" aria-hidden="true">&#9662;</span>
                    </button>
                    <div id="postAdvancedOptionsContent" class="post-advanced-content" hidden>
                        <div id="downloadMembersOptionBox" class="post-advanced-option-box" style="padding: 10px; border: 1px solid rgba(236, 72, 153, 0.45); border-radius: 8px; background: rgba(0,0,0,0.2);">
                            <label style="display: flex; gap: 8px; align-items: center; color: #FBCFE8; font-weight: 600; cursor: pointer;">
                                <input type="checkbox" id="downloadMembersOnly" class="themed-checkbox">
                                Mostrar postagem apenas para membros
                            </label>
                            <small style="display: block; margin-top: 6px; color: rgba(255,255,255,0.65);">Desmarcado por padr&atilde;o. Quando marcado, quem n&atilde;o estiver logado ver&aacute; a postagem bloqueada.</small>
                        </div>
                        <div id="downloadAdultOptionBox" class="post-advanced-option-box" style="padding: 10px; border: 1px solid rgba(236, 72, 153, 0.45); border-radius: 8px; background: rgba(0,0,0,0.2);">
                            <label style="display: flex; gap: 8px; align-items: center; color: #FBCFE8; font-weight: 600; cursor: pointer;">
                                <input type="checkbox" id="downloadIsAdult" class="themed-checkbox">
                                Esta postagem &eacute; para maiores de 18 anos?
                            </label>
                            <small style="display: block; margin-top: 6px; color: rgba(255,255,255,0.65);">Desmarcado por padr&atilde;o. Conte&uacute;do +18 s&oacute; ser&aacute; exibido para contas 18+ com op&ccedil;&atilde;o ativada.</small>
                            <small style="display: block; margin-top: 6px; color: rgba(251, 191, 36, 0.95);">Qualquer conte&uacute;do +18, expl&iacute;cito ou n&atilde;o, deve ser marcado nessa op&ccedil;&atilde;o. Se n&atilde;o marcar, haver&aacute; consequ&ecirc;ncias e puni&ccedil;&otilde;es.</small>
                        </div>
                    </div>
                </div>
                <div id="linksContainer">
                    <div class="download-link-row">
                        <div class="download-link-grid">
                            <div class="download-link-field">
                                <label class="downloadLinkLabel" style="display: block; margin-bottom: 5px; font-weight: 600; color: white;">Link *</label>
                                <input type="url" class="downloadLink" placeholder="https://..." style="width: 100%; padding: 10px; border: 1px solid #EC4899; border-radius: 5px; box-sizing: border-box; background: rgba(0,0,0,0.3); color: white;">
                            </div>
                            <div id="formatHelpWrapper" class="download-format-field">
                                <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 5px;">
                                    <label style="display: block; margin-bottom: 0; font-weight: 600; color: white;">Formato</label>
                                    <button
                                        id="formatHelpToggle"
                                        class="format-help-toggle"
                                        type="button"
                                        aria-label="Como funciona Auto detectar"
                                        data-tooltip="Como funciona Auto detectar"
                                    >?</button>
                                </div>
                                <div id="formatHelpTooltip" class="format-help-tooltip">
                                    <strong style="color: #F472B6;">Auto (detectar)</strong> tenta identificar o formato pela extens&atilde;o do link
                                    (ex: <span style="color: #A78BFA;">.apk, .exe, .zip, .jpg, .png, .pdf</span>).
                                    <br><br>
                                    Se o link for de p&aacute;gina/intermedi&aacute;rio (Drive, encurtador, Mediafire, etc.), selecione o formato manualmente.
                                </div>
                                <select class="downloadLinkFormat" style="width: 100%; padding: 10px; border: 1px solid #EC4899; border-radius: 5px; box-sizing: border-box; background: rgba(0,0,0,0.3); color: white;">
                                    <option value="auto">Auto (detectar)</option>
                                    <option value="apk">APK (.apk)</option>
                                    <option value="exe">EXE (.exe)</option>
                                    <option value="msi">MSI (.msi)</option>
                                    <option value="zip">ZIP (.zip)</option>
                                    <option value="rar">RAR (.rar)</option>
                                    <option value="7z">7Z (.7z)</option>
                                    <option value="pdf">PDF (.pdf)</option>
                                    <option value="doc">Documentos (DOC, ODT, RTF)</option>
                                    <option value="xls">Planilhas (XLS, ODS)</option>
                                    <option value="ppt">Apresenta&ccedil;&otilde;es (PPT, ODP)</option>
                                    <option value="txt">Texto (TXT, MD)</option>
                                    <option value="jpg">JPG/JPEG (.jpg, .jpeg)</option>
                                    <option value="png">PNG (.png)</option>
                                    <option value="gif">GIF (.gif)</option>
                                    <option value="webp">WEBP (.webp)</option>
                                    <option value="svg">SVG (.svg)</option>
                                    <option value="mp3">MP3 (.mp3)</option>
                                    <option value="mp4">MP4 (.mp4)</option>
                                    <option value="iso">ISO (.iso)</option>
                                    <option value="data">Dados/configura&ccedil;&atilde;o (XML, DT, JSON, CSV...)</option>
                                    <option value="image">Outras imagens (BMP, TIFF, HEIC, AVIF...)</option>
                                    <option value="audio">Outros &aacute;udios (WAV, FLAC, OGG, M4A...)</option>
                                    <option value="video">Outros v&iacute;deos (WEBM, MOV, AVI, MKV...)</option>
                                    <option value="archive">Outros compactados (TAR, GZ, BZ2, XZ...)</option>
                                    <option value="ebook">E-books (EPUB, MOBI, AZW...)</option>
                                    <option value="font">Fontes (TTF, OTF, WOFF...)</option>
                                    <option value="model">Modelos 3D (OBJ, STL, FBX, GLTF...)</option>
                                    <option value="software">Software</option>
                                    <option value="site">Site/Link</option>
                                    <option value="outro">Outro</option>
                                </select>
                            </div>
                            <button type="button" id="btnAddLink" class="download-link-action-btn" style="padding: 8px 16px; background: #6B46C1; color: white; border: none; border-radius: 5px; cursor: pointer; font-weight: 600;">+ Link</button>
                        </div>

                        <div class="download-upload-row">
                            <div class="download-mode-toggles">
                                <label style="display: inline-flex; align-items: center; gap: 8px; color: rgba(255,255,255,0.85); font-weight: 700; cursor: pointer;">
                                    <input type="checkbox" class="downloadUseLink themed-checkbox" checked>
                                    Usar link (URL)
                                </label>
                                <label style="display: inline-flex; align-items: center; gap: 8px; color: rgba(255,255,255,0.85); font-weight: 700; cursor: pointer;">
                                    <input type="checkbox" class="downloadUseFile themed-checkbox">
                                    Enviar arquivo
                                </label>
                            </div>
                            <small style="color: rgba(255,255,255,0.65); font-weight: 600;">Arquivo at&eacute; 500MB</small>
                        </div>

                        <div class="download-file-picker" hidden>
                            <input type="file" class="downloadFile" accept=".apk,.exe,.msi,.zip,.rar,.7z,.war,.pdf,.doc,.docx,.odt,.rtf,.xls,.xlsx,.ods,.ppt,.pptx,.odp,.txt,.md,.jpg,.jpeg,.png,.gif,.webp,.svg,.bmp,.tif,.tiff,.heic,.heif,.avif,.ico,.mp3,.wav,.flac,.ogg,.opus,.m4a,.aac,.mp4,.webm,.mov,.avi,.mkv,.wmv,.flv,.m4v,.iso,.tar,.gz,.tgz,.bz2,.xz,.zst,.cab,.xml,.dt,.json,.jsonl,.csv,.tsv,.yaml,.yml,.toml,.ini,.cfg,.conf,.log,.dat,.sql,.db,.sqlite,.sqlite3,.epub,.mobi,.azw,.azw3,.ttf,.otf,.woff,.woff2,.eot,.obj,.stl,.fbx,.blend,.gltf,.glb,application/vnd.android.package-archive,application/x-msdownload,application/x-msdos-program,application/x-dosexec,application/x-msi,application/octet-stream,application/zip,application/x-zip-compressed,application/vnd.rar,application/x-rar-compressed,application/x-7z-compressed,application/pdf,text/plain,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation,image/jpeg,image/png,image/gif,image/webp,image/svg+xml,audio/mpeg,video/mp4,application/x-iso9660-image" style="display:none;">
                            <button type="button" class="download-file-btn">Escolher arquivo</button>
                            <span class="download-file-name downloadFileName">Nenhum arquivo escolhido</span>
                            <small class="download-file-hint">M&aacute;x.: 500MB</small>
                        </div>
                    </div>
                </div>
                <div id="postLinksLimitHint" class="post-links-limit-hint" role="status" aria-live="polite" hidden>
                    M&aacute;ximo de 3 links por postagem.
                </div>
                <div id="downloadUploadProgressPanel" role="status" aria-live="polite" style="display: none; margin-top: 8px; padding: 10px; border: 1px dashed rgba(236, 72, 153, 0.65); border-radius: 10px; background: rgba(0, 0, 0, 0.2); color: white;">
                    <div style="display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 6px;">
                        <strong id="downloadUploadProgressTitle">Enviando arquivo</strong>
                        <strong id="downloadUploadProgressPercent" data-upload-progress-percent style="color: #F9A8D4;">0%</strong>
                    </div>
                    <p id="downloadUploadProgressStatus" data-upload-progress-status style="margin: 0 0 10px; color: #E9D5FF;">Preparando o envio...</p>
                    <div id="downloadUploadProgressTrack" data-upload-progress-track role="progressbar" aria-label="Progresso do envio" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" style="height: 10px; overflow: hidden; border: 1px solid rgba(236, 72, 153, 0.65); border-radius: 999px; background: rgba(0, 0, 0, 0.4);">
                        <div id="downloadUploadProgressFill" data-upload-progress-fill style="width: 0%; height: 100%; border-radius: inherit; background: linear-gradient(90deg, #EC4899, #8B5CF6); transition: width 180ms ease;"></div>
                    </div>
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:7px;">
                        <div id="downloadUploadProgressDetails" data-upload-progress-details style="color: rgba(255,255,255,0.72); font-size: 12px;">Preparando arquivo...</div>
                        <button id="cancelDownloadUpload" type="button" hidden style="padding:4px 8px;border:1px solid rgba(236,72,153,.35);border-radius:5px;background:rgba(0,0,0,.15);color:rgba(255,255,255,.75);font-size:11px;font-weight:600;line-height:1.2;cursor:pointer;">Cancelar envio</button>
                    </div>
                </div>
                <button type="submit" style="width: 100%; padding: 12px; background: linear-gradient(135deg, #EC4899, #6B46C1); color: white; border: none; border-radius: 5px; cursor: pointer; font-weight: 600; margin-top: 10px;">Postar Download</button>
                <div id="postErrorMessage" style="color: #EF4444; display: none; text-align: center;"></div>
            </form>
        </div>
    </div>

    <!-- Modal de perfil do autor com conquistas de postagem -->
    <div id="authorProfileModal" class="modal" style="display: none;">
        <div class="modal-content" style="max-width: 500px;">
            <div class="modal-header">
                <h3>Perfil do Autor</h3>
                <button class="close-modal" id="closeAuthorProfileModal">&times;</button>
            </div>
            <div id="authorProfileContent" style="padding: 30px;">
                <div style="text-align: center; margin-bottom: 20px;">
                    <img id="authorAvatar" src="" alt="Avatar" style="width: 100px; height: 100px; border-radius: 50%; margin-bottom: 15px; border: 3px solid #EC4899; object-fit: cover;">
                    <h3 id="authorName" style="margin: 10px 0;"></h3>
                    <p id="authorNickname" style="color: #999; margin-bottom: 15px;">@username</p>
                </div>

                <div style="background: rgba(236, 72, 153, 0.1); padding: 15px; border-radius: 8px; margin-bottom: 20px;">
                    <h4 style="color: #EC4899; margin-top: 0;">Conquistas de Postagens</h4>
                    <div id="authorPostageRank" style="display: flex; align-items: center; gap: 12px; margin-bottom: 15px;">
                        <div id="postageRankIcon" style="font-size: 40px;"></div>
                        <div>
                            <h5 id="postageRankName" style="margin: 0; color: #EC4899;"></h5>
                            <p id="postageRankDesc" style="margin: 5px 0 0 0; font-size: 12px; color: #999;"></p>
                        </div>
                    </div>
                    <div style="background: rgba(0, 0, 0, 0.3); padding: 10px; border-radius: 5px;">
                        <p style="margin: 0; font-size: 12px;"><strong id="authorPostageCount">0</strong> postagens</p>
                        <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; margin-top: 10px; font-size: 12px;">
                            <div style="text-align: center; padding: 8px; background: rgba(236, 72, 153, 0.2); border-radius: 5px;">
                                <div style="color: #EC4899;"><strong id="authorTotalLikes">0</strong></div>
                                <div style="color: #999;">Likes</div>
                            </div>
                            <div style="text-align: center; padding: 8px; background: rgba(236, 72, 153, 0.2); border-radius: 5px;">
                                <div style="color: #EC4899;"><strong id="authorTotalHearts">0</strong></div>
                                <div style="color: #999;">Cora&ccedil;&otilde;es</div>
                            </div>
                            <div style="text-align: center; padding: 8px; background: rgba(236, 72, 153, 0.2); border-radius: 5px;">
                                <div style="color: #EC4899;"><strong id="authorTotalFavorites">0</strong></div>
                                <div style="color: #999;">Favoritos</div>
                            </div>
                        </div>
                        <div style="margin-top: 10px; padding: 8px; background: rgba(107, 70, 193, 0.2); border-radius: 5px;">
                            <div style="font-size: 11px; color: #999;">Próxima conquista:</div>
                            <div style="color: #A78BFA; font-weight: 600;" id="authorNextRank">Mais <strong id="nextRankDiff">0</strong> postagens</div>
                        </div>
                    </div>
                </div>

                <button id="btnVisitProfile" onclick="goToAuthorProfile()" style="width: 100%; padding: 12px; background: linear-gradient(135deg, #EC4899, #6B46C1); color: white; border: none; border-radius: 5px; cursor: pointer; font-weight: 600; margin-top: 15px;">Ver Perfil Completo</button>
            </div>
        </div>
    </div>

    <!-- Modal de confirmação personalizado (tema do site) -->
    <div id="confirmModal" class="modal" style="display: none; position: fixed; inset: 0; z-index: 11000; background: rgba(0,0,0,0.7); align-items: center; justify-content: center;">
        <div class="modal-content" style="width: 100%; max-width: 460px; background: linear-gradient(135deg, #0f1220 0%, #1a1930 100%); border: 2px solid rgba(167,139,250,0.18); border-radius: 12px; padding: 22px; box-shadow: 0 20px 60px rgba(0,0,0,0.6); color: #E6E6FA;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 12px;">
                <h3 id="confirmModalTitle" style="margin:0; font-size:18px; color:#FFF;">Confirmar ação</h3>
                <button id="confirmModalClose" style="background:none; border:none; color:#EC4899; font-size:20px; cursor:pointer;">&times;</button>
            </div>
            <p id="confirmModalMessage" style="color: #CFCFFD; margin-bottom: 18px; line-height:1.4;">Tem certeza?</p>
            <div style="display:flex; justify-content:flex-end; gap:10px;">
                <button id="confirmCancelBtn" type="button" style="padding:8px 14px; background: transparent; border: 1px solid rgba(255,255,255,0.06); color:#CFCFFD; border-radius:8px; cursor:pointer;">Cancelar</button>
                <on id="confirmOkBtn" type="button" style="padding:8px 14px; background: linear-gradient(135deg,#6B46C1,#EC4899); border:none; color:white; border-radius:8px; cursor:pointer; font-weight:700;">Confirmar</button>
            </div>
        </div>
    </div>

    <footer>
        <div class="container">
            <p>&copy; 2025 HOLIDAY Guild. Todos os direitos reservados.</p>
            <p>Grupo Guild Holiday criado em 2014</p>
        </div>
    </footer>

    <dialog id="downloadDescriptionDialog" class="download-description-dialog" aria-labelledby="downloadDescriptionDialogTitle">
        <div class="download-description-dialog-header">
            <div>
                <h2 id="downloadDescriptionDialogTitle">Descrição</h2>
                <p id="downloadDescriptionDialogSubtitle" class="download-description-dialog-subtitle"></p>
            </div>
            <button type="button" class="download-description-dialog-close" aria-label="Fechar descrição">&times;</button>
        </div>
        <div id="downloadDescriptionDialogContent" class="download-description-dialog-content"></div>
    </dialog>

    <script src="site-config.js"></script>
    <script src="auth-api.js?v=20261229-download-upload-endpoint-fix-1"></script>
    <script src="auth-manager.js"></script>
    <script src="navigation.js?v=20261114-navbar-icons-1"></script>
    <script src="downloads.js?v=20261229-download-description-modal-3"></script>
</body>
</html>







