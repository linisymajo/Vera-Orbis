import { renderRoadmap } from '../components/roadmap.js'
import { renderMaterials } from '../components/materials.js'
import { renderClassMaterials } from '../components/classMaterials.js'
import { renderFeedback } from '../components/feedback.js'
import { renderChallenges } from '../components/challenges.js'
import { renderExercises } from '../components/exercises.js'
import { renderInbox } from '../components/inbox.js'
import { renderCalendar } from '../components/calendar.js'
import { renderPackages } from '../components/packages.js'
import { renderCulture } from '../components/culture.js'
import { renderAcademicReport } from '../components/academicReport.js'
import { renderSettings } from '../components/settings.js'
import { renderPassportBook } from '../components/passportBook.js'
import {
  SUPPORTED_INTERFACE_LANGUAGES,
  DEFAULT_INTERFACE_LANGUAGE,
  normalizeInterfaceLanguage,
  getTargetActionLabels,
  t
} from '../lib/i18n.js'

const VO_LOGO = '/logo/Logo%20Vera%20Orbis%20recoloreado.png'
const VERA_VOICE_AVATAR = '/assets/Vera.png'
const VERA_VOICE_URL = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_VERA_VOICE_URL) || 'http://localhost:3000/'

function getEffectiveVoiceUrl() {
  if (typeof window !== 'undefined') {
    try {
      const custom =
        window.__VERA_VOICE_URL__ ||
        window.localStorage?.getItem('VITE_VERA_VOICE_URL')
      if (custom && typeof custom === 'string' && custom.trim()) {
        return custom.trim()
      }
    } catch {}
    if (
      window.location?.protocol === 'https:' &&
      (!VERA_VOICE_URL ||
        VERA_VOICE_URL.includes('localhost') ||
        VERA_VOICE_URL.includes('127.0.0.1') ||
        VERA_VOICE_URL.startsWith('http://'))
    ) {
      return 'https://vera-orbis.onrender.com/'
    }
  }
  return VERA_VOICE_URL
}

