export const PAYMENT_STATUSES = ['Awaiting Payment', 'Processing', 'Paid', 'Failed', 'Expired', 'Cancelled']

export function normalizePaymentStatus(status) {
  const normalized = String(status || '').trim().toLowerCase().replace(/[_-]+/g, ' ')
  if (normalized === 'paid' || normalized === 'success' || normalized === 'successful' || normalized === 'succeeded') return 'Paid'
  if (normalized === 'processing' || normalized === 'pending verification') return 'Processing'
  if (normalized === 'failed' || normalized === 'failure') return 'Failed'
  if (normalized === 'expired') return 'Expired'
  if (normalized === 'cancelled' || normalized === 'canceled') return 'Cancelled'
  return 'Awaiting Payment'
}

export function getPaymentStatus(status) {
  return normalizePaymentStatus(status)
}

export function normalizePaymentInitialization(response = {}) {
  const initializedStatus = normalizePaymentStatus(response.status)
  const hasAmount = response.amount !== null && response.amount !== undefined && response.amount !== '' && Number.isFinite(Number(response.amount))
  return {
    // Creating a payment intent never proves that funds were received.
    status: initializedStatus === 'Paid' ? 'Awaiting Payment' : initializedStatus,
    reference: response.reference ?? response.paymentReference ?? null,
    amount: hasAmount ? Number(response.amount) : null,
    expiresAt: response.expiresAt ?? response.expiryTime ?? null,
    instructions: response.instructions ?? response.transferInstructions ?? null,
    bankTransfer: response.bankTransfer ?? response.bankDetails ?? null,
    ussd: response.ussd ?? response.ussdInstructions ?? null,
    ussdProviders: Array.isArray(response.ussdProviders) ? response.ussdProviders : [],
    hostedAuthorization: response.hostedAuthorization ?? response.authorization ?? response.authorizationDetails ?? null,
    redirectUrl: response.redirectUrl ?? response.authorizationUrl ?? null,
    integrationAvailable: true,
  }
}

export function normalizePaymentVerification(response = {}) {
  return {
    status: normalizePaymentStatus(response.status),
    reference: response.reference ?? response.paymentReference ?? null,
    verifiedAt: response.verifiedAt ?? null,
  }
}

// Bind backend-owned functions here when payment APIs are available. Defaults make no requests.
export function createPaymentService(adapter = {}) {
  return {
    async initializePayment(payload) {
      if (typeof adapter.initializePayment !== 'function') return { status: 'Awaiting Payment', reference: null, amount: null, expiresAt: null, instructions: null, bankTransfer: null, ussd: null, ussdProviders: [], hostedAuthorization: null, redirectUrl: null, integrationAvailable: false }
      return normalizePaymentInitialization(await adapter.initializePayment(payload))
    },
    async verifyPayment(reference) {
      if (typeof adapter.verifyPayment !== 'function') return { status: 'Awaiting Payment', reference: reference || null, verifiedAt: null }
      return normalizePaymentVerification(await adapter.verifyPayment(reference))
    },
    async getPaymentStatus(reference) {
      if (typeof adapter.getPaymentStatus !== 'function') return { status: 'Awaiting Payment', reference: reference || null, verifiedAt: null }
      return normalizePaymentVerification(await adapter.getPaymentStatus(reference))
    },
    async getUssdProviders() {
      if (typeof adapter.getUssdProviders !== 'function') return []
      const providers = await adapter.getUssdProviders()
      return Array.isArray(providers) ? providers : []
    },
    subscribeToPaymentStatus(reference, onUpdate) {
      if (typeof adapter.subscribeToPaymentStatus !== 'function') return () => {}
      const unsubscribe = adapter.subscribeToPaymentStatus(reference, (response) => onUpdate?.(normalizePaymentVerification(response)))
      return typeof unsubscribe === 'function' ? unsubscribe : () => {}
    },
  }
}

export const paymentService = createPaymentService()
