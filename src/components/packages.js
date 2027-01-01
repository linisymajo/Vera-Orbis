import { escapeHtml } from '../lib/auth.js'
import { normalizeInterfaceLanguage, t } from '../lib/i18n.js'

/**
 * Renders the Student Packages, Available Classes, and Payment Summary view.
 */
export function renderPackages(studentPackages = [], payments = [], student = {}, availability = {}) {
  const uiLang = normalizeInterfaceLanguage(
    typeof student === 'string'
      ? student
      : (student?.interfaceLanguage || student?.interface_language || 'es')
  )

  const unavailable = {
    es: 'No pudimos consultar estos datos. No significa que tengas saldo cero ni que no existan pagos. Vuelve a cargar la página o contacta a Vera.',
    en: 'We could not load these records. This does not mean that your balance is zero or that no payment exists. Reload the page or contact Vera.',
    fr: 'Impossible de charger ces données. Cela ne signifie pas que votre solde est nul ou que vous n’avez effectué aucun paiement. Rechargez la page ou contactez Vera.',
    zh: '暂时无法加载这些记录。这并不代表余额为零或没有付款。请刷新页面或联系 Vera。'
  }[uiLang]
  const count = value => {
    const parsed = Number(value)
    return Number.isSafeInteger(parsed) && parsed >= 0 ? parsed : 0
  }
  const allowance = item => count(item.classes_total ?? item.total_classes ?? item.packages?.class_count ?? item.package?.class_count)
  const consumed = item => count(item.classes_used ?? item.classes_consumed ?? item.classes_completed)
  const totalClasses = studentPackages.reduce((sum, pkg) => sum + allowance(pkg), 0)
  const usedClasses = studentPackages.reduce((sum, pkg) => sum + consumed(pkg), 0)
  const remainingClasses = studentPackages.reduce((sum, pkg) => sum +
    (pkg.status === 'active' ? Math.max(0, allowance(pkg) - consumed(pkg)) : 0), 0)
  const displayCount = number => availability.packagesUnavailable ? '—' : number

  return `
    <section class="packages-section" id="packages">

      <div class="platform-section-heading">

        <p class="platform-label">
          ${t('packagesKicker', uiLang) || '09 — PACKAGES & PAYMENTS'}
        </p>

        <h2>
          ${t('packagesHeading', uiLang) || 'Your learning packages.'}
          <span>${t('packagesHeadingSpan', uiLang) || 'Track your available sessions.'}</span>
        </h2>

        <p>
          ${t('packagesDesc', uiLang) || 'Review your active lesson packages, remaining sessions, and complete payment record.'}
        </p>

      </div>

      <!-- COUNTERS HERO -->
      <div class="packages-metric-grid">
        <div class="packages-metric-card metric-primary">
          <span class="packages-metric-label">${t('remainingClassesLabel', uiLang) || 'AVAILABLE CLASSES'}</span>
          <strong class="packages-metric-number">${displayCount(remainingClasses)}</strong>
          <span class="packages-metric-sub">${t('readyToBook', uiLang) || 'sessions ready to schedule'}</span>
        </div>

        <div class="packages-metric-card">
          <span class="packages-metric-label">${t('usedClassesLabel', uiLang) || 'CLASSES COMPLETED'}</span>
          <strong class="packages-metric-number">${displayCount(usedClasses)}</strong>
          <span class="packages-metric-sub">${t('lessonsDone', uiLang) || 'sessions accomplished'}</span>
        </div>

        <div class="packages-metric-card">
          <span class="packages-metric-label">${t('totalClassesLabel', uiLang) || 'TOTAL ALLOCATED'}</span>
          <strong class="packages-metric-number">${displayCount(totalClasses)}</strong>
          <span class="packages-metric-sub">${t('acrossAllPackages', uiLang) || 'across all your packages'}</span>
        </div>
      </div>

      <div class="packages-layout">

        <!-- ACTIVE PACKAGES LIST -->
        <div class="packages-subgroup">
          <h3 style="margin: 0 0 16px; font-family: 'Playfair Display', serif; font-size: 22px; color: var(--vo-navy);">
            ${t('myPackagesTitle', uiLang) || 'Assigned Packages'}
          </h3>

          ${availability.packagesUnavailable ? `<p role="alert" class="empty-platform-state">${unavailable}</p>` : studentPackages.length === 0 ? `
            <div class="empty-platform-state">
              <p>${t('noPackagesTitle', uiLang) || 'No package currently assigned.'}</p>
              <small>${t('noPackagesHint', uiLang) || 'Your teacher will activate your class packages upon enrollment.'}</small>
            </div>
          ` : `
            <div class="packages-cards-list">
              ${studentPackages.map((item) => {
                const tot = allowance(item)
                const usd = consumed(item)
                const pkgName = item.packages?.name || item.package_name || `Paquete de ${tot} clases`
                const pct = tot > 0 ? Math.min(100, Math.round((usd / tot) * 100)) : 0
                const status = ['active', 'completed', 'exhausted', 'expired', 'cancelled'].includes(item.status) ? item.status : 'unknown'
                const remaining = status === 'active' ? Math.max(0, tot - usd) : 0

                return `
                  <article class="package-item-card">
                    <div class="package-item-header">
                      <div>
                        <span class="package-status-badge status-${status}">
                          ${status.toUpperCase()}
                        </span>
                        <h4 class="package-item-title">
                          ${escapeHtml(pkgName)}
                        </h4>
                      </div>

                      <div class="package-classes-count">
                        <strong>${remaining}</strong>
                        <span>/ ${tot} ${t('classesLeft', uiLang) || 'classes left'}</span>
                      </div>
                    </div>

                    <div class="package-progress-bar-wrapper">
                      <div class="package-progress-bar-track">
                        <div class="package-progress-bar-fill" style="width: ${pct}%;"></div>
                      </div>
                      <div class="package-progress-labels">
                        <span>${usd} ${t('completed', uiLang) || 'completed'} (${pct}%)</span>
                        <span>${remaining} ${t('remaining', uiLang) || 'remaining'}</span>
                      </div>
                    </div>
                  </article>
                `
              }).join('')}
            </div>
          `}
        </div>

        <!-- PAYMENTS & RECEIPTS -->
        <div class="packages-subgroup" style="margin-top: 36px;">
          <h3 style="margin: 0 0 16px; font-family: 'Playfair Display', serif; font-size: 22px; color: var(--vo-navy);">
            ${t('paymentsTitle', uiLang) || 'Payment History & Receipts'}
          </h3>

          ${availability.paymentsUnavailable ? `<p role="alert" class="empty-platform-state">${unavailable}</p>` : payments.length === 0 ? `
            <div class="empty-platform-state">
              <p>${t('noPaymentsTitle', uiLang) || 'No payment records found.'}</p>
              <small>${t('noPaymentsHint', uiLang) || 'Recorded tuition and package payments will be documented here.'}</small>
            </div>
          ` : `
            <div class="payments-table-container">
              <table class="platform-data-table">
                <thead>
                  <tr>
                    <th>${t('dateHeader', uiLang) || 'Date'}</th>
                    <th>${t('amountHeader', uiLang) || 'Amount'}</th>
                    <th>${t('statusHeader', uiLang) || 'Status'}</th>
                    <th>${t('referenceHeader', uiLang) || 'Reference'}</th>
                  </tr>
                </thead>
                <tbody>
                  ${payments.map((p) => {
                    const dateStr = p.paid_at || p.created_at
                      ? new Date(p.paid_at || p.created_at).toLocaleDateString()
                      : '—'
                    const numAmount = p.amount != null ? Number(p.amount) : Number(p.amount_paid || 0)
                    const formattedAmount = `${escapeHtml(p.currency || 'COP')} ${Number.isFinite(numAmount) ? numAmount.toLocaleString('es-CO') : '—'}`
                    const status = ['pending', 'partial', 'received', 'paid', 'cancelled', 'refunded'].includes(p.status) ? p.status : 'unknown'

                    return `
                      <tr>
                        <td>${dateStr}</td>
                        <td><strong>${formattedAmount}</strong></td>
                        <td>
                          <span class="payment-status-pill status-${status}">
                            ${status.toUpperCase()}
                          </span>
                        </td>
                        <td><small>${escapeHtml(p.reference || p.notes || p.id?.slice(0, 8) || 'Confirmed')}</small></td>
                      </tr>
                    `
                  }).join('')}
                </tbody>
              </table>
            </div>
          `}
        </div>

      </div>

    </section>
  `
}