export function renderPlatform(
  student,
  materials = [],
  feedback = [],
  challenges = [],
  submissions = [],
  exercises = [],
  classes = [],
  attendance = [],
  packages = [],
  payments = [],
  culture = [],
  messages = []
) {
  const voiceUrl = getEffectiveVoiceUrl()
  const uiLang = normalizeInterfaceLanguage(
    student?.interfaceLanguage ||
    student?.interface_language ||
    (typeof window !== 'undefined' ? window.localStorage?.getItem('vo_interface_language') : null) ||
    (typeof window === 'undefined' ? 'en' : 'es')
  )
  const actionLabels = getTargetActionLabels(student?.language)
  const currentLangObj =
    SUPPORTED_INTERFACE_LANGUAGES.find((l) => l.code === uiLang) ||
    SUPPORTED_INTERFACE_LANGUAGES[0]
  const unreadMessagesCount = Array.isArray(messages) ? messages.filter((m) => !m.is_read && m.sender_id !== student?.id).length : 0

  return `
    <div class="platform-page">

      <!-- =====================================================
           NAVBAR
      ====================================================== -->

      <header class="platform-navbar platform-header-container">

        <div class="platform-topbar">
          <a href="/" class="platform-logo" aria-label="Vera Orbis Home">
            <img
              src="${VO_LOGO}"
              alt="Vera Orbis"
            >
          </a>

          <div class="student-profile-actions">

            <!-- INTERFACE LANGUAGE SWITCHER -->
            <div class="interface-lang-selector" id="interface-lang-dropdown">
              <button
                type="button"
                class="interface-lang-btn"
                id="interface-lang-toggle"
                aria-label="${t('interfaceLangSelect', uiLang)}"
                title="${t('interfaceLangSelect', uiLang)}"
                aria-expanded="false"
                aria-haspopup="true"
              >
                <span class="lang-flag">${currentLangObj.flag}</span>
                <span class="lang-code">${uiLang.toUpperCase()}</span>
                <span class="lang-arrow">▾</span>
              </button>
              <div class="interface-lang-menu" id="interface-lang-menu" hidden>
                ${SUPPORTED_INTERFACE_LANGUAGES.map((item) => `
                  <button
                    type="button"
                    class="interface-lang-option ${item.code === uiLang ? 'is-active' : ''}"
                    data-set-interface-lang="${item.code}"
                    role="menuitem"
                  >
                    <span class="lang-flag">${item.flag}</span>
                    <span>${item.label}</span>
                    ${item.code === uiLang ? '<span class="lang-check">✓</span>' : ''}
                  </button>
                `).join('')}
              </div>
            </div>

            <div
              class="student-profile"
              tabindex="0"
              role="region"
              aria-label="Perfil de estudiante"
            >
              <span class="profile-avatar">
                <img
                  src="${VO_LOGO}"
                  alt="Vera Orbis"
                >
              </span>

              <span class="student-profile-name">
                ${student.name}
              </span>
            </div>

            <button
              type="button"
              id="student-logout-button"
              class="platform-logout-btn"
              aria-label="${t('signOut', uiLang)}"
              title="${t('signOut', uiLang)}"
            >
              ${t('signOut', uiLang)}
            </button>
          </div>
        </div>

        <div class="platform-nav-dock-wrapper">
          <nav class="platform-nav platform-nav-dock" aria-label="Navegación principal">

            <a
              href="#home"
              class="active"
              data-platform-view="home"
            >
              ${t('home', uiLang)}
            </a>

            <a href="#exercises" data-platform-view="exercises">
              ${t('exercises', uiLang)}
            </a>

            <a href="#calendar" data-platform-view="calendar">
              ${t('calendar', uiLang)}
            </a>

            <a
              href="#journey"
              data-platform-view="journey"
            >
              ${actionLabels.journey}
            </a>

            <a
              href="#materials"
              class="platform-nav-card"
              data-platform-view="materials"
            >
              ${actionLabels.materials}
            </a>

            <a href="#inbox" data-platform-view="inbox" class="platform-nav-inbox">
              ${t('inbox', uiLang)}${unreadMessagesCount > 0 ? ` <span class="nav-unread-badge">${unreadMessagesCount}</span>` : ''}
            </a>

            <a href="#notifications" data-platform-view="notifications">${t('notifications', uiLang)} <span data-academic-unread class="academic-unread-badge" hidden></span></a>

            <details class="platform-nav-more"><summary>${t('moreMenu', uiLang)}</summary><div>
            <a href="/digital/change/?aula=1">Vera Change</a>
            <a href="#learning-plans" data-platform-view="learning-plans">${t('learningPlan', uiLang)}</a>
            <a href="#finals" data-platform-view="finals">${t('finalAssessments', uiLang)}</a>
            <a
              href="#challenges"
              data-platform-view="challenges"
            >
              ${actionLabels.challenges}
            </a>
            <a
              href="#feedback"
              data-platform-view="feedback"
            >
              ${t('feedback', uiLang)}
            </a>
            <a href="#progress" data-platform-view="progress">${t('progress', uiLang)}</a>

            <span class="platform-nav-divider" aria-hidden="true"></span>

            <a href="#packages" data-platform-view="packages">
              ${t('packages', uiLang)}
            </a>

            <a href="#culture" data-platform-view="culture">
              ${t('culture', uiLang)}
            </a>

            <a href="#reports" data-platform-view="reports">
              ${t('reports', uiLang)}
            </a>

            <a href="#settings" data-platform-view="settings">
              ${t('settings', uiLang)}
            </a>
            </div></details>

          </nav>
        </div>

      </header>


      <!-- =====================================================
           HOME
      ====================================================== -->

      <main class="platform-content">

        <div
          id="platform-home"
          class="platform-view platform-home-view is-active"
        >

          <!-- WELCOME -->

          <section class="platform-welcome">

            <div>

              <p class="platform-label">
                ${t('journeyEyebrow', uiLang)}
              </p>

              <h1>
                ${t('welcomeBack', uiLang)}
                <span>${student.name}.</span>
              </h1>

              <p class="platform-intro">
                ${t('welcomeIntro', uiLang)}
              </p>

            </div>


            <div class="welcome-orbit">

              <div class="orbit-ring ring-one"></div>

              <div class="orbit-ring ring-two"></div>

              <div class="orbit-center">

                <img
                  src="${VO_LOGO}"
                  alt="Vera Orbis"
                >

              </div>

              <div class="orbit-dot"></div>

            </div>

          </section>

          <!-- STUDENT PRIORITY COMMAND STRIP -->
          <section class="vo-student-priority-deck" aria-label="Priority learning actions">
            <div class="vo-student-command-grid">
              <button type="button" class="vo-student-priority-card vo-student-priority-card--teal" data-platform-view="calendar">
                <div class="vo-student-priority-top">
                  <span class="vo-student-priority-kicker">NEXT CLASS</span>
                  <span class="vo-student-priority-badge">${Array.isArray(classes) ? classes.filter((c) => c.status !== 'cancelled').length : 0} scheduled</span>
                </div>
                <strong>${(Array.isArray(classes) && classes.find((c) => c.status === 'scheduled')?.title) || t('calendarHeading', uiLang)}</strong>
                <p>${(Array.isArray(classes) && classes.find((c) => c.status === 'scheduled')?.scheduled_at) ? new Date(classes.find((c) => c.status === 'scheduled').scheduled_at).toLocaleString() : t('calendarDesc', uiLang)}</p>
                <span class="vo-student-priority-cta">Open Calendar →</span>
              </button>

              <button type="button" class="vo-student-priority-card vo-student-priority-card--indigo" data-platform-view="learning-plans">
                <div class="vo-student-priority-top">
                  <span class="vo-student-priority-kicker">CONTINUE LEARNING</span>
                  <span class="vo-student-priority-badge">${student.level || 'Roadmap'}</span>
                </div>
                <strong>My Learning Plan</strong>
                <p>Listen → Repeat → Personalize → Use milestones tailored to your goals.</p>
                <span class="vo-student-priority-cta">Open Learning Plan →</span>
              </button>

              <button type="button" class="vo-student-priority-card vo-student-priority-card--violet" data-platform-view="exercises">
                <div class="vo-student-priority-top">
                  <span class="vo-student-priority-kicker">PRACTICE ACTIVITIES</span>
                  <span class="vo-student-priority-badge">${Array.isArray(exercises) ? exercises.filter((e) => Number(e.attempt_count || 0) < Number(e.attempt_limit || 1)).length : 0} pending</span>
                </div>
                <strong>${t('exercises', uiLang)}</strong>
                <p>${Array.isArray(exercises) && exercises.length ? `${exercises.length} assigned interactive practice activity(ies).` : 'Complete interactive language practice assigned by your teacher.'}</p>
                <span class="vo-student-priority-cta">Practice Now →</span>
              </button>

              <button type="button" class="vo-student-priority-card vo-student-priority-card--coral" data-platform-view="challenges">
                <div class="vo-student-priority-top">
                  <span class="vo-student-priority-kicker">WEEKLY CHALLENGE</span>
                  <span class="vo-student-priority-badge">${Array.isArray(challenges) ? challenges.length : 0} active</span>
                </div>
                <strong>${t('challengesCardTitle', uiLang)}</strong>
                <p>${t('challengesCardDesc', uiLang)}</p>
                <span class="vo-student-priority-cta">Start Challenge →</span>
              </button>

              <button type="button" class="vo-student-priority-card vo-student-priority-card--gold" data-platform-view="feedback">
                <div class="vo-student-priority-top">
                  <span class="vo-student-priority-kicker">RECENT FEEDBACK</span>
                  <span class="vo-student-priority-badge">${Array.isArray(feedback) ? feedback.length : 0} notes</span>
                </div>
                <strong>${t('feedbackCardTitle', uiLang)}</strong>
                <p>${t('feedbackCardDesc', uiLang)}</p>
                <span class="vo-student-priority-cta">Review Notes →</span>
              </button>

              <button type="button" class="vo-student-priority-card vo-student-priority-card--terracotta" data-platform-view="progress">
                <div class="vo-student-priority-top">
                  <span class="vo-student-priority-kicker">LEARNING PROGRESS</span>
                  <span class="vo-student-priority-badge">${student.progress || 0}%</span>
                </div>
                <strong>${t('progressCardTitle', uiLang)}</strong>
                <p>${student.lessonsCompleted || 0} ${t('completed', uiLang)} · ${student.nextStep || ''}</p>
                <span class="vo-student-priority-cta">View Mastery →</span>
              </button>
            </div>
          </section>


          <!-- LANGUAGE PASSPORT -->

          <section
            class="passport-section"
            id="passport"
          >

            <div class="platform-section-heading passport-heading">

              <p class="platform-label">
                ${t('passportKicker', uiLang)}
              </p>

              <h2>
                ${t('passportTitle', uiLang)}
                <span>${t('passportTitleSpan', uiLang)}</span>
              </h2>

              <p class="passport-section-intro">
                ${t('passportIntro', uiLang)}
              </p>

            </div>


            ${renderPassportBook(student, { materials, feedback, challenges, submissions, exercises, classes, attendance, packages, payments, culture, messages }, uiLang)}

          </section>


          <!-- MY JOURNEY ACCESS -->
          <section class="home-preview-section">
            <div class="platform-section-heading">
              <p class="platform-label">${t('journeyKicker', uiLang)}</p>
              <h2>${t('journeyHeading', uiLang)} <span>${t('journeyHeadingSpan', uiLang)}</span></h2>
              <p>
                ${t('journeyCardDesc', uiLang)}
              </p>
            </div>

            <button
              type="button"
              class="home-module-card home-journey-card"
              data-platform-view="journey"
            >
              <span class="home-module-number">
                02
              </span>

              <div class="home-module-content">
                <span class="home-module-label">
                  ${actionLabels.journey}
                </span>

                <h3>
                  ${t('journeyHeading', uiLang)}
                  <span>${t('journeyHeadingSpan', uiLang)}</span>
                </h3>

                <p>
                  ${t('journeyCardInnerDesc', uiLang)}
                </p>
              </div>

              <span class="home-module-arrow">
                ↗
              </span>
            </button>
          </section>


          <!-- MATERIALS PREVIEW -->

          ${renderMaterials(student, materials)}


          <!-- LEARNING ACCESS -->

          <div class="platform-learning-access">

            <div class="platform-section-heading">

              <p class="platform-label">
                ${t('learningAccessKicker', uiLang)}
              </p>

              <h2>
                ${t('learningAccessHeading', uiLang)}
                <span>${t('learningAccessHeadingSpan', uiLang)}</span>
              </h2>

              <p>
                ${t('learningAccessDesc', uiLang)}
              </p>

            </div>


            <div class="learning-access-grid">

              <button
                type="button"
                class="learning-access-card learning-access-feedback"
                data-platform-view="feedback"
              >

                <span class="learning-access-number">
                  01
                </span>

                <div>

                  <span class="learning-access-label">
                    ${t('feedback', uiLang)}
                  </span>

                  <h3>
                    ${t('feedbackCardTitle', uiLang)}
                  </h3>

                  <p>
                    ${t('feedbackCardDesc', uiLang)}
                  </p>

                </div>

                <span class="learning-access-arrow">
                  ↗
                </span>

              </button>


              <button
                type="button"
                class="learning-access-card learning-access-challenges"
                data-platform-view="challenges"
              >

                <span class="learning-access-number">
                  02
                </span>

                <div>

                  <span class="learning-access-label">
                    ${actionLabels.challenges}
                  </span>

                  <h3>
                    ${t('challengesCardTitle', uiLang)}
                  </h3>

                  <p>
                    ${t('challengesCardDesc', uiLang)}
                  </p>

                </div>

                <span class="learning-access-arrow">
                  ↗
                </span>

              </button>

              <button
                type="button"
                class="learning-access-card learning-access-calendar"
                data-platform-view="calendar"
              >
                <span class="learning-access-number">03</span>
                <div>
                  <span class="learning-access-label">${t('calendar', uiLang)}</span>
                  <h3>${t('calendarHeading', uiLang)}</h3>
                  <p>${t('calendarDesc', uiLang)}</p>
                </div>
                <span class="learning-access-arrow">↗</span>
              </button>

              <button
                type="button"
                class="learning-access-card learning-access-packages"
                data-platform-view="packages"
              >
                <span class="learning-access-number">04</span>
                <div>
                  <span class="learning-access-label">${t('packages', uiLang)}</span>
                  <h3>${t('packagesHeading', uiLang)}</h3>
                  <p>${t('packagesDesc', uiLang)}</p>
                </div>
                <span class="learning-access-arrow">↗</span>
              </button>

              <button
                type="button"
                class="learning-access-card learning-access-inbox"
                data-platform-view="inbox"
              >
                <span class="learning-access-number">05</span>
                <div>
                  <span class="learning-access-label">${t('inbox', uiLang)}${unreadMessagesCount > 0 ? ` (${unreadMessagesCount} ${t('unreadMessages', uiLang) || 'unread'})` : ''}</span>
                  <h3>${t('inboxHeading', uiLang)}</h3>
                  <p>${t('inboxDesc', uiLang)}</p>
                </div>
                <span class="learning-access-arrow">↗</span>
              </button>

              <button
                type="button"
                class="learning-access-card learning-access-culture"
                data-platform-view="culture"
              >
                <span class="learning-access-number">06</span>
                <div>
                  <span class="learning-access-label">${t('culture', uiLang)}</span>
                  <h3>${t('cultureHeading', uiLang)}</h3>
                  <p>${t('cultureDesc', uiLang)}</p>
                </div>
                <span class="learning-access-arrow">↗</span>
              </button>

            </div>

          </div>


          <!-- MY PROGRESS ACCESS -->

          <section class="home-progress-preview">

            <div class="platform-section-heading">

              <p class="platform-label">
                ${t('progressKicker', uiLang)}
              </p>

              <h2>
                ${t('progressHeading', uiLang)}
              </h2>

              <p>
                ${t('progressDesc', uiLang)}
              </p>

            </div>


            <button
              type="button"
              class="home-module-card home-progress-card"
              data-platform-view="progress"
            >

              <span class="home-module-number">
                05
              </span>


              <div class="home-module-content">

                <span class="home-module-label">
                  ${t('progressKicker', uiLang)}
                </span>

                <h3>
                  ${t('progressCardTitle', uiLang)}
                </h3>

                <p>
                  ${t('progressCardDesc', uiLang)}
                </p>

              </div>


              <span class="home-module-arrow">
                ↗
              </span>

            </button>

          </section>


          <!-- NEXT STEP / VERA VOICE -->

          <section class="vera-voice-access" aria-labelledby="vera-voice-title">
            <div class="platform-section-heading">
              <p class="platform-label">${t('veraVoiceKicker', uiLang)}</p>
              <h2>${t('veraVoiceTitle', uiLang)}</h2>
              <p>
                ${t('veraVoiceDesc', uiLang)}
              </p>
            </div>

            <div
              class="vera-voice-card"
              tabindex="0"
              role="button"
              aria-pressed="false"
              aria-label="${t('veraVoiceMeetVera', uiLang)}. ${t('veraVoiceFlipHint', uiLang)}."
            >
              <div class="vera-voice-card-face vera-voice-card-front" aria-hidden="false">
                <div class="vera-voice-card-copy">
                  <span class="vera-voice-card-label">VERA VOICE</span>
                  <h3 id="vera-voice-title">${t('veraVoiceMeetVera', uiLang)}</h3>
                  <p>${t('veraVoicePartner', uiLang)}</p>
                  <span class="vera-voice-flip-hint">${t('veraVoiceFlipHint', uiLang)}</span>
                </div>
                <img
                  src="${VERA_VOICE_AVATAR}"
                  alt="Vera, ${t('veraVoicePartner', uiLang)}"
                  class="vera-voice-avatar"
                >
              </div>

              <div class="vera-voice-card-face vera-voice-card-back" aria-hidden="true">
                <div>
                  <span class="vera-voice-card-label">${t('veraVoiceReady', uiLang)}</span>
                  <h3>${t('veraVoiceStartConvo', uiLang)}</h3>
                  <p>${t('veraVoicePracticePace', uiLang)}</p>
                  <a
                    class="vera-voice-launch"
                    href="${voiceUrl}"
                    data-vera-voice-launch
                    tabindex="-1"
                  >${actionLabels.talkToVera}</a>
                  <p class="vera-voice-status" role="status" aria-live="polite"></p>
                </div>
              </div>
            </div>
          </section>

          <section class="next-step">

            <p class="platform-label">
              ${t('nextStepLabel', uiLang)}
            </p>

            <h2>
              ${t('nextStepHeading', uiLang)}
            </h2>

            <button
              type="button"
              class="next-step-button"
              data-platform-view="journey"
            >
              ${t('continueJourney', uiLang)}
            </button>

          </section>

        </div>


        <!-- =====================================================
             INTERNAL VIEW
        ====================================================== -->

        <div
          id="platform-internal-view"
          class="platform-view platform-internal-view"
          aria-hidden="true"
        >

          <div class="platform-internal-header">

            <button
              type="button"
              class="platform-back-button"
              id="platform-back-button"
              data-platform-view="home"
            >
              ${t('backToHome', uiLang)}
            </button>

            <span
              class="platform-internal-kicker"
              id="platform-view-kicker"
            >
              VERA ORBIS
            </span>

          </div>


          <div
            id="platform-view-content"
            class="platform-view-content"
          ></div>

        </div>

      </main>


      <footer class="platform-footer">

        <span>
          VERA ORBIS
        </span>

        <span>
          LEARN IT · LIVE IT · SPEAK IT
        </span>

      </footer>

      <!-- =====================================================
           VERA VOICE IN-PAGE MODAL
      ====================================================== -->
      <div id="vera-voice-modal" class="vera-voice-modal" hidden aria-hidden="true">
        <div class="vera-voice-modal-backdrop" data-vera-voice-close></div>
        <div class="vera-voice-modal-dialog">
          <div class="vera-voice-modal-header">
            <div class="vera-voice-modal-brand">
              <img src="${VERA_VOICE_AVATAR}" alt="Vera" class="vera-modal-avatar">
              <div>
                <h3>Vera Voice</h3>
                <p>${t('veraVoicePartner', uiLang)}</p>
              </div>
            </div>
            <div class="vera-voice-modal-actions">
              <a href="${voiceUrl}" target="_blank" rel="noopener noreferrer" class="vera-voice-external-link" id="vera-voice-external-link" title="Abrir en ventana completa">
                Ventana completa ↗
              </a>
              <button type="button" class="vera-voice-modal-close" data-vera-voice-close aria-label="Cerrar Vera Voice">✕</button>
            </div>
          </div>
          <div class="vera-voice-frame-wrapper">
            <div id="vera-voice-notice" class="vera-voice-notice" hidden>
              <div class="vera-voice-notice-card">
                <div class="vera-voice-notice-icon">🎙️</div>
                <h4 id="vera-voice-notice-title">Conexión con Vera Voice</h4>
                <p id="vera-voice-notice-desc">
                  Para interactuar por voz en <strong>veraorbis.studio</strong>, el servidor backend (<code>vera-tutor-backend</code>) debe estar desplegado en un servicio público con HTTPS.
                </p>
                <div class="vera-voice-notice-setup">
                  <p class="vera-voice-notice-help">
                    Configura el secreto <code>VITE_VERA_VOICE_URL</code> en GitHub Actions con la URL HTTPS de tu backend (por ejemplo, en Render o Railway).
                  </p>
                  <form id="vera-voice-url-form" class="vera-voice-url-form">
                    <label for="vera-voice-custom-url">¿Ya desplegaste tu backend? Pruébalo aquí:</label>
                    <div class="vera-voice-url-input-group">
                      <input
                        type="url"
                        id="vera-voice-custom-url"
                        placeholder="https://tu-backend.onrender.com"
                        autocomplete="off"
                      >
                      <button type="submit" class="material-button">Conectar</button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
            <div id="vera-voice-loader" class="vera-voice-loader" hidden>
              <div class="vera-voice-spinner"></div>
              <p>Conectando con Vera...</p>
              <span class="vera-voice-loader-sub">Si el servidor se está iniciando, esto tomará unos segundos.</span>
            </div>
            <iframe
              id="vera-voice-frame"
              src="about:blank"
              allow="microphone; camera"
              title="Vera Voice Tutor"
            ></iframe>
          </div>
        </div>
      </div>

    </div>
  `
}


/* =========================================================
   INTERNAL VIEWS
========================================================= */

export function renderPlatformView(
  view,
  student,
  materials = [],
  feedback = [],
  challenges = [],
  submissions = [],
  exercises = [],
  classes = [],
  attendance = [],
  packages = [],
  payments = [],
  culture = [],
  messages = [],
  financeAvailability = {}
) {
  const uiLang = normalizeInterfaceLanguage(
    student?.interfaceLanguage ||
    student?.interface_language ||
    (typeof window !== 'undefined' ? window.localStorage?.getItem('vo_interface_language') : null) ||
    (typeof window === 'undefined' ? 'en' : 'es')
  )
  const actionLabels = getTargetActionLabels(student?.language)

  switch (view) {

    case 'learning-plans':
    case 'notifications':
    case 'finals':
      return '<section class="platform-detail-section" data-student-academic-view aria-live="polite"><p>Loading your learning information...</p></section>'

    case 'journey':

      return `
        <section class="platform-detail-section">

          <div class="platform-section-heading">

            <p class="platform-label">
              ${t('journeyKicker', uiLang)}
            </p>

            <h2>
              ${t('journeyHeading', uiLang)}
              <span>${t('journeyHeadingSpan', uiLang)}</span>
            </h2>

            <p>
              ${t('journeyCardDesc', uiLang)}
            </p>

          </div>

          <div data-student-journey></div>
          <details><summary>Your language pathway</summary>${renderRoadmap(student, { showHeading: false })}</details>

        </section>
      `

    case 'materials':

      return `
        <section class="platform-detail-section">

          ${renderMaterials(student, materials)}

        </section>
      `

    case 'feedback':

      return `
        <section class="platform-detail-section">

          ${renderFeedback(feedback)}

        </section>
      `

    case 'challenges':

      return `
        <section class="platform-detail-section">

          ${renderChallenges(
            challenges,
            submissions
          )}

        </section>
      `

    case 'progress':

      return `
        <section class="platform-detail-section">

          <div class="platform-section-heading">

            <p class="platform-label">
              ${t('progressKicker', uiLang)}
            </p>

            <h1>
              ${t('progressHeading', uiLang)}
            </h1>

            <p>
              ${t('progressDesc', uiLang)}
            </p>

          </div>


          <div class="passport-dashboard">

            <div class="passport-main">

              <div class="passport-header">

                <span>
                  ${t('lessonsLabel', uiLang)}
                </span>

                <span>
                  ${student.totalLessons ? `${student.lessonsCompleted} ${t('of', uiLang)} ${student.totalLessons}` : `${student.lessonsCompleted} ${t('completed', uiLang)}`}
                </span>

              </div>


              <div class="passport-main-content">

                <div class="passport-emblem">
                  ${student.lessonsCompleted}
                </div>

                <div>

                  <p class="passport-small-label">
                    ${t('completed', uiLang).toUpperCase()} ${t('lessonsLabel', uiLang)}
                  </p>

                  <h3>
                    ${t('nextStepHeading', uiLang)}
                  </h3>

                  <p class="passport-level">
                    ${student.totalLessons ? `${Math.max(0, student.totalLessons - student.lessonsCompleted)} ${t('remaining', uiLang)}` : t('lessonsPendingConfig', uiLang)}
                  </p>

                </div>

              </div>


              <div class="passport-footer">

                <span>${t('learnIt', uiLang)}</span>
                <span>${t('liveIt', uiLang)}</span>
                <span>${t('speakIt', uiLang)}</span>

              </div>

            </div>


            <div class="progress-card">

              <div class="progress-top">

                <span>
                  ${t('currentProgress', uiLang)}
                </span>

                <strong>
                  ${student.progress}%
                </strong>

              </div>


              <div class="progress-bar">

                <div
                  class="progress-fill"
                  style="width: ${student.progress}%"
                ></div>

              </div>


              <p>
                ${t('nextStepIs', uiLang)} ${student.nextStep}.
              </p>

            </div>

          </div>

        </section>
      `

    case 'exercises':
      return renderExercises(exercises)

    case 'inbox':
      return `<section class="platform-detail-section">${renderInbox(messages, student)}</section>`

    case 'calendar':
      return `<section class="platform-detail-section">${renderCalendar(classes, attendance, student)}</section>`

    case 'packages':
      return `<section class="platform-detail-section">${renderPackages(packages, payments, student, financeAvailability)}</section>`

    case 'culture':
      return `<section class="platform-detail-section">${renderCulture(culture, student)}</section>`

    case 'reports':
      return `<section class="platform-detail-section">${renderAcademicReport(student, { materials, feedback, challenges, submissions, exercises, classes, attendance, packages, payments, culture, messages })}</section>`

    case 'settings':
      return `<section class="platform-detail-section">${renderSettings(student)}</section>`

    default:
      return ''
  }
}
